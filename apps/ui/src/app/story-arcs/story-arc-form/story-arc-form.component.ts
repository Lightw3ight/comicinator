import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import {
    Component,
    inject,
    OnDestroy,
    OnInit,
    signal,
} from '@angular/core';
import {
    NonNullableFormBuilder,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTab, MatTabGroup } from '@angular/material/tabs';
import { StoryArc } from '../../core/models/story-arc.interface';
import { PublishersStore } from '../../core/store/publishers/publishers.store';
import { StoryArcsStore } from '../../core/store/story-arcs/story-arcs.store';
import { StoryArcBooksComponent } from './story-arc-books/story-arc-books.component';

@Component({
    selector: 'cbx-story-arc-form',
    templateUrl: 'story-arc-form.component.html',
    styleUrl: 'story-arc-form.component.scss',
    imports: [
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatDialogClose,
        MatButtonModule,
        ReactiveFormsModule,
        MatIcon,
        MatInputModule,
        MatSelectModule,
        MatTabGroup,
        MatTab,
        CdkDrag,
        CdkDragHandle,
        StoryArcBooksComponent,
    ],
})
export class StoryArcFormComponent implements OnInit, OnDestroy {
    private storyArcsStore = inject(StoryArcsStore);
    private publishersStore = inject(PublishersStore);
    private dialogRef = inject(MatDialogRef<StoryArcFormComponent>);
    private formBuilder = inject(NonNullableFormBuilder);
    protected storyArc = inject<StoryArc>(MAT_DIALOG_DATA, {
        optional: true,
    });

    protected publishers = this.publishersStore.entities;
    protected imageUrl = signal<string | undefined>(undefined);
    protected imageBlob = signal<Blob | undefined>(undefined);
    protected form = this.createForm();
    protected bookIds = signal<number[]>([]);

    public async ngOnInit() {
        if (this.storyArc) {
            await this.loadImage(this.storyArc.id);
        }
    }

    public ngOnDestroy() {
        this.clearImage();
    }

    protected clearImage() {
        this.imageBlob.set(undefined);
        const imageUrl = this.imageUrl();
        if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
            this.imageUrl.set(undefined);
        }
    }

    protected onImageSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (file) {
            this.setImage(file);
        }
    }

    protected publisherChanged(publisherId: number | undefined) {
        this.bookIds.set([]);
        this.form.controls.publisherId.setValue(publisherId);
    }

    protected async save() {
        if (!this.form.valid) {
            return;
        }

        const formValue = this.form.getRawValue();
        if (this.storyArc) {
            await this.storyArcsStore.updateStoryArc(
                this.storyArc.id,
                formValue,
                this.imageBlob(),
                this.bookIds(),
            );
        } else {
            await this.storyArcsStore.createStoryArc(
                formValue,
                this.imageBlob(),
                this.bookIds(),
            );
        }

        this.dialogRef.close();
    }

    private async loadImage(storyArcId: number) {
        const image = await this.storyArcsStore.selectImage(storyArcId);
        if (image) {
            this.setImage(image);
        }
    }

    private setImage(image: Blob) {
        this.clearImage();
        this.imageBlob.set(image);
        this.imageUrl.set(URL.createObjectURL(image));
    }

    private createForm() {
        const form = this.formBuilder.group({
            name: ['', Validators.required],
            description: [''],
            publisherId: [undefined as number | undefined],
        });

        if (this.storyArc) {
            form.patchValue(this.storyArc);
            form.markAsPristine();
        }

        return form;
    }
}
