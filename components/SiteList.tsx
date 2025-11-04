'use client';

import {useEffect, useState} from 'react';
import {Website, Metric} from '@/types';
import {AlertCircle, CheckCircle, Clock} from 'lucide-react';
import PerformanceChart from './PerformanceChart';
import HealthChart from "@/components/HealthChart";

interface SiteListProps {
    sites: Website[];
    onSitesChange: () => void;
}

export default function SiteList({sites, onSitesChange}: SiteListProps) {
    const [metrics, setMetrics] = useState<Record<string, Metric | null>>({});
    const [allMetrics, setAllMetrics] = useState<Record<string, Metric[]>>({});

    useEffect(() => {
        const loadMetrics = async () => {
            const newAllMetrics: Record<string, Metric[]> = {};
            const newLatestMetrics: Record<string, Metric | null> = {};

            for (const site of sites) {
                try {
                    const response = await fetch(`/api/metrics?websiteId=${site.id}`);
                    if (response.ok) {
                        const data: Metric[] = await response.json();
                        newAllMetrics[site.id] = data;

                        const latest = data.sort(
                            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
                        )[0];

                        newLatestMetrics[site.id] = latest || null;
                    } else {
                        newAllMetrics[site.id] = [];
                        newLatestMetrics[site.id] = null;
                    }
                } catch (error) {
                    console.error(`Failed to load metrics for ${site.id}`, error);
                    newAllMetrics[site.id] = [];
                    newLatestMetrics[site.id] = null;
                }
            }

            setAllMetrics(newAllMetrics);
            setMetrics(newLatestMetrics);
        };

        if (sites.length > 0) {
            loadMetrics();
        }
    }, [sites]);

    const getHealthColor = (status: number) => {
        if (status === 0) return 'text-gray-400';
        if (status >= 200 && status < 400) return 'text-green-600';
        return 'text-red-600';
    };

    const getPerformanceColor = (score: number) => {
        if (score >= 90) return 'bg-green-500';
        if (score >= 50) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    if (sites.length === 0) {
        return (
            <div className="text-center py-8 bg-white rounded-lg shadow">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4"/>
                <p className="text-gray-500">Нет добавленных сайтов</p>
            </div>
        );
    }

    return (
        <div>
            <h2 className="text-xl font-semibold mb-4">Мониторинг сайтов</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {sites.map(site => {
                    const metric = metrics[site.id];
                    console.log(metric)
                    const isOnline = metric && metric.status >= 200 && metric.status < 400;

                    return (
                        <div
                            key={site.id}
                            className="bg-white p-4 rounded-lg shadow border hover:shadow-md transition-shadow flex flex-col"
                        >
                            {/* Заголовок и ссылка */}
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-900 text-sm truncate" title={site.name}>
                                    {site.name}
                                </h3>
                                <a
                                    href={site.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-blue-600 hover:underline block truncate"
                                    title={site.url}
                                >
                                    {(() => {
                                        try {
                                            const url = new URL(site.url);
                                            return url.hostname;
                                        } catch (error) {
                                            try {
                                                const url = new URL('https://' + site.url);
                                                return url.hostname;
                                            } catch (e) {
                                                return site.url || 'Неизвестный сайт';
                                            }
                                        }
                                    })()}

                                </a>

                                {/* Статус */}
                                <div className="flex items-center gap-1 mt-2">
                                    {metric ? (
                                        <>
                                            <div
                                                className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}
                                            ></div>
                                            <span className="text-xs text-gray-600">
                                            {isOnline ? 'Работает' : `  Ошибка: ${metric.error}`}


                                        </span>
                                        </>
                                    ) : (
                                        <span className="text-xs text-gray-400">-</span>
                                    )}
                                </div>

                                {/* Прогресс-бар */}
                                {metric && (
                                    <div className="mt-2">
                                        <div className="flex justify-between text-xs text-gray-600">
                                            <span>Perf</span>
                                            <span>{Math.round(metric.performance)}</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                                            <div
                                                className={`h-1.5 rounded-full ${getPerformanceColor(
                                                    metric.performance
                                                )}`}
                                                style={{width: `${Math.max(metric.performance, 5)}%`}}
                                            ></div>
                                        </div>
                                    </div>
                                )}

                                {/* График */}
                                <div className="mt-3">
                                    <PerformanceChart metrics={allMetrics[site.id] || []}/>

                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-gray-600 mb-1">Health Score</p>
                                    <HealthChart
                                        metrics={allMetrics[site.id] || []}
                                        dataKey="healthScore"
                                        color="#8b5cf6"
                                        label="Health Score"
                                    />
                                </div>
                            </div>

                            {/* Кнопки */}
                            <div className="flex gap-2 mt-3">
                                <a
                                    href={site.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 text-center text-xs bg-blue-600 text-white py-1 px-2 rounded hover:bg-blue-700 transition"
                                    title="Перейти на сайт"
                                >
                                    Перейти
                                </a>
                                <button
                                    onClick={async () => {
                                        console.log('ID сайта:', site.id);

                                        if (confirm(`Удалить сайт "${site.name}"?`)) {
                                            try {
                                                const response = await fetch(`/api/sites/${site.id}`, {
                                                    method: 'DELETE',
                                                });

                                                console.log('Ответ:', await response.clone().json());

                                                if (response.ok) {
                                                    onSitesChange();
                                                } else {
                                                    alert('Ошибка при удалении');
                                                }
                                            } catch (error) {
                                                console.error('Ошибка:', error);
                                                alert('Сетевая ошибка');
                                            }
                                        }
                                    }}
                                >
                                    ×
                                </button>
                            </div>

                        </div>
                    );
                })}
            </div>
        </div>
    );

}
