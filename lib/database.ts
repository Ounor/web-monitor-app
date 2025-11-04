import fs from 'fs';
import path from 'path';
import { Website, Metric } from '@/types';

const dbPath = path.join(process.cwd(), 'lib', 'db.json');

function readDb() {
    const data = fs.readFileSync(dbPath, 'utf-8');
    const parsed = JSON.parse(data);
    return {
        websites: parsed.websites.map((w: any) => ({
            ...w,
            createdAt: new Date(w.createdAt)
        })),
        metrics: parsed.metrics.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
        }))
    };
}

function writeDb(data: any) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

export const db = {
    getWebsites(): Website[] {
        return readDb().websites;
    },

    getWebsite(id: string): Website | undefined {
        return readDb().websites.find(w => w.id === id);
    },

    addWebsite(website: Omit<Website, 'id' | 'createdAt'>) {
        const data = readDb();
        const newWebsite: Website = {
            ...website,
            id: Math.random().toString(36).substr(2, 9),
            createdAt: new Date(),
        };
        data.websites.push(newWebsite);
        writeDb(data);
        return newWebsite;
    },

    deleteWebsite(id: string) {
        const data = readDb();
        data.websites = data.websites.filter(w => w.id !== id);
        data.metrics = data.metrics.filter(m => m.websiteId !== id);
        writeDb(data);
    },

    getMetrics(websiteId: string): Metric[] {
        return readDb().metrics.filter(m => m.websiteId === websiteId);
    },

    addMetric(metric: Omit<Metric, 'id'>) {
        const data = readDb();
        const newMetric: Metric = {
            ...metric,
            id: Math.random().toString(36).substr(2, 9),
        };
        data.metrics.push(newMetric);
        writeDb(data);
        return newMetric;
    },
};
