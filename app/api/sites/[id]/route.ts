import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'lib', 'db.json');

function readDb() {
    const data = fs.readFileSync(dbPath, 'utf-8');
    const parsed = JSON.parse(data);
    return {
        websites: parsed.websites,
        metrics: parsed.metrics,
    };
}

function writeDb(data: any) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 });
        }

        const db = readDb();

        const siteIndex = db.websites.findIndex((w: any) => w.id === id);
        if (siteIndex === -1) {
            return NextResponse.json({ error: 'Website not found' }, { status: 404 });
        }

        db.websites.splice(siteIndex, 1);
        db.metrics = db.metrics.filter((m: any) => m.websiteId !== id);

        writeDb(db);

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Delete error:', error);
        return NextResponse.json({ error: 'Failed to delete website' }, { status: 500 });
    }
}
