import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import {
    Component,
    computed,
    inject,
    OnDestroy,
    OnInit,
    signal,
} from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { MatButtonModule, MatIconButton } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialog,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatTab, MatTabGroup } from '@angular/material/tabs';
import { StoryArc } from '../../core/models/story-arc.interface';
import { PublishersStore } from '../../core/store/publishers/publishers.store';
import { StoryArcsStore } from '../../core/store/story-arcs/story-arcs.store';
import { StoryArcBooksComponent } from './story-arc-books/story-arc-books.component';
import { SettingsStore } from '../../core/store/settings/settings.store';
import { BooksApiService } from '../../core/api/books/books-api.service';
import { StoryArcSearchResultsComponent } from './story-arc-search-results/story-arc-search-results.component';
import { MissingStoryArcBooksComponent } from './missing-story-arc-books/missing-story-arc-books.component';
import { firstValueFrom } from 'rxjs';
import { StoryArcSearchProviderRegistry } from './providers/story-arc-search-provider.registry';
import {
    StoryArcSearchDetails,
    StoryArcSearchResult,
} from './story-arc-search-provider.interface';

export interface StoryArcFormModel {
    name: string;
    description: string;
    publisherId: number | null;
}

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
        MatIconButton,
        FormField,
        MatIcon,
        MatInputModule,
        MatSelectModule,
        MatMenuModule,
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
    private booksApi = inject(BooksApiService);
    private settingsStore = inject(SettingsStore);
    private dialog = inject(MatDialog);
    private searchProviders = inject(StoryArcSearchProviderRegistry);
    private dialogRef = inject(MatDialogRef<StoryArcFormComponent>);
    protected storyArc = inject<StoryArc>(MAT_DIALOG_DATA, {
        optional: true,
    });

    protected publishers = this.publishersStore.entities;
    protected imageUrl = signal<string | undefined>(undefined);
    protected imageBlob = signal<Blob | undefined>(undefined);
    protected formModel = signal<StoryArcFormModel>({
        name: '',
        description: '',
        publisherId: null,
    });
    protected form = this.createForm();
    protected bookIds = signal<number[]>([]);
    protected essentialBookIds = signal<number[]>([]);
    protected showSearch = computed(
        () => !!this.settingsStore.settings.apiKey(),
    );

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

    protected async scan(providerKey: string) {
        const name = this.form.name().value();
        if (!name) {
            return;
        }

        const provider = this.searchProviders.get(providerKey);
        if (!provider) {
            return;
        }

        const ref = this.dialog.open(StoryArcSearchResultsComponent, {
            data: { search: name, provider },
            minWidth: 800,
        });
        const selected = (await firstValueFrom(ref.afterClosed())) as
            | {
                  result: StoryArcSearchResult;
                  details: StoryArcSearchDetails;
              }
            | undefined;
        if (!selected) {
            return;
        }
        await this.applySearchDetails(selected.details);
    }

    private async applySearchDetails(details: StoryArcSearchDetails) {
        let publisherId = this.form.publisherId().value();
        if (details.publisher) {
            const existing = this.publishersStore.findPublisher(
                details.publisher.id || undefined,
                details.publisher.name,
            );
            publisherId =
                existing?.id ??
                (await this.publishersStore.addPublisher({
                    name: details.publisher.name,
                    externalId: details.publisher.id || undefined,
                    externalUrl: details.publisher.externalUrl,
                }));
        }

        if (details.name) {
            this.form.name().value.set(details.name);
        }
        if (details.description != null) {
            this.form.description().value.set(details.description);
        }
        if (publisherId != null) {
            this.form.publisherId().value.set(publisherId);
        }

        if (details.imageUrl) {
            try {
                const response = await fetch(details.imageUrl);
                if (response.ok) {
                    this.setImage(await response.blob());
                }
            } catch {
                // Leave the existing image unchanged if download fails.
            }
        }

        const issueIds = details.issues.map((issue) => issue.id);
        const existingBooks = await this.booksApi.selectByExternalIds(issueIds);
        const booksByExternalId = new Map(
            existingBooks.map((book) => [book.externalId, book]),
        );
        const orderedExistingBooks = issueIds
            .map((issueId) => booksByExternalId.get(issueId))
            .filter(
                (book): book is (typeof existingBooks)[number] => book != null,
            );
        const orderedBookIds = orderedExistingBooks.map((book) => book.id);
        this.bookIds.set(orderedBookIds);

        const missing = details.issues
            .filter(
                (issue) =>
                    !existingBooks.some((book) => book.externalId === issue.id),
            )
            .map((issue) => ({
                id: issue.id,
                name: issue.name,
                apiUrl: '',
                siteUrl: '',
            }));

        if (missing.length) {
            await this.dialog
                .open(MissingStoryArcBooksComponent, {
                    data: missing,
                    minWidth: 500,
                })
                .afterClosed()
                .toPromise();
        }

        await new Promise((resolve) => setTimeout(resolve));
        this.bookIds.set(orderedBookIds);
    }

    protected async save() {
        if (!this.form().valid()) {
            return;
        }

        const modelValue = this.formModel();
        const formValue = {
            ...modelValue,
            publisherId: modelValue.publisherId ?? undefined,
        };
        if (this.storyArc) {
            await this.storyArcsStore.updateStoryArc(
                this.storyArc.id,
                formValue,
                this.imageBlob(),
                this.bookIds(),
                this.essentialBookIds(),
            );
        } else {
            await this.storyArcsStore.createStoryArc(
                formValue,
                this.imageBlob(),
                this.bookIds(),
                this.essentialBookIds(),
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
        this.formModel.set({
            name: this.storyArc?.name ?? '',
            description: this.storyArc?.description ?? '',
            publisherId: this.storyArc?.publisherId ?? null,
        });

        return form(this.formModel, (schemaPath) => {
            required(schemaPath.name);
        });
    }
}
