import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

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


export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const websiteId = searchParams.get('websiteId');

    if (!websiteId) {
        return NextResponse.json({ error: 'websiteId is required' }, { status: 400 });
    }

    try {
        const db = readDb();
        const siteMetrics = db.metrics.filter(m => m.websiteId === websiteId);
        return NextResponse.json(siteMetrics);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to load metrics' }, { status: 500 });
    }
}
