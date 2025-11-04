import { NextRequest } from 'next/server';
import { startCronJob } from '@/lib/cron';

// Флаг, чтобы крон запустился только один раз
let cronStarted = false;

export async function GET(request: NextRequest) {
    if (!cronStarted) {
        startCronJob();
        console.log('Cron job started');
        cronStarted = true;
    }

    return Response.json({ status: 'ok', message: 'Monitoring service is running' });
}
