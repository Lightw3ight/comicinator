import { Injectable, inject } from '@angular/core';
import { StoryArcSearchProvider } from '../story-arc-search-provider.interface';
import { CblStoryArcSearchProvider } from './cbl-story-arc-search.provider';
import { ComicVineStoryArcSearchProvider } from './comic-vine-story-arc-search.provider';

@Injectable({ providedIn: 'root' })
export class StoryArcSearchProviderRegistry {
    private comicVine = inject(ComicVineStoryArcSearchProvider);
    private cbl = inject(CblStoryArcSearchProvider);

    readonly providers: StoryArcSearchProvider[] = [
        this.comicVine,
        this.cbl,
    ];

    get(key: string): StoryArcSearchProvider | undefined {
        return this.providers.find((provider) => provider.key === key);
    }
}
