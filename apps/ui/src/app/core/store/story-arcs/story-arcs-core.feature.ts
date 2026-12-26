import { inject } from '@angular/core';
import {
    patchState,
    signalStoreFeature,
    type,
    withHooks,
    withMethods,
} from '@ngrx/signals';
import {
    addEntities,
    addEntity,
    removeEntity,
    updateEntity,
    withEntities,
} from '@ngrx/signals/entities';
import { StoryArcsApiService } from '../../api/story-arcs/story-arcs-api.service';
import { StoryArc } from '../../models/story-arc.interface';
import { PAGE_SCROLL_SIZE } from '../../models/page-scroll-size.const';
import { SortDirection } from '../../models/sort-direction.type';
import { chunkItems } from '../chunk-items';
import { SortState } from '../models/sort-state.interface';
import { StoryArcsState } from './story-arcs-state.interface';
import store2 from 'store2';

const STORY_ARC_STATE_KEY = 'cbx-story-arc-state';

export function withStoryArcsCoreFeature() {
    return signalStoreFeature(
        { state: type<StoryArcsState>() },
        withEntities<StoryArc>(),
        withMethods((store) => {
            const api = inject(StoryArcsApiService);

            return {
                persistState() {
                    const state: SortState<StoryArc> = {
                        sortField: store.sortField(),
                        sortDirection: store.sortDirection(),
                    };
                    store2(STORY_ARC_STATE_KEY, state);
                },
                setColumnCount(count: number) {
                    if (count !== store.columnCount()) {
                        patchState(store, { columnCount: count });
                    }
                },
                setSorting(field: keyof StoryArc, dir: SortDirection) {
                    patchState(store, {
                        sortField: field,
                        sortDirection: dir,
                    });
                    this.persistState();
                },
                setSearch(query: string) {
                    if (query !== store.searchText()) {
                        patchState(store, { searchText: query });
                    }
                },
                clearSearch() {
                    if (store.searchText() != null) {
                        patchState(store, { searchText: undefined });
                    }
                },
                async resetPageData() {
                    const columnCount = store.columnCount();
                    const itemCount = await api.selectManyCount(
                        store.searchText(),
                    );

                    if (itemCount === 0 || columnCount === 0) {
                        patchState(store, {
                            pagedData: [],
                            pagesLoaded: {},
                            itemCount,
                            columnCount,
                        });
                    } else {
                        const rowCount = Math.ceil(itemCount / columnCount);
                        patchState(store, {
                            pagedData: Array.from<number[]>({
                                length: rowCount,
                            }),
                            pagesLoaded: {},
                            itemCount,
                            columnCount,
                        });
                    }
                },
                async loadPage(pageIndex: number) {
                    if (store.pagesLoaded()[pageIndex]) {
                        return;
                    }

                    patchState(store, {
                        pagesLoaded: {
                            ...store.pagesLoaded(),
                            [pageIndex]: true,
                        },
                    });

                    const offset = pageIndex * PAGE_SCROLL_SIZE;
                    const items = await api.selectMany(
                        store.searchText(),
                        offset,
                        PAGE_SCROLL_SIZE * store.columnCount(),
                        store.sortField(),
                        store.sortDirection(),
                    );
                    const ids = items.map((item) => item.id);
                    const chunkedIds = chunkItems(ids, store.columnCount());
                    const pagedData = [...store.pagedData()];
                    pagedData.splice(
                        pageIndex * PAGE_SCROLL_SIZE,
                        PAGE_SCROLL_SIZE,
                        ...chunkedIds,
                    );
                    patchState(store, addEntities(items), { pagedData });
                },
                async loadByIds(ids: number[]) {
                    const toLoad = ids.filter(
                        (id) => store.entityMap()[id] == null,
                    );
                    if (toLoad.length > 0) {
                        const items = await api.selectByIds(toLoad);
                        patchState(store, addEntities(items));
                    }
                },
                async loadStoryArc(id: number) {
                    if (store.entityMap()[id] == null) {
                        const item = await api.selectById(id);
                        patchState(store, addEntity(item));
                    }
                },
                async refreshStoryArc(id: number) {
                    const item = await api.selectById(id);
                    patchState(
                        store,
                        updateEntity({ id, changes: item }),
                    );
                    return item;
                },
                async selectImage(storyArcId: number) {
                    return await api.selectImage(storyArcId);
                },
                async addBook(storyArcId: number, bookId: number) {
                    return await api.addBook(storyArcId, bookId);
                },
                async setEssential(
                    storyArcId: number,
                    bookId: number,
                    essential: boolean,
                ) {
                    await api.setEssential(storyArcId, bookId, essential);
                },
                async loadAll() {
                    const items = await api.selectMany(
                        undefined,
                        undefined,
                        undefined,
                        'name',
                        'ASC',
                    );
                    patchState(store, addEntities(items));
                    return items;
                },
                async createStoryArc(
                    storyArc: Omit<StoryArc, 'id' | 'dateAdded'>,
                    image: Blob | undefined,
                    bookIds: number[] = [],
                    essentialBookIds: number[] = [],
                ) {
                    const created = await api.create(
                        storyArc,
                        image,
                        bookIds,
                        essentialBookIds,
                    );
                    patchState(store, addEntity(created));
                    await this.resetPageData();
                    return created;
                },
                async updateStoryArc(
                    id: number,
                    storyArc: Partial<StoryArc>,
                    image: Blob | undefined,
                    bookIds: number[] = [],
                    essentialBookIds: number[] = [],
                ) {
                    const updated = await api.update(
                        id,
                        storyArc,
                        image,
                        bookIds,
                        essentialBookIds,
                    );
                    patchState(
                        store,
                        updateEntity({ id, changes: updated }),
                    );
                    return updated;
                },
                async removeStoryArc(id: number) {
                    await api.remove(id);
                    patchState(store, removeEntity(id));
                    await this.resetPageData();
                },
            };
        }),
        withHooks((store) => ({
            async onInit() {
                const state = store2(
                    STORY_ARC_STATE_KEY,
                ) as SortState<StoryArc>;
                if (state) {
                    patchState(store, {
                        sortField: state.sortField ?? store.sortField(),
                        sortDirection:
                            state.sortDirection ?? store.sortDirection(),
                    });
                }
            },
        })),
    );
}
