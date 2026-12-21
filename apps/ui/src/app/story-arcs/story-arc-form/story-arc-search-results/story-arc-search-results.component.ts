import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { Component, effect, inject, signal, viewChild } from '@angular/core';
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
import { ComicVineService } from '../../../core/api/comic-vine/comic-vine-api.service';
import { StoryArcResult } from '../../../core/api/comic-vine/models/story-arc-result.interface';

@Component({
    selector: 'cbx-story-arc-search-results',
    templateUrl: 'story-arc-search-results.component.html',
    styleUrl: 'story-arc-search-results.component.scss',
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
    private comicVineService = inject(ComicVineService);
    private dialogRef = inject(
        MatDialogRef<StoryArcSearchResultsComponent>,
    );

    protected initialSearch = inject<string>(MAT_DIALOG_DATA);
    protected displayedColumns = ['name', 'publisher'];
    protected results = signal(
        new MatTableDataSource<StoryArcResult>([]),
    );
    protected selectedItem = signal<StoryArcResult | undefined>(undefined);
    protected loading = signal(true);
    private sort = viewChild(MatSort);

    constructor() {
        effect(async () => {
            if (this.sort()) {
                await this.search(this.initialSearch);
            }
        });
    }

    protected selectItem(item: StoryArcResult) {
        this.selectedItem.set(item);
    }

    protected selectCurrent() {
        if (this.selectedItem()) {
            this.dialogRef.close(this.selectedItem());
        }
    }

    private async search(search: string) {
        this.loading.set(true);
        const results = await this.comicVineService.searchStoryArcs(search);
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
