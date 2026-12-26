import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { StoryArcsStore } from '../../../core/store/story-arcs/story-arcs.store';
import { BooksApiService } from '../../../core/api/books/books-api.service';
import { STORY_ARC_DETAILS_INITIAL_STATE } from './story-arc-details-state.interface';

export const StoryArcDetailsStore = signalStore(
    withState(STORY_ARC_DETAILS_INITIAL_STATE),
    withMethods((store) => {
        const storyArcsStore = inject(StoryArcsStore);
        const booksApi = inject(BooksApiService);

        return {
            async setActiveStoryArc(id: number) {
                await storyArcsStore.loadStoryArc(id);
                const storyArc = storyArcsStore.entityMap()[id];
                const books = await booksApi.selectByStoryArc(id);
                patchState(store, { storyArc, books });
            },
            async updateItem() {
                const id = store.storyArc()!.id;
                const storyArc =
                    await storyArcsStore.refreshStoryArc(id);
                const books = await booksApi.selectByStoryArc(id);
                patchState(store, { storyArc, books });
            },
        };
    }),
);
