import {
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
} from 'sequelize';
import { parseDate } from '../../helpers/parse-date';
import { db } from '../db';
import { Publisher } from '../publisher/publisher';

class StoryArc extends Model<
    InferAttributes<StoryArc>,
    InferCreationAttributes<StoryArc>
> {
    declare id: number;
    declare name: string;
    declare description?: string;
    declare image?: Buffer;
    declare dateAdded: Date;
    declare lastUpdated: Date;
    declare publisherId?: number;
}

StoryArc.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false,
            unique: true,
        },
        name: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        description: DataTypes.TEXT,
        image: DataTypes.BLOB,
        dateAdded: {
            type: DataTypes.DATE,
            allowNull: false,
            get() {
                return parseDate(this.getDataValue('dateAdded'));
            },
        },
        lastUpdated: {
            type: DataTypes.DATE,
            allowNull: false,
            get() {
                return parseDate(this.getDataValue('lastUpdated'));
            },
        },
        publisherId: {
            type: DataTypes.INTEGER,
            references: {
                model: Publisher,
                key: 'id',
            },
        },
    },
    {
        sequelize: db,
        modelName: 'StoryArc',
    },
);

export { StoryArc };
