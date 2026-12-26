import { CommonModule } from '@angular/common';
import { Component, computed, input, OnInit, TemplateRef, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'cbx-thumb-list-row',
    templateUrl: 'thumb-list-row.component.html',
    styleUrl: 'thumb-list-row.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule],
})
export class ThumbListRowComponent {
    public readonly data = input<any[] | undefined>();
    public readonly itemTemplate = input.required<TemplateRef<any>>();
}
