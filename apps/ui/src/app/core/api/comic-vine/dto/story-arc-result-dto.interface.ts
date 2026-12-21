import { ImageResultDto } from './image-result.dto';
import { ItemBaseDto } from './item-base-dto.interface';

export interface StoryArcResultDto {
    id: number;
    name: string;
    api_detail_url: string;
    site_detail_url: string;
    deck?: string;
    description?: string;
    image: ImageResultDto;
    publisher?: ItemBaseDto;
    issues?: ItemBaseDto[];
    date_added?: string;
    date_last_updated?: string;
}
