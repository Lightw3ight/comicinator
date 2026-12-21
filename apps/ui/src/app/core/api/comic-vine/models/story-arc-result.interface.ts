import { ImageResult } from './image-result';
import { ItemBase } from './item-base.interface';

export interface StoryArcResult {
    id: number;
    name: string;
    apiUrl: string;
    siteUrl: string;
    deck?: string;
    description?: string;
    image: ImageResult;
    publisher?: ItemBase;
    issues?: ItemBase[];
    dateAdded?: Date;
    dateLastUpdated?: Date;
}
