import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
} from '@angular/material/dialog';
import { MessageDialogOptions } from '../message-dialog-options.interface';

@Component({
    selector: 'cbx-message-dialog',
    templateUrl: 'message-dialog.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatDialogClose,
        MatButtonModule,
        MatCheckbox,
    ],
})
export class MessageDialogComponent {
    protected options = inject<MessageDialogOptions>(MAT_DIALOG_DATA);
    protected applyToAll = signal(false);
}
