import {
    CdkDrag,
    CdkDragDrop,
    CdkDropList,
    moveItemInArray,
} from '@angular/cdk/drag-drop';
import { OverlayModule } from '@angular/cdk/overlay';
import { ElementRef, ChangeDetectionStrategy } from '@angular/core';
import {
    Component,
    computed,
    effect,
    inject,
    input,
    model,
    OnInit,
    signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import {
    MatAutocompleteModule,
    MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import {
    MatSlideToggle,
    MatSlideToggleChange,
} from '@angular/material/slide-toggle';
import { BooksApiService } from '../../../core/api/books/books-api.service';
import { Book } from '../../../core/models/book.interface';
import { MessagingService } from '../../../core/messaging/messaging.service';
import { StoryArcBook } from '../../../core/models/story-arc-book.interface';

@Component({
    selector: 'cbx-story-arc-books',
    templateUrl: 'story-arc-books.component.html',
    styleUrl: 'story-arc-books.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        CdkDropList,
        CdkDrag,
        MatButtonModule,
        MatIcon,
        MatAutocompleteModule,
        MatInputModule,
        MatFormFieldModule,
        ReactiveFormsModule,
        MatSelectModule,
        MatSlideToggle,
        OverlayModule,
    ],
})
export class StoryArcBooksComponent implements OnInit {
    private booksApi = inject(BooksApiService);
    private messaging = inject(MessagingService);
    public storyArcId = input<number>();
    public publisherId = input<number>();
    public bookIds = model.required<number[]>();
    public essentialBookIds = model.required<number[]>();

    protected books = signal<StoryArcBook[]>([]);
    protected seriesOptions = signal<string[]>([]);
    protected volumeOptions = signal<Array<number | string>>([]);
    protected issueOptions = signal<Book[]>([]);
    protected selectedSeries = signal<string | undefined>(undefined);
    protected selectedVolume = signal<number | string | undefined>(undefined);
    protected selectedIssue = signal<Book | undefined>(undefined);
    protected seriesControl = new FormControl<string>('');
    protected seriesFilter = signal('');
    protected filteredSeriesOptions = signal<string[]>([]);
    protected positionOpen = signal(false);
    protected positionOrigin = signal<ElementRef>(
        new ElementRef(document.body),
    );
    protected positionOptions = signal<number[]>([]);
    protected positionBook = signal<Book | undefined>(undefined);
    protected positionIndex = computed(() => {
        const book = this.positionBook();
        if (!book) {
            return 1;
        }
        const index = this.books().findIndex((item) => item.id === book.id);
        return index >= 0 ? index + 1 : 1;
    });
    private previousPublisherId: number | undefined;
    private bookLoadSequence = 0;

    constructor() {
        effect(() => {
            const ids = this.bookIds();
            void this.loadBooksByIds(ids);
        });

        this.seriesControl.valueChanges.subscribe((value) => {
            const filter = (value ?? '').trim().toLocaleLowerCase();
            this.seriesFilter.set(filter);
            this.filteredSeriesOptions.set(
                this.seriesOptions().filter((series) =>
                    series.toLocaleLowerCase().includes(filter),
                ),
            );

            if (this.selectedSeries() !== value) {
                this.selectedSeries.set(undefined);
                this.selectedVolume.set(undefined);
                this.selectedIssue.set(undefined);
                this.volumeOptions.set([]);
                this.issueOptions.set([]);
            }
        });

        effect(() => {
            const publisherId = this.publisherId();
            if (this.previousPublisherId === undefined) {
                this.previousPublisherId = publisherId;
                void this.loadSeries(publisherId);
                return;
            }

            if (this.previousPublisherId !== publisherId) {
                this.previousPublisherId = publisherId;
                this.selectedSeries.set(undefined);
                this.selectedVolume.set(undefined);
                this.selectedIssue.set(undefined);
                this.volumeOptions.set([]);
                this.issueOptions.set([]);
                this.seriesControl.setValue('');
                this.seriesFilter.set('');
                void this.loadSeries(publisherId);
            }
        });
    }

    public async ngOnInit() {
        if (this.storyArcId()) {
            const books = await this.booksApi.selectByStoryArc(
                this.storyArcId()!,
            );
            this.books.set(books);
            this.bookIds.set(books.map((book) => book.id));
            this.essentialBookIds.set(
                books.filter((book) => book.essential).map((book) => book.id),
            );
        }
    }

    protected async setSeries(series: string | undefined) {
        this.selectedSeries.set(series);
        this.selectedVolume.set(undefined);
        this.selectedIssue.set(undefined);
        this.issueOptions.set([]);

        if (!series) {
            this.volumeOptions.set([]);
            return;
        }

        const seriesBooks = await this.getSeriesBooks(series);
        const volumes = new Set(
            seriesBooks
                .map((book) => book.volume)
                .filter((volume) => volume != null),
        );
        this.volumeOptions.set(
            [...volumes].sort((a, b) => String(a).localeCompare(String(b))),
        );
    }

    protected selectSeries(event: MatAutocompleteSelectedEvent) {
        const series = event.option.value as string;
        this.seriesControl.setValue(series, { emitEvent: true });
        void this.setSeries(series);
    }

    protected async setVolume(volume: number | string | undefined) {
        this.selectedVolume.set(volume);
        this.selectedIssue.set(undefined);

        const series = this.selectedSeries();
        if (!series || volume == null) {
            this.issueOptions.set([]);
            return;
        }

        const seriesBooks = await this.getSeriesBooks(series);
        this.issueOptions.set(
            seriesBooks
                .filter((book) => String(book.volume) === String(volume))
                .sort((a, b) => Number(a.number ?? 0) - Number(b.number ?? 0)),
        );
    }

    protected setIssue(issueId: number) {
        this.selectedIssue.set(
            this.issueOptions().find((book) => book.id === issueId),
        );
    }

    protected addIssue() {
        const issue = this.selectedIssue();
        if (!issue || this.bookIds().includes(issue.id)) {
            return;
        }

        this.books.update((books) => [
            ...books,
            { ...issue, essential: false },
        ]);
        this.bookIds.update((ids) => [...ids, issue.id]);
        this.resetSelection();
    }

    protected resetSelection() {
        this.seriesControl.setValue('');
        this.seriesFilter.set('');
        this.filteredSeriesOptions.set(
            this.seriesOptions().filter((series) =>
                series.toLocaleLowerCase().includes(''),
            ),
        );
        this.selectedSeries.set(undefined);
        this.selectedVolume.set(undefined);
        this.selectedIssue.set(undefined);
        this.volumeOptions.set([]);
        this.issueOptions.set([]);
    }

    protected async removeBook(book: Book) {
        const [confirmed] = await this.messaging.confirm(
            'Remove book',
            `Remove ${this.formatBook(book)} from this story arc?`,
        );
        if (!confirmed) {
            return;
        }

        this.books.update((books) =>
            books.filter((item) => item.id !== book.id),
        );
        this.essentialBookIds.update((ids) =>
            ids.filter((id) => id !== book.id),
        );
        this.bookIds.update((ids) => ids.filter((id) => id !== book.id));
    }

    protected reorder(event: CdkDragDrop<Book[]>) {
        const reordered = [...this.books()];
        moveItemInArray(reordered, event.previousIndex, event.currentIndex);
        this.books.set(reordered);
        this.bookIds.set(reordered.map((book) => book.id));
    }

    protected setEssential(bookId: number, event: MatSlideToggleChange) {
        if (event.checked) {
            this.essentialBookIds.update((ids) =>
                ids.includes(bookId) ? ids : [...ids, bookId],
            );
        } else {
            this.essentialBookIds.update((ids) =>
                ids.filter((id) => id !== bookId),
            );
        }
    }

    protected openPositionSelector(event: MouseEvent, book: Book) {
        event.stopPropagation();
        this.positionBook.set(book);
        this.positionOrigin.set(
            new ElementRef(event.currentTarget as HTMLElement),
        );
        this.positionOptions.set(
            Array.from(
                { length: this.books().length },
                (_, index) => index + 1,
            ),
        );
        this.positionOpen.set(true);
    }

    protected closePositionSelector() {
        this.positionOpen.set(false);
    }

    protected moveToPosition(position: number) {
        const book = this.positionBook();
        if (!book) {
            return;
        }

        const reordered = [...this.books()];
        const currentIndex = reordered.findIndex((item) => item.id === book.id);
        if (currentIndex < 0) {
            return;
        }

        const targetIndex = Math.max(
            0,
            Math.min(position - 1, reordered.length - 1),
        );
        moveItemInArray(reordered, currentIndex, targetIndex);
        this.books.set(reordered);
        this.bookIds.set(reordered.map((item) => item.id));
        this.positionOpen.set(false);

        setTimeout(() => {
            const row = document.querySelector(
                `[data-story-arc-book-id="${book.id}"]`,
            );
            row?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
    }

    protected formatBook(book: Book) {
        const volume = book.volume ? `Vol. ${book.volume}` : '';
        const issue = book.number ? `#${book.number}` : '';
        return [book.series, volume, issue].filter(Boolean).join(' - ');
    }

    private async loadBooksByIds(ids: number[]) {
        const sequence = ++this.bookLoadSequence;

        if (ids.length === 0) {
            this.books.set([]);
            return;
        }

        const books = await this.booksApi.selectByIds(ids);
        if (sequence !== this.bookLoadSequence) {
            return;
        }
        const booksById = new Map(books.map((book) => [book.id, book]));
        this.books.set(
            ids
                .map((id) => booksById.get(id))
                .filter((book): book is Book => book != null)
                .map((book) => ({
                    ...book,
                    essential: this.essentialBookIds().includes(book.id),
                })),
        );
    }

    private async loadSeries(publisherId: number | undefined) {
        if (publisherId == null) {
            this.seriesOptions.set([]);
            this.filteredSeriesOptions.set([]);
            return;
        }
        const series = await this.booksApi.selectSeriesByPublisher(publisherId);
        this.seriesOptions.set(series);
        const filter = this.seriesFilter();
        this.filteredSeriesOptions.set(
            series.filter((item) => item.toLocaleLowerCase().includes(filter)),
        );
    }

    private async getSeriesBooks(series: string) {
        const books = await this.booksApi.selectByGroup('series', series);
        const publisherId = this.publisherId();
        return publisherId == null
            ? []
            : books.filter((book) => book.publisherId === publisherId);
    }
}
