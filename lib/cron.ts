import { WebsiteMonitor } from '@/lib/monitoring';

export function startCronJob() {
    console.log('✅ Мониторинг запущен. Проверка каждые 60 секунд.');

    WebsiteMonitor.monitorAllWebsites();

    setInterval(() => {
        console.log('🔄 Запуск автоматического мониторинга...');
        WebsiteMonitor.monitorAllWebsites();
    }, 60 * 1000); // 60 секунд
}
