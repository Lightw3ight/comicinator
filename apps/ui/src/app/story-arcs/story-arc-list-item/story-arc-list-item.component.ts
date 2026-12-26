import { Component, computed, inject, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { StoryArc } from '../../core/models/story-arc.interface';
import { StoryArcsStore } from '../../core/store/story-arcs/story-arcs.store';
import { generateImageCssSrc } from '../../shared/generate-image-path';
import { ThumbActionsComponent } from '../../shared/thumb-actions/thumb-actions.component';
import { StoryArcFormComponent } from '../story-arc-form/story-arc-form.component';

@Component({
    selector: 'cbx-story-arc-list-item',
    templateUrl: 'story-arc-list-item.component.html',
    styleUrl: 'story-arc-list-item.component.scss',
    imports: [MatIcon, MatIconButton, ThumbActionsComponent],
    changeDetection: ChangeDetectionStrategy.Eager,
    host: {
        '[style.backgroundImage]': 'imageCssUrl()',
    },
})
export class StoryArcListItemComponent {
    private storyArcsStore = inject(StoryArcsStore);
    private dialog = inject(MatDialog);

    public readonly storyArc = input<StoryArc>();
    public readonly storyArcId = input<number>();

    protected readonly storyArcData = this.computeStoryArcData();
    protected readonly imageCssUrl = this.computeImageUrlSrc();
    private readonly timeStamp = signal<Date | undefined>(undefined);

    public async onEditClick(args: MouseEvent) {
        args.stopPropagation();
        const ref = this.dialog.open(StoryArcFormComponent, {
            data: this.storyArcData(),
            minWidth: 700,
            disableClose: true,
        });
        await firstValueFrom(ref.afterClosed());
        this.timeStamp.set(new Date());
    }

    private computeImageUrlSrc() {
        return computed(() =>
            generateImageCssSrc(
                this.storyArcData().id,
                'arc',
                this.timeStamp() ?? this.storyArcData().lastUpdated,
            ),
        );
    }

    private computeStoryArcData() {
        return computed(
            () =>
                this.storyArc() ??
                this.storyArcsStore.entityMap()[this.storyArcId()!],
        );
    }
}
