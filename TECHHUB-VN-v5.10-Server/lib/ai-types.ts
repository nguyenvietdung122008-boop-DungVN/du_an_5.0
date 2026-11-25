export type AIReference = {
    url: string;
    title: string;
};

export type AISection = {
    text: string;
    citations: { end: number; source: number }[];
};

export type AIAnswer = {
    sections: AISection[];
    sources: AIReference[];
    updatedAt: string;
};

export type AIStatus = {
    enabled: boolean;
    news: AIAnswer | null;
    newsFresh: boolean;
    nextNewsAt: string;
    newsState: 'waiting' | 'running' | 'success' | 'failed' | 'missed';
};
