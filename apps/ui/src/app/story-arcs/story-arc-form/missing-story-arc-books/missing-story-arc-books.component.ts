import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle,
} from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ItemBase } from '../../../core/api/comic-vine/models/item-base.interface';

@Component({
    selector: 'cbx-missing-story-arc-books',
    templateUrl: 'missing-story-arc-books.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatDialogClose,
        MatButton,
        MatTableModule,
        CdkDrag,
        CdkDragHandle,
    ],
})
export class MissingStoryArcBooksComponent {
    protected missingBooks = inject<ItemBase[]>(MAT_DIALOG_DATA);
    private dialogRef = inject(MatDialogRef<MissingStoryArcBooksComponent>);

    protected close() {
        this.dialogRef.close();
    }
}
