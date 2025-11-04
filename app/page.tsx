'use client';

import { useState, useEffect } from 'react';
import { Website } from '@/types';
import SiteForm from '@/components/SiteForm';
import SiteList from '@/components/SiteList';
import { RefreshCw, BarChart3, AlertCircle } from 'lucide-react';


export default function Home() {
  const [sites, setSites] = useState<Website[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSites = async () => {
    try {
      setError(null);
      const response = await fetch('/api/sites');

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: Website[] = await response.json();
      setSites(data);
    } catch (error) {
      console.error('Error fetching sites:', error);
      setError('Failed to load sites from server.');
      setSites([]);
    }
  };


  const runMonitoring = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/monitor', { method: 'POST' });
      if (response.ok) {
        fetchSites();
      }
    } catch (error) {
      setError('Monitoring failed');
    } finally {
      setLoading(false);
    }
  };


  const handleSiteAdded = () => {
    fetchSites();
  };

  useEffect(() => {
    fetchSites();

    fetch('/api/health')
        .then(res => res.json())
        .then(data => console.log('Health check:', data))
        .catch(err => console.error('Health check failed:', err));
  }, []);

  return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-8">
            <p className="text-gray-600">
              Автоматический мониторинг производительности и доступности сайтов университета
            </p>
          </div>

          {/* Отображение ошибок */}
          {error && (
              <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center">
                <AlertCircle className="w-5 h-5 text-yellow-500 mr-2" />
                <p className="text-yellow-700">{error}</p>
              </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <SiteForm onSiteAdded={handleSiteAdded} />
            </div>

            <div className="space-y-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Быстрые действия</h2>
                </div>

                <button
                    onClick={runMonitoring}
                    disabled={loading || sites.length === 0}
                    className="flex items-center justify-center w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  {loading ? 'Проверка...' : 'Запустить проверку'}
                </button>

                {sites.length === 0 && (
                    <p className="text-sm text-gray-500 mt-2 text-center">
                      Добавьте сайты для мониторинга
                    </p>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Статистика</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-blue-700">Сайтов</p>
                    <p className="text-2xl font-bold text-blue-900">{sites.length}</p>
                  </div>
                  <div>
                    <p className="text-blue-700">Статус</p>
                    <p className="text-2xl font-bold text-green-600">✓ Активен</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <SiteList sites={sites} onSitesChange={fetchSites} />
          </div>

          {/* Демо-информация */}
          <div className="mt-8 bg-gray-100 rounded-lg p-4 text-center">
            <p className="text-sm text-gray-600">
            </p>
          </div>
        </div>
      </div>
  );
}
