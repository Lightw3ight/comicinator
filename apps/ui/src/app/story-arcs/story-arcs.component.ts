import { Component, computed, inject, Signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom, map } from 'rxjs';
import { StoryArc } from '../core/models/story-arc.interface';
import { StoryArcsStore } from '../core/store/story-arcs/story-arcs.store';
import { PageHeaderComponent } from '../shared/page-header/page-header.component';
import { SortConfig } from '../shared/sort-selector/sort-config.interface';
import { SortItemComponent } from '../shared/sort-selector/sort-item/sort-item.component';
import { SortSelectorComponent } from '../shared/sort-selector/sort-selector.component';
import { MainStoryArcListComponent } from './main-story-arc-list/main-story-arc-list.component';
import { StoryArcFormComponent } from './story-arc-form/story-arc-form.component';

@Component({
    selector: 'cbx-story-arcs',
    templateUrl: 'story-arcs.component.html',
    styleUrl: 'story-arcs.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        PageHeaderComponent,
        MatIcon,
        MatIconButton,
        MainStoryArcListComponent,
        SortSelectorComponent,
        SortItemComponent,
    ],
})
export class StoryArcsComponent {
    private storyArcsStore = inject(StoryArcsStore);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private dialog = inject(MatDialog);

    protected readonly search = this.getSearchFromQuerystring();
    protected readonly pageTitle = this.computePageTitle();
    protected readonly sortConfig = this.computeSortConfig();

    protected clearSearch() {
        this.router.navigateByUrl('/story-arcs', { replaceUrl: true });
    }

    protected setSorting(sorting: SortConfig) {
        this.storyArcsStore.setSorting(
            sorting.field as keyof StoryArc,
            sorting.dir,
        );
    }

    protected async addStoryArc() {
        const ref = this.dialog.open(StoryArcFormComponent, {
            minWidth: 700,
            disableClose: true,
        });
        await firstValueFrom(ref.afterClosed());
    }

    private computePageTitle() {
        return computed(() =>
            this.search() ? `Search Results: ${this.search()}` : 'Story Arcs',
        );
    }

    private getSearchFromQuerystring() {
        return toSignal(
            this.route.queryParamMap.pipe(
                map((params) => params.get('search') ?? undefined),
            ),
        );
    }

    private computeSortConfig(): Signal<SortConfig> {
        return computed(() => ({
            field: this.storyArcsStore.sortField(),
            dir: this.storyArcsStore.sortDirection(),
        }));
    }
}
