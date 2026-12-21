import { Book } from './book/book';
import { BookCharacter } from './book/book-character';
import { BookLocation } from './book/book-location';
import { BookStoryArc } from './book/book-story-arc';
import { BookTeam } from './book/book-team';
import { Character } from './character/character';
import { Location } from './location/location';
import { Team } from './team/team';
import { TeamCharacter } from './team/team-character';
import { db } from './db';
import { Library } from './library/library';
import { LibraryFilter } from './library/library-filter';
import { Publisher } from './publisher/publisher';
import { StoryArc } from './story-arc/story-arc';
import { userDb } from './user-db';
import { USER_DATA_PATH } from '../app-paths';

export async function initializeModelRelationships() {
    Book.belongsToMany(Character, {
        through: BookCharacter,
        foreignKey: 'bookId',
    });
    Book.belongsToMany(Location, {
        through: BookLocation,
        foreignKey: 'bookId',
    });
    Book.belongsToMany(Team, {
        through: BookTeam,
        foreignKey: 'bookId',
    });
    Book.belongsToMany(StoryArc, {
        through: BookStoryArc,
        foreignKey: 'bookId',
        otherKey: 'storyArcId',
    });

    Character.belongsToMany(Book, {
        through: BookCharacter,
        foreignKey: 'characterId',
    });
    Character.belongsToMany(Team, {
        through: TeamCharacter,
        foreignKey: 'characterId',
    });

    Team.belongsToMany(Book, {
        through: BookTeam,
        foreignKey: 'teamId',
    });
    Team.belongsToMany(Character, {
        through: TeamCharacter,
        foreignKey: 'teamId',
    });

    Location.belongsToMany(Book, {
        through: BookLocation,
        foreignKey: 'locationId',
    });

    StoryArc.belongsToMany(Book, {
        through: BookStoryArc,
        foreignKey: 'storyArcId',
        otherKey: 'bookId',
    });
    StoryArc.belongsTo(Publisher, { foreignKey: 'publisherId' });
    Publisher.hasMany(StoryArc, { foreignKey: 'publisherId' });

    LibraryFilter.belongsTo(Library, { foreignKey: 'libraryId' });

    await db.sync();
    await userDb.sync();
}
