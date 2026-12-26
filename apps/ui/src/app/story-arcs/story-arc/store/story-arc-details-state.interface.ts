import { StoryArcBook } from '../../../core/models/story-arc-book.interface';
import { StoryArc } from '../../../core/models/story-arc.interface';

export interface StoryArcDetailsState {
    storyArc: StoryArc | undefined;
    books: StoryArcBook[];
}

export const STORY_ARC_DETAILS_INITIAL_STATE: StoryArcDetailsState = {
    storyArc: undefined,
    books: [],
};
