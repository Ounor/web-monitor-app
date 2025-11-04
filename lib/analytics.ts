import { Metric } from '@/types';
import { db } from './database';

export const Analytics = {

    getAveragePerformance(): number {
        const allMetrics = db.getMetrics('');
        if (allMetrics.length === 0) return 0;

        const total = allMetrics.reduce((sum, m) => sum + m.performance, 0);
        return Math.round(total / allMetrics.length);
    },


    getPerformanceRating(average: number): { label: string; level: 'high' | 'medium' | 'low' } {
        if (average >= 80) {
            return { label: 'Высокий', level: 'high' };
        } else if (average >= 50) {
            return { label: 'Средний', level: 'medium' };
        } else {
            return { label: 'Низкий', level: 'low' };
        }
    },
};
