import { Book } from '../../../core/models/book.interface';
import { StoryArc } from '../../../core/models/story-arc.interface';

export interface StoryArcDetailsState {
    storyArc: StoryArc | undefined;
    books: Book[];
}

export const STORY_ARC_DETAILS_INITIAL_STATE: StoryArcDetailsState = {
    storyArc: undefined,
    books: [],
};
