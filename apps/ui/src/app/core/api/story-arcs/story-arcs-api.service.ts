import { inject, Injectable } from '@angular/core';
import { ElectronService } from '../../electron.service';
import { StoryArc } from '../../models/story-arc.interface';
import { SortDirection } from '../../models/sort-direction.type';
import { SelectOptions } from '../select-options.interface';

@Injectable({ providedIn: 'root' })
export class StoryArcsApiService {
    private electron = inject(ElectronService);

    public async selectMany(
        filter: string | undefined,
        offset?: number,
        limit?: number,
        sortField: keyof StoryArc = 'name',
        sortDirection: SortDirection = 'ASC',
    ): Promise<StoryArc[]> {
        const options: SelectOptions<StoryArc> = {
            filter,
            offset,
            limit,
            sortField,
            sortDirection,
        };
        return await this.electron.run<StoryArc[]>('arcSelectMany', options);
    }

    public async selectManyCount(filter?: string) {
        return await this.electron.run<number>('arcSelectManyCount', filter);
    }

    public async selectById(id: number): Promise<StoryArc> {
        return await this.electron.run<StoryArc>('arcSelectById', id);
    }

    public async selectByIds(ids: number[]): Promise<StoryArc[]> {
        return await this.electron.run<StoryArc[]>('arcSelectByIds', ids);
    }

    public async selectByBook(bookId: number): Promise<StoryArc[]> {
        return await this.electron.run<StoryArc[]>('arcSelectByBook', bookId);
    }

    public async addBook(storyArcId: number, bookId: number): Promise<boolean> {
        return await this.electron.run<boolean>(
            'arcAddBook',
            storyArcId,
            bookId,
        );
    }

    public async setEssential(
        storyArcId: number,
        bookId: number,
        essential: boolean,
    ) {
        await this.electron.run(
            'arcSetEssential',
            storyArcId,
            bookId,
            essential,
        );
    }

    public async selectImage(storyArcId: number): Promise<Blob | undefined> {
        const img = await this.electron.run<ArrayBuffer>(
            'arcSelectImage',
            storyArcId,
        );

        if (img) {
            return new Blob([new Uint8Array(img)], { type: 'image/jpeg' });
        }

        return undefined;
    }

    public async remove(storyArcId: number) {
        await this.electron.run('arcRemove', storyArcId);
    }

    public async create(
        storyArc: Omit<StoryArc, 'id' | 'dateAdded'>,
        imageBlob: Blob | undefined,
        bookIds: number[],
        essentialBookIds: number[] = [],
    ) {
        const img = await this.blobToArray(imageBlob);
        return await this.electron.run<StoryArc>(
            'arcCreate',
            storyArc,
            img,
            bookIds,
            essentialBookIds,
        );
    }

    public async update(
        id: number,
        storyArc: Partial<StoryArc>,
        imageBlob: Blob | undefined,
        bookIds: number[],
        essentialBookIds: number[] = [],
    ) {
        const img = await this.blobToArray(imageBlob);
        return await this.electron.run<StoryArc>(
            'arcUpdate',
            id,
            storyArc,
            img,
            bookIds,
            essentialBookIds,
        );
    }

    private async blobToArray(blob: Blob | undefined) {
        if (blob == null) {
            return blob;
        }
        const buffer = await blob.arrayBuffer();
        return new Uint8Array(buffer);
    }
}
