export interface CblReadingList {
    name: string;
    path: string;
    publisher?: string;
    downloadUrl: string;
}

export interface CblBook {
    name: string;
    series: string;
    number?: string;
    volume?: string;
    year?: string;
    issueId: number;
}

export interface CblReadingListDetails {
    name: string;
    books: CblBook[];
}
