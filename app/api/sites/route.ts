import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';

export async function GET() {
    try {
        const sites = db.getWebsites();
        return NextResponse.json(sites);
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to load sites' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const site = db.addWebsite(body);
        return NextResponse.json(site, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to add site' },
            { status: 500 }
        );
    }
}
