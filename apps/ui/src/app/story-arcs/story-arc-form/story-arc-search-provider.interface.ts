export interface StoryArcSearchResult {
    id: string;
    name: string;
    publisher?: string;
    imageUrl?: string;
    source: string;
}

export interface StoryArcSearchDetails {
    name: string;
    description?: string;
    publisher?: {
        id: number;
        name: string;
        externalUrl?: string;
    };
    imageUrl?: string;
    issues: Array<{
        id: number;
        name: string;
    }>;
}

export interface StoryArcSearchProvider {
    readonly key: string;
    readonly name: string;
    search(name: string): Promise<StoryArcSearchResult[]>;
    getDetails(id: string): Promise<StoryArcSearchDetails>;
}
