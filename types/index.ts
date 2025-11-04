export interface Website {
    id: string;
    url: string;
    name: string;
    createdAt: Date;
}

export interface Metric {
    id: string;
    websiteId: string;
    timestamp: Date;
    loadTime: number;
    performance: number;
    accessibility: number;
    bestPractices: number;
    seo: number;
    status: number;
    healthScore: number;
    error?: string;
}
