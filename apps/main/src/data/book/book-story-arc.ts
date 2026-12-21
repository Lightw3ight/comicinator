import {
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
} from 'sequelize';
import { db } from '../db';
import { StoryArc } from '../story-arc/story-arc';
import { Book } from './book';

class BookStoryArc extends Model<
    InferAttributes<BookStoryArc>,
    InferCreationAttributes<BookStoryArc>
> {
    declare bookId: number;
    declare storyArcId: number;
    declare order: number;
}

BookStoryArc.init(
    {
        bookId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false,
            references: { model: Book, key: 'id' },
        },
        storyArcId: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false,
            references: { model: StoryArc, key: 'id' },
        },
        order: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        sequelize: db,
        modelName: 'BookStoryArc',
    },
);

export { BookStoryArc };
