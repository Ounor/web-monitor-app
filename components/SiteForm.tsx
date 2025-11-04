'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

export default function SiteForm({ onSiteAdded }: { onSiteAdded: () => void }) {
    const [url, setUrl] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!url || !name) return;

        try {
            setLoading(true);
            const response = await fetch('/api/sites', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, name }),
            });

            if (response.ok) {
                setUrl('');
                setName('');
                onSiteAdded?.();
            } else {
                setError('Failed to add site');
            }
        } catch (err) {
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };


    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Добавить сайт для мониторинга</h2>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Название сайта
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Мой сайт"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        URL сайта
                    </label>
                    <input
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="https://example.com"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    {loading ? 'Добавление...' : 'Добавить сайт'}
                </button>
            </div>
        </form>
    );
}
