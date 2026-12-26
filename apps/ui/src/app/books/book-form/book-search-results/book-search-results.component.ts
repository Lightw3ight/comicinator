import { Component, effect, inject, signal, viewChild, ChangeDetectionStrategy } from '@angular/core';
import {
    MAT_DIALOG_DATA,
    MatDialog,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle,
} from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { ComicVineService } from '../../../core/api/comic-vine/comic-vine-api.service';
import { BookResult } from '../../../core/api/comic-vine/models/book-result.interface';

import { MatButton } from '@angular/material/button';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { firstValueFrom } from 'rxjs';
import { VolumeResult } from '../../../core/api/comic-vine/models/volume-result.interface';
import { MessagingService } from '../../../core/messaging/messaging.service';
import { SelectIssueComponent } from '../select-issue/select-issue.component';
import { BookListItem } from './book-list-item.interface';
import { bookThumbSrc } from '../../../shared/book-thumb-path';
import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { CustomSearchComponent } from '../../../shared/custom-search/custom-search.component';
import { parseFileDetails } from '../../../shared/parse-file-details';

@Component({
    selector: 'cbx-book-search-results',
    templateUrl: 'book-search-results.component.html',
    styleUrl: 'book-search-results.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        MatDialogActions,
        MatDialogClose,
        MatDialogContent,
        MatDialogTitle,
        MatTableModule,
        MatButton,
        MatSortModule,
        MatProgressBar,
        CdkDrag,
        CdkDragHandle,
    ],
})
export class BookSearchResultsComponent {
    private comicVineService = inject(ComicVineService);
    private dialogRef = inject(MatDialogRef<BookSearchResultsComponent>);
    private dialog = inject(MatDialog);
    private messagingService = inject(MessagingService);

    protected displayedColumns = [
        'name',
        'startYear',
        'issueCount',
        'publisher',
    ];

    protected searchParams = inject<{
        series: string;
        number: string;
        volume: string;
        filePath: string;
        skipIdCheck?: boolean;
    }>(MAT_DIALOG_DATA);
    protected results = signal<MatTableDataSource<BookListItem>>(
        new MatTableDataSource<BookListItem>([]),
    );

    protected loading = signal(true);
    protected selectedItem = signal<VolumeResult | undefined>(undefined);
    private sort = viewChild(MatSort);
    protected completingSelection = signal(false);
    protected selectedIssue = signal<BookResult | undefined>(undefined);
    protected fileThumbPath = this.getFileThumbPath();
    protected activeSearchValue = signal<string>('');

    private getFileThumbPath() {
        if (this.searchParams.filePath) {
            return bookThumbSrc(this.searchParams.filePath);
        }

        return undefined;
    }

    constructor() {
        effect(async () => {
            const sort = this.sort();
            if (sort) {
                await this.search(this.searchParams.series);
            }
        });
    }

    protected async customSearch() {
        const { series, fileName } = parseFileDetails(
            this.searchParams.filePath,
        );

        const ref = this.dialog.open<
            CustomSearchComponent,
            string,
            string | number
        >(CustomSearchComponent, { data: series ?? fileName, minWidth: 500 });
        const result = await firstValueFrom(ref.afterClosed());

        if (result != null && result !== '') {
            this.clearSelection();
            await this.search(result, true);
        }
    }

    protected async openIssuesDialog() {
        let issueNumber = this.parseIssueNumber(this.searchParams.number);

        if (
            issueNumber != null &&
            issueNumber > this.selectedItem()!.issueCount
        ) {
            issueNumber = undefined;
        }

        const ref = this.dialog.open(SelectIssueComponent, {
            data: {
                volume: this.selectedItem()!.id,
                issueNumber: issueNumber,
            },
            minWidth: 750,
        });

        const issue = await firstValueFrom(ref.afterClosed());

        if (issue) {
            this.dialogRef.close({ issue, volume: this.selectedItem() });
        }
    }

    private parseIssueNumber(
        issueNumber: string | undefined,
    ): number | undefined {
        if (!issueNumber) {
            return undefined;
        }
        const num = parseInt(issueNumber, 10);
        return isNaN(num) ? undefined : num;
    }

