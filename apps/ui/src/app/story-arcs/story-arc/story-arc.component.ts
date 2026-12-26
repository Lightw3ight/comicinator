import {
  Component,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  untracked,
  ChangeDetectionStrategy
} from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatSlideToggle, MatSlideToggleChange } from '@angular/material/slide-toggle';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BookListComponent } from '../../books/book-list/book-list.component';
import { MessagingService } from '../../core/messaging/messaging.service';
import { PublishersStore } from '../../core/store/publishers/publishers.store';
import { StoryArcsStore } from '../../core/store/story-arcs/story-arcs.store';
import { generateImagePath } from '../../shared/generate-image-path';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StoryArcFormComponent } from '../story-arc-form/story-arc-form.component';
import { StoryArcDetailsStore } from './store/story-arc-details.store';
import { StoryArcSummaryComponent } from './story-arc-summary/story-arc-summary.component';

@Component({
    selector: 'cbx-story-arc',
    templateUrl: 'story-arc.component.html',
    styleUrl: 'story-arc.component.scss',
    providers: [StoryArcDetailsStore],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        BookListComponent,
        PageHeaderComponent,
        MatIcon,
        MatIconButton,
        MatSlideToggle,
        StoryArcSummaryComponent,
    ],
})
export class StoryArcComponent {
    private storyArcDetailsStore = inject(StoryArcDetailsStore);
    private storyArcsStore = inject(StoryArcsStore);
    private publishersStore = inject(PublishersStore);
    private messagingService = inject(MessagingService);
    private router = inject(Router);
    private dialog = inject(MatDialog);

    public id = input.required({ transform: numberAttribute });

    protected storyArc = this.storyArcDetailsStore.storyArc;
    protected books = this.storyArcDetailsStore.books;
    protected publisher = this.computePublisher();
    protected imageUrl = this.computeImageUrl();
    protected essentialOnly = signal(false);
    protected visibleBooks = this.computeVisibleBooks();

    constructor() {
        effect(() => {
            const id = this.id();
            untracked(() => {
                this.storyArcDetailsStore.setActiveStoryArc(id);
            });
        });
    }

    protected async edit() {
        const ref = this.dialog.open(StoryArcFormComponent, {
            data: this.storyArc(),
            minWidth: 700,
        });

        await firstValueFrom(ref.afterClosed());
        await this.storyArcDetailsStore.updateItem();
    }

    protected async deleteStoryArc() {
        const storyArc = this.storyArc();
        if (storyArc) {
            const [confirmDelete] = await this.messagingService.confirm(
                'Delete story arc',
                `Are you sure you want to delete the story arc ${storyArc.name}`,
            );
            if (confirmDelete) {
                await this.storyArcsStore.removeStoryArc(storyArc.id);
                this.router.navigate(['/story-arcs'], { replaceUrl: true });
            }
        }
    }

    private computePublisher() {
        return computed(() => {
            const publisherId = this.storyArc()?.publisherId;
            return publisherId
                ? this.publishersStore.entityMap()[publisherId]?.name
                : undefined;
        });
    }

    protected setEssentialOnly(event: MatSlideToggleChange) {
        this.essentialOnly.set(event.checked);
    }

    private computeVisibleBooks() {
        return computed(() =>
            this.essentialOnly()
                ? this.books().filter((book) => book.essential)
                : this.books(),
        );
    }

    private computeImageUrl() {
        return computed(() =>
            generateImagePath(
                this.id(),
                'arc',
                this.storyArc()?.lastUpdated,
            ),
        );
    }
}
