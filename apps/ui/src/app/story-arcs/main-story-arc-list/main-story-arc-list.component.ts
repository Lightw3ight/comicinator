import {
  Component,
  effect,
  inject,
  input,
  signal,
  untracked,
  ChangeDetectionStrategy
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { ThumbnailDataSource } from '../../books/thumbnail-data-source';
import { StoryArcsStore } from '../../core/store/story-arcs/story-arcs.store';
import { StreamingThumbListComponent } from '../../shared/streaming-thumb-list/streaming-thumb-list.component';
import { ThumbListItemTemplateDirective } from '../../shared/virtual-thumb-list/thumb-list-item-template.directive';
import { StoryArcListItemComponent } from '../story-arc-list-item/story-arc-list-item.component';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'cbx-main-story-arc-list',
    templateUrl: 'main-story-arc-list.component.html',
    styleUrl: 'main-story-arc-list.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        StreamingThumbListComponent,
        ThumbListItemTemplateDirective,
        StoryArcListItemComponent,
        RouterLink,
    ],
})
export class MainStoryArcListComponent {
    private storyArcsStore = inject(StoryArcsStore);

    public readonly search = input<string>();

    protected readonly pagedData$ = toObservable(
        this.storyArcsStore.pagedData,
    );
    protected readonly dataSource = signal<
        ThumbnailDataSource<number> | undefined
    >(undefined);
    private readonly columnCount = signal(0);

    constructor() {
        effect(() => {
            const search = this.search();
            const columnCount = this.columnCount();
            this.storyArcsStore.sortField();
            this.storyArcsStore.sortDirection();

            untracked(async () => {
                if (columnCount > 0) {
                    this.storyArcsStore.setColumnCount(columnCount);

                    if (search?.length) {
                        this.storyArcsStore.setSearch(search);
                    } else {
                        this.storyArcsStore.clearSearch();
                    }

                    await this.storyArcsStore.resetPageData();
                }
            });
        });

        effect(() => {
            this.storyArcsStore.pagedData();
            untracked(() => this.reloadDataSource());
        });
    }

    protected onColumnCountChange(count: number) {
        this.columnCount.set(count);
    }

    private reloadDataSource() {
        this.dataSource.set(undefined);
        setTimeout(() => this.dataSource.set(this.createDataSource()));
    }

    private createDataSource() {
        return new ThumbnailDataSource(
            this.pagedData$,
            (pageIndex) => this.storyArcsStore.loadPage(pageIndex),
        );
    }
}
