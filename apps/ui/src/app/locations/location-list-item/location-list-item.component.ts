import { Component, computed, inject, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { Location } from '../../core/models/location.interface';
import { generateImageCssSrc } from '../../shared/generate-image-path';
import { ThumbActionsComponent } from '../../shared/thumb-actions/thumb-actions.component';
import { LocationFormComponent } from '../location-form/location-form.component';
import { LocationsStore } from '../../core/store/locations/locations.store';

@Component({
    selector: 'cbx-location-list-item',
    templateUrl: 'location-list-item.component.html',
    styleUrl: 'location-list-item.component.scss',
    imports: [MatIcon, MatIconButton, ThumbActionsComponent],
    changeDetection: ChangeDetectionStrategy.Eager,
    host: {
        '[style.backgroundImage]': 'imageCssUrl()',
    },
})
export class LocationListItemComponent {
    private dialog = inject(MatDialog);
    private locationStore = inject(LocationsStore);

    public location = input<Location>();
    public readonly locationId = input<number>();

    protected readonly imageCssUrl = this.computeImageUrlSrc();
    protected readonly locationData = this.computeLocationData();
    private readonly timeStamp = signal<Date | undefined>(undefined);

    public async onEditClick(args: MouseEvent) {
        args.stopPropagation();
        const ref = this.dialog.open(LocationFormComponent, {
            data: this.locationData(),
            minWidth: 700,
            disableClose: true,
        });
        await firstValueFrom(ref.afterClosed());
        this.timeStamp.set(new Date());
    }

    private computeImageUrlSrc() {
        return computed(() => {
            return generateImageCssSrc(
                this.locationData().id,
                'loc',
                this.timeStamp() ?? this.locationData().lastUpdated,
            );
        });
    }

    private computeLocationData() {
        return computed(() => {
            return (
                this.location() ??
                this.locationStore.entityMap()[this.locationId()!]
            );
        });
    }
}
