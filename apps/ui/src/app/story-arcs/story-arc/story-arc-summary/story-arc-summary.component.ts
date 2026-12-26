import { Component, computed, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { StoryArcBook } from '../../../core/models/story-arc-book.interface';
import { BooksStore } from '../../../core/store/books/books.store';

@Component({
    selector: 'cbx-story-arc-summary',
    templateUrl: 'story-arc-summary.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: 'story-arc-summary.component.scss',
})
export class StoryArcSummaryComponent {
    private booksStore = inject(BooksStore);

    public books = input.required<StoryArcBook[]>();

    protected essentialCount = computed(
        () => this.books().filter((book) => book.essential).length,
    );

    protected readCount = computed(() => {
        const states = this.booksStore.userBookStateMap();
        return this.books().filter((book) => states[book.id]?.complete).length;
    });

    protected progress = computed(() => {
        const total = this.books().length;
        return total === 0
            ? 0
            : Math.round((this.readCount() / total) * 100);
    });
}
