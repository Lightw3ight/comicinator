import { StoryArc } from '../../models/story-arc.interface';
import { EntityBaseState } from '../entity-base-state.interface';

export interface StoryArcsState
    extends EntityBaseState<StoryArc, number> {}

export const STORY_ARCS_INITIAL_STATE: StoryArcsState = {
    sortField: 'name',
    sortDirection: 'ASC',
    searchText: undefined,
    pagesLoaded: {},
    pagedData: [],
    itemCount: 0,
    columnCount: 0,
};
