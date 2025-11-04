'use client';

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Metric } from '@/types';

interface PerformanceChartProps {
    metrics: Metric[];
}

export default function PerformanceChart({ metrics }: PerformanceChartProps) {
    const data = metrics
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        .slice(-10)
        .map(m => ({
            time: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            performance: Math.round(m.performance),
        }));

    const average = metrics.length > 0
        ? Math.round(metrics.reduce((sum, m) => sum + m.performance, 0) / metrics.length)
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
                <LineChart
                    data={data}
                    margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
                    style={{ transition: 'all 0.5s ease' }}
                >


                    <YAxis domain={[0, 100]} hide />

                    <Tooltip
                        contentStyle={{
                            borderRadius: '8px',
                            fontSize: '12px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        }}
                        labelStyle={{ fontWeight: 'bold' }}
                        formatter={(value: any) => [`${value}/100`, 'Производительность']}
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
                        dataKey="performance"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, fill: '#059669' }}
                        isAnimationActive={true}
                        animationDuration={600}
                        animationEasing="ease-in-out"
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
