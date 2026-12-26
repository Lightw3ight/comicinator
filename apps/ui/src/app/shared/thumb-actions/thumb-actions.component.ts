import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'cbx-thumb-actions',
    template: '<ng-content></ng-content>',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: 'thumb-actions.component.scss',
})
export class ThumbActionsComponent {}
