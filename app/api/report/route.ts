import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { ReportGenerator } from '@/lib/report';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const websiteId = searchParams.get('websiteId');

    if (!websiteId) {
        return NextResponse.json({ error: 'websiteId required' }, { status: 400 });
    }

    const website = db.getWebsites().find(w => w.id === websiteId);
    const metrics = db.getMetrics(websiteId);

    if (!website) {
        return NextResponse.json({ error: 'Website not found' }, { status: 404 });
    }

    const html = ReportGenerator.generateHTML(website, metrics);
    return new Response(html, {
        headers: {
            'Content-Type': 'text/html',
        },
    });
}
