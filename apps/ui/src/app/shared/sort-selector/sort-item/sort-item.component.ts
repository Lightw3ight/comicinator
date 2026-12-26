import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'cbx-sort-item',
    changeDetection: ChangeDetectionStrategy.Eager,
    template: '',
})
export class SortItemComponent {
    public readonly field = input.required<string>();
    public readonly label = input.required<string>();
}