    private clearSelection() {
        if (this.completingSelection()) {
            return;
        }

        this.selectedItem.set(undefined);
        this.selectedIssue.set(undefined);
    }

    protected async selectItem(item: VolumeResult) {
        if (this.completingSelection() || item == null) {
            return;
        }

        this.selectedItem.set(item);
        this.selectedIssue.set(undefined);
        const message = () => `Failed searching for book id ${item.id}, retry?`;
        const offset = this.getIssueOffset(
            this.searchParams.number,
            item.issueCount,
        );
        const response = await this.messagingService.runWithRetry(
            () =>
                this.comicVineService.searchBooks(
                    undefined,
                    item.id,
                    undefined,
                    offset,
                ),
            message,
        );

        if (response == null) {
            throw new Error(`Failed to fetch book details for ${item.id}`);
        }

        if (this.selectedItem() === item) {
            const issue =
                response.results.find(
                    (i) =>
                        Number(i.issueNumber) ===
                        Number(this.searchParams.number),
                ) ?? response.results[0];
            this.selectedIssue.set(issue);
        }
    }

    private getIssueOffset(issueNumber: string, issueCount: number): number {
        const num = parseInt(issueNumber, 10);
        if (isNaN(num) || num <= 0 || num > issueCount) {
            return 0;
        }

        return Math.floor((num - 1) / 100) * 100;
    }

    protected async selectCurrent() {
        const selection = this.selectedIssue();

        if (selection) {
            this.completingSelection.set(true);

            const message = () =>
                `Failed to load book info for ${selection.name}, Retry?`;
            const apiResult = await this.messagingService.runWithRetry(
                () => this.comicVineService.getBook(selection.id),
                message,
            );

            if (apiResult) {
                this.dialogRef.close({
                    issue: apiResult,
                    volume: this.selectedItem(),
                });
            } else {
                this.dialogRef.close();
            }
        }
    }

    private async search(search: string | number, skipIdCheck?: boolean) {
        this.loading.set(true);
        this.activeSearchValue.set(search.toString());
        const message = () =>
            `Failed to load search results for ${search}, Retry?`;
        skipIdCheck =
            typeof search === 'number'
                ? false
                : (skipIdCheck ?? this.searchParams.skipIdCheck);
        const results = await this.messagingService.runWithRetry(
            () =>
                this.comicVineService.searchVolumes(
                    search.toString(),
                    skipIdCheck,
                ),
            message,
        );

        if (results == null) {
            this.dialogRef.close();
            return;
        }

        const listItems = results.map((r) => this.mapToListItem(r));
        this.results.set(new MatTableDataSource(listItems));
        this.results().sort = this.sort()!;
        if (listItems.length) {
            listItems.sort((a, b) => Number(b.startYear) - Number(a.startYear));

            await this.preSelect(listItems);
        }
        this.loading.set(false);
    }

    private async preSelect(listItems: BookListItem[]) {
        let matches = listItems;

        if (this.searchParams.number && !isNaN(+this.searchParams.number)) {
            const countMatches = matches.filter(
                (o) => +this.searchParams.number <= o.issueCount,
            );
            matches = countMatches.length ? countMatches : matches;
        }

        let nameMatches = matches.filter(
            (o) =>
                o.data.name.toLocaleLowerCase() ===
                this.searchParams.series.toLocaleLowerCase(),
        );

        if (nameMatches.length === 0) {
            nameMatches = matches.filter((o) =>
                o.data.name
                    .toLocaleLowerCase()
                    .includes(this.searchParams.series.toLocaleLowerCase()),
            );
        }

        matches = nameMatches.length ? nameMatches : matches;

        const volumeMatches = matches.filter(
            (o) => o.data.startYear === this.searchParams.volume,
        );

        matches = volumeMatches.length ? volumeMatches : matches;

        const match = matches.length ? matches[0] : listItems[0];

        await this.selectItem(match?.data);
    }

    private mapToListItem(result: VolumeResult): BookListItem {
        return {
            id: result.id,
            name: result.name,
            issueCount: result.issueCount,
            publisher: result.publisher?.name,
            startYear: result.startYear,
            data: result,
        };
    }
}
