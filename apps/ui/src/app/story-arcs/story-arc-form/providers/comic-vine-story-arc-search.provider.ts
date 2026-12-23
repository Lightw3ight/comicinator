import { inject, Injectable } from '@angular/core';
import { ComicVineService } from '../../../core/api/comic-vine/comic-vine-api.service';
import {
    StoryArcSearchDetails,
    StoryArcSearchProvider,
    StoryArcSearchResult,
} from '../story-arc-search-provider.interface';

@Injectable({ providedIn: 'root' })
export class ComicVineStoryArcSearchProvider
    implements StoryArcSearchProvider
{
    readonly key = 'comic-vine';
    readonly name = 'ComicVine';
    private comicVine = inject(ComicVineService);

    async search(name: string): Promise<StoryArcSearchResult[]> {
        const results = await this.comicVine.searchStoryArcs(name);
        return results.map((item) => ({
            id: item.id.toString(),
            name: item.name,
            publisher: item.publisher?.name,
            imageUrl: item.image?.mediumUrl,
            source: this.name,
        }));
    }

    async getDetails(id: string): Promise<StoryArcSearchDetails> {
        const details = await this.comicVine.getStoryArc(Number(id));
        return {
            name: details.name,
            description: details.deck ?? details.description,
            publisher: details.publisher
                ? {
                      id: details.publisher.id,
                      name: details.publisher.name,
                      externalUrl: details.publisher.siteUrl,
                  }
                : undefined,
            imageUrl: details.image?.originalUrl,
            issues: (details.issues ?? []).map((issue) => ({
                id: issue.id,
                name: issue.name,
            })),
        };
    }
}
