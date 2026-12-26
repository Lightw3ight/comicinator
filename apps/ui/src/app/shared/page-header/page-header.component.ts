import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'cbx-page-header',
    templateUrl: 'page-header.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: 'page-header.component.scss',
})
export class PageHeaderComponent {
    public title = input<string>();
}
