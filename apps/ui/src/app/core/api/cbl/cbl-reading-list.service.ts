import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
    CblReadingList,
    CblReadingListDetails,
} from './cbl-reading-list.interface';

interface GitHubTreeResponse {
    tree: Array<{
        path: string;
        type: 'blob' | 'tree';
    }>;
}

@Injectable({ providedIn: 'root' })
export class CblReadingListService {
    private http = inject(HttpClient);

    private readonly repositoryUrl =
        'https://api.github.com/repos/DieselTech/CBL-ReadingLists/git/trees/main?recursive=1';
    private readonly rawRootUrl =
        'https://raw.githubusercontent.com/DieselTech/CBL-ReadingLists/main/';

    private lists: CblReadingList[] | undefined;

    public async search(name: string): Promise<CblReadingList[]> {
        const lists = await this.loadLists();
        const filter = name.trim().toLocaleLowerCase();
        return lists.filter((list) => {
            return (
                list.name.toLocaleLowerCase().includes(filter) ||
                list.path.toLocaleLowerCase().includes(filter)
            );
        });
    }

    public async getDetails(list: CblReadingList): Promise<CblReadingListDetails> {
        const xml = await firstValueFrom(
            this.http.get(list.downloadUrl, { responseType: 'text' }),
        );
        const document = new DOMParser().parseFromString(
            xml,
            'application/xml',
        );
        const name =
            document.querySelector('ReadingList > Name')?.textContent?.trim() ??
            list.name;
        const books = Array.from(document.querySelectorAll('Books > Book'))
            .map((book) => {
                const series =
                    book.getAttribute('Series')?.trim() ?? '';
                const number = book.getAttribute('Number')?.trim();
                const volume = book.getAttribute('Volume')?.trim();
                const year = book.getAttribute('Year')?.trim();
                const database = book.querySelector(
                    'Database[Name="cv"], Database[name="cv"]',
                );
                const issueId = Number(database?.getAttribute('Issue'));
                if (!issueId) {
                    return undefined;
                }

                const issueLabel = number ? ` #${number}` : '';
                const volumeLabel = volume ? ` V${volume}` : '';
                return {
                    name: `${series}${issueLabel}${volumeLabel}`,
                    series,
                    number,
                    volume,
                    year,
                    issueId,
                };
            })
            .filter((book) => book != null);

        return { name, books };
    }

    private async loadLists(): Promise<CblReadingList[]> {
        if (this.lists) {
            return this.lists;
        }

        const response = await firstValueFrom(
            this.http.get<GitHubTreeResponse>(this.repositoryUrl),
        );
        this.lists = response.tree
            .filter(
                (item) =>
                    item.type === 'blob' &&
                    item.path.toLocaleLowerCase().endsWith('.cbl'),
            )
            .map((item) => {
                const fileName =
                    item.path.substring(item.path.lastIndexOf('/') + 1);
                const name = fileName.replace(/\.cbl$/i, '').trim();
                const parts = item.path.split('/');
                return {
                    name,
                    path: item.path,
                    publisher: parts.length > 1 ? parts[0] : undefined,
                    downloadUrl:
                        this.rawRootUrl +
                        item.path
                            .split('/')
                            .map((part) => encodeURIComponent(part))
                            .join('/'),
                };
            });
        return this.lists;
    }
}
