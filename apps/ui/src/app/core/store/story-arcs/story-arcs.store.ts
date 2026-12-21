import { signalStore, withState } from '@ngrx/signals';
import { withStoryArcsCoreFeature } from './story-arcs-core.feature';
import {
    STORY_ARCS_INITIAL_STATE,
} from './story-arcs-state.interface';

export const StoryArcsStore = signalStore(
    { providedIn: 'root' },
    withState(STORY_ARCS_INITIAL_STATE),
    withStoryArcsCoreFeature(),
);
