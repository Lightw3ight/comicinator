import { Op, Transaction } from 'sequelize';
import { Book } from '../book/book';
import { BookStoryArc } from '../book/book-story-arc';
import { db } from '../db';
import { SelectOptions } from '../models/select-options.interface';
import { StoryArc } from './story-arc';

async function assignBooks(
    storyArcId: number,
    books: Array<{ bookId: number; essential: boolean }>,
    tx: Transaction,
) {
    await BookStoryArc.destroy({
        where: { storyArcId },
        transaction: tx,
    });

    for (const [index, book] of books.entries()) {
        await BookStoryArc.create(
            {
                bookId: book.bookId,
                storyArcId,
                order: index,
                essential: book.essential,
            },
            { transaction: tx },
        );
    }
}

export class StoryArcController {
    public static async selectById(id: number) {
        const model = await StoryArc.findByPk(id, {
            plain: true,
            attributes: { exclude: ['image'] },
        });
        return model?.get({ plain: true });
    }

    public static async selectByIds(ids: number[]) {
        const results = await StoryArc.findAll({
            where: { id: ids },
            order: [['name', 'ASC']],
            attributes: { exclude: ['image'] },
        });
        return results.map((result) => result.get({ plain: true }));
    }

    public static async selectMany(options: SelectOptions<StoryArc>) {
        let where = {};

        if (options.filter) {
            where = {
                name: { [Op.like]: `%${options.filter}%` },
            };
        }

        const results = await StoryArc.findAll({
            order: [
                [options.sortField ?? 'name', options.sortDirection ?? 'ASC'],
            ],
            attributes: { exclude: ['image'] },
            where,
            limit: options.limit,
            offset: options.offset,
        });

        return results.map((result) => result.get({ plain: true }));
    }

    public static async selectManyCount(filter: string) {
        let where = {};

        if (filter) {
            where = {
                name: { [Op.like]: `%${filter}%` },
            };
        }

        return await StoryArc.count({ where });
    }

    public static async selectImage(
        id: number,
    ): Promise<Buffer<ArrayBufferLike> | undefined> {
        const item = await StoryArc.findByPk(id, {
            attributes: ['image'],
        });
        return item?.dataValues.image;
    }

    public static async selectByBook(
        bookId: number,
        order = 'name',
        orderDirection = 'ASC',
    ) {
        const results = await StoryArc.findAll({
            order: [[order, orderDirection]],
            include: {
                model: Book,
                where: { id: bookId },
                attributes: [],
            },
        });

        return results.map((result) => result.get({ plain: true }));
    }

    public static async addBook(storyArcId: number, bookId: number) {
        const existing = await BookStoryArc.findOne({
            where: { storyArcId, bookId },
        });

        if (existing) {
            return false;
        }

        const last = await BookStoryArc.findOne({
            where: { storyArcId },
            order: [['order', 'DESC']],
        });

        await BookStoryArc.create({
            storyArcId,
            bookId,
            order: (last?.order ?? -1) + 1,
            essential: false,
        });

        return true;
    }

    public static async setEssential(
        storyArcId: number,
        bookId: number,
        essential: boolean,
    ) {
        await BookStoryArc.update(
            { essential },
            { where: { storyArcId, bookId } },
        );
    }

    public static async create(
        storyArc: Omit<StoryArc, 'id'>,
        image: Uint8Array | undefined,
        bookIds: number[],
        essentialBookIds: number[] = [],
    ) {
        const tx = await db.transaction();
        const modelToSave: Partial<StoryArc> = {
            ...storyArc,
            lastUpdated: new Date(),
            dateAdded: new Date(),
            image: image ? Buffer.from(image) : undefined,
        };

        try {
            const newStoryArc = await StoryArc.create(modelToSave as any, {
                transaction: tx,
            });
            await assignBooks(
                newStoryArc.dataValues.id,
                bookIds.map((bookId) => ({
                    bookId,
                    essential: essentialBookIds.includes(bookId),
                })),
                tx,
            );
            await tx.commit();
            return newStoryArc.dataValues;
        } catch (error) {
            await tx.rollback();
            throw error;
        }
    }

    public static async remove(id: number) {
        await StoryArc.destroy({ where: { id } });
    }

    public static async update(
        id: number,
        storyArc: Partial<StoryArc>,
        image: Uint8Array | undefined,
        bookIds: number[],
        essentialBookIds: number[] = [],
    ) {
        const tx = await db.transaction();
        const modelToSave: Partial<StoryArc> = {
            ...storyArc,
            lastUpdated: new Date(),
            image: image ? Buffer.from(image) : undefined,
        };

        try {
            await StoryArc.update(modelToSave, {
                where: { id },
                transaction: tx,
            });
            await assignBooks(
                id,
                bookIds.map((bookId) => ({
                    bookId,
                    essential: essentialBookIds.includes(bookId),
                })),
                tx,
            );
            await tx.commit();
        } catch (error) {
            await tx.rollback();
            throw error;
        }

        return await this.selectById(id);
    }
}
