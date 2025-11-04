import { NextRequest, NextResponse } from 'next/server';
import { WebsiteMonitor } from '@/lib/monitoring';

export async function POST(request: NextRequest) {
    try {
        await WebsiteMonitor.monitorAllWebsites();
        return NextResponse.json({ success: true, message: 'Monitoring completed' });
    } catch (error) {
        console.error('Error during monitoring:', error);
        return NextResponse.json(
            { success: false, error: 'Monitoring failed' },
            { status: 500 }
        );
    }
}
