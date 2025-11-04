'use client';

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Metric } from '@/types';

interface HealthChartProps {
    metrics: Metric[];
    dataKey: 'performance' | 'accessibility' | 'bestPractices' | 'seo' | 'healthScore';
    color?: string;
    label: string;
}

export default function HealthChart({ metrics, dataKey, color = '#10b981', label }: HealthChartProps) {
    const data = metrics
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        .slice(-10)
        .map(m => ({
            time: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            value: Math.round(m[dataKey]),
        }));

    const average = data.length > 0
        ? Math.round(data.reduce((sum, m) => sum + m.value, 0) / data.length)
        : 0;

    if (data.length === 0) {
        return (
            <div className="text-xs text-gray-500 italic h-20 flex items-center justify-center bg-gray-50 rounded">
                Нет данных
            </div>
        );
    }

    return (
        <div className="w-full h-24 mt-1">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                    <XAxis
                        dataKey="time"
                        tick={{ fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        hide={data.length < 2}
                        animationDuration={300}
                    />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip
                        contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                        formatter={(value: any) => [`${value}/100`, label]}
                        isAnimationActive={true}
                        animationDuration={200}
                    />
                    <ReferenceLine
                        y={average}
                        stroke="#f59e0b"
                        strokeDasharray="3 3"
                        label={{
                            value: `ср. ${average}`,
                            position: 'left',
                            fill: '#f59e0b',
                            fontSize: 10,
                            fontWeight: 'bold',
                        }}
                        animationDuration={400}
                    />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, fill: color }}
                        isAnimationActive={true}
                        animationDuration={600}
                        animationEasing="ease-in-out"
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
