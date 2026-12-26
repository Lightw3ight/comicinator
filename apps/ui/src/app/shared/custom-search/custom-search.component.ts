import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import {
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
  ChangeDetectionStrategy
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';

@Component({
    selector: 'cbx-custom-search',
    templateUrl: 'custom-search.component.html',
    styleUrl: 'custom-search.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatDialogClose,
        MatButton,
        MatFormField,
        MatInput,
        MatLabel,
        CdkDrag,
        CdkDragHandle,
        FormsModule,
        MatRadioButton,
        MatRadioGroup,
    ],
})
export class CustomSearchComponent {
    private initialSearch = inject<string>(MAT_DIALOG_DATA);

    protected searchType = signal<'text' | 'id'>('text');

    protected searchValue = signal<string | number>(this.initialSearch);

    protected searchInputType = computed(() => {
        return this.searchType() === 'text' ? 'text' : 'number';
    });

    protected returnValue = computed(() => {
        if (this.searchType() === 'text') {
            return this.searchValue();
        } else {
            const num = Number(this.searchValue());
            return isNaN(num) ? null : num;
        }
    });

    protected inputLabel = computed(() => {
        return this.searchType() === 'text' ? 'Volume name' : 'Volume ID';
    });
}
