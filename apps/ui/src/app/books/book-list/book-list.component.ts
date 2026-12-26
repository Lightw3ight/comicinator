import {
  booleanAttribute,
  Component,
  inject,
  input,
  OnDestroy,
  ChangeDetectionStrategy
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Book } from '../../core/models/book.interface';
import { StoryArcBook } from '../../core/models/story-arc-book.interface';
import { ThumbListItemTemplateDirective } from '../../shared/virtual-thumb-list/thumb-list-item-template.directive';
import { VirtualThumbListComponent } from '../../shared/virtual-thumb-list/virtual-thumb-list.component';
import { BookListItemComponent } from './../book-list-item/book-list-item.component';
import { ElectronService } from '../../core/electron.service';

@Component({
    selector: 'cbx-book-list',
    templateUrl: 'book-list.component.html',
    styleUrl: 'book-list.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        BookListItemComponent,
        VirtualThumbListComponent,
        ThumbListItemTemplateDirective,
        RouterLink,
    ],
})
export class BookListComponent implements OnDestroy {
    private electron = inject(ElectronService);

    public books = input.required<StoryArcBook[] | Book[]>();
    public dimReadBooks = input(false, { transform: booleanAttribute });
    public storyArcId = input<number>();

    public async ngOnDestroy() {
        await this.electron.abortImageQueue();
    }
}
