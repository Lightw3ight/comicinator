import { inject, Injectable } from '@angular/core';
import { CblReadingListService } from '../../../core/api/cbl/cbl-reading-list.service';
import {
    StoryArcSearchDetails,
    StoryArcSearchProvider,
    StoryArcSearchResult,
} from '../story-arc-search-provider.interface';

@Injectable({ providedIn: 'root' })
export class CblStoryArcSearchProvider implements StoryArcSearchProvider {
    readonly key = 'cbl';
    readonly name = 'CBL Reading Lists';
    private cbl = inject(CblReadingListService);

    private normalizeName(name: string): string {
        return name;
        // .replace(/\.cbl$/i, '')
        // .replace(/\s*[\[\(][^\]\)]*[\]\)]/g, '')
        // .replace(/\s+/g, ' ')
        // .trim();
    }

    async search(name: string): Promise<StoryArcSearchResult[]> {
        const results = await this.cbl.search(name);
        return results.map((item) => ({
            id: item.path,
            name: this.normalizeName(item.name),
            publisher: item.publisher,
            source: this.name,
        }));
    }

    async getDetails(id: string): Promise<StoryArcSearchDetails> {
        const name = id.substring(id.lastIndexOf('/') + 1);
        const list = {
            name: name.replace(/\.cbl$/i, '').trim(),
            path: id,
            publisher: id.split('/')[0],
            downloadUrl:
                'https://raw.githubusercontent.com/DieselTech/CBL-ReadingLists/main/' +
                id
                    .split('/')
                    .map((part) => encodeURIComponent(part))
                    .join('/'),
        };
        const details = await this.cbl.getDetails(list);
        return {
            name: this.normalizeName(details.name),
            publisher: list.publisher
                ? {
                      id: 0,
                      name: list.publisher,
                  }
                : undefined,
            issues: details.books.map((book) => ({
                id: book.issueId,
                name: book.name,
            })),
        };
    }
}
