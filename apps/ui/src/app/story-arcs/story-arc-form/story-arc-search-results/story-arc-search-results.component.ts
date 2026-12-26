import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { Component, effect, inject, signal, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle,
} from '@angular/material/dialog';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
    StoryArcSearchProvider,
    StoryArcSearchResult,
} from '../story-arc-search-provider.interface';

@Component({
    selector: 'cbx-story-arc-search-results',
    templateUrl: 'story-arc-search-results.component.html',
    styleUrl: 'story-arc-search-results.component.scss',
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
export class StoryArcSearchResultsComponent {
    private dialogRef = inject(
        MatDialogRef<StoryArcSearchResultsComponent>,
    );
    private dialogData = inject<{
        search: string;
        provider: StoryArcSearchProvider;
    }>(MAT_DIALOG_DATA);

    protected providerName = this.dialogData.provider.name;
    protected initialSearch = this.dialogData.search;
    protected displayedColumns = ['name', 'publisher'];
    protected results = signal(
        new MatTableDataSource<StoryArcSearchResult>([]),
    );
    protected selectedItem = signal<
        StoryArcSearchResult | undefined
    >(undefined);
    protected loading = signal(true);
    private sort = viewChild(MatSort);

    constructor() {
        effect(async () => {
            if (this.sort()) {
                await this.search(this.initialSearch);
            }
        });
    }

    protected selectItem(item: StoryArcSearchResult) {
        this.selectedItem.set(item);
    }

    protected async selectCurrent() {
        if (this.selectedItem()) {
            const result = this.selectedItem()!;
            const details =
                await this.dialogData.provider.getDetails(result.id);
            this.dialogRef.close({ result, details });
        }
    }

    private async search(search: string) {
        this.loading.set(true);
        const results =
            await this.dialogData.provider.search(search);
        const exactMatch =
            results.find(
                (item) =>
                    item.name.toLocaleLowerCase() ===
                    search.toLocaleLowerCase(),
            ) ?? results[0];
        this.selectedItem.set(exactMatch);
        this.results.set(new MatTableDataSource(results));
        this.results().sort = this.sort()!;
        this.loading.set(false);
    }
}
