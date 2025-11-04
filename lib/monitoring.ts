import { Metric } from '@/types';
import { db } from '@/lib/database';
import { JSDOM } from 'jsdom';

export class WebsiteMonitor {
    /**
     * Возвращает метрики по умолчанию для недоступных сайтов
     */
    private static getFailedMetrics() {
        return {
            loadTime: 0,
            status: 0,
            performance: 0,
            accessibility: 0,
            bestPractices: 0,
            seo: 0,
        };
    }

    static async checkWebsite(url: string): Promise<Omit<Metric, 'id' | 'websiteId' | 'timestamp'>> {
        const startTime = Date.now();

        let normalizedUrl = url.trim();
        if (!normalizedUrl) {
            return {
                ...this.getFailedMetrics(),
                error: 'Empty URL',
            };
        }

        if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
            normalizedUrl = 'https://' + normalizedUrl;
        }

        try {
            new URL(normalizedUrl);
        } catch {
            return {
                ...this.getFailedMetrics(),
                error: 'Invalid URL',
            };
        }

        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000); // 5 сек

            const response = await fetch(normalizedUrl, {
                method: 'GET',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.6998.178 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.9',
                    'Accept-Encoding': 'gzip, deflate, br',
                    'Referer': 'https://www.google.com/',
                    'DNT': '1', // Do Not Track
                    'Connection': 'keep-alive',
                    'Upgrade-Insecure-Requests': '1',                },
                signal: controller.signal,
                redirect: 'follow',
            });

            clearTimeout(timeout);

            const loadTime = Date.now() - startTime;
            const html = await response.text();

            const dom = new JSDOM(html, { url: normalizedUrl });
            const doc = dom.window.document;

            const title = doc.querySelector('title')?.textContent?.trim();
            const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content');
            const h1Count = doc.querySelectorAll('h1').length;
            const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');

            let seoScore = 0;
            if (title && title.length >= 10 && title.length <= 60) seoScore += 25;
            if (metaDesc && metaDesc.length >= 50 && metaDesc.length <= 160) seoScore += 25;
            if (h1Count === 1) seoScore += 25;
            if (canonical) seoScore += 25;

            const images = doc.querySelectorAll('img');
            const imagesWithAlt = Array.from(images).filter(img => {
                const alt = img.getAttribute('alt');
                return alt !== null && alt.trim() !== '';
            });

            const hasLang = !!doc.documentElement.getAttribute('lang');

            let accessibilityScore = 0;
            if (images.length === 0 || imagesWithAlt.length === images.length) {
                accessibilityScore += 50;
            } else {
                accessibilityScore += (imagesWithAlt.length / images.length) * 50;
            }
            if (hasLang) accessibilityScore += 20;
            accessibilityScore += html.includes('aria-') ? 15 : 0;
            accessibilityScore += html.includes('role=') ? 15 : 0;

            const ttfb = loadTime * 0.3;
            const lcpEstimate = ttfb + Math.min(images.length * 100, 2000);
            const clsEstimate = html.includes('width=') || html.includes('height=') ? 0.1 : 0.25;

            let performanceScore = 0;
            if (lcpEstimate < 2500) performanceScore += 50;
            if (ttfb < 400) performanceScore += 30;
            if (loadTime < 3000) performanceScore += 20;

            let bestPracticesScore = 0;
            if (normalizedUrl.startsWith('https://')) bestPracticesScore += 20;

            const csp = response.headers.get('content-security-policy');
            if (csp) bestPracticesScore += 15;

            const xContentType = response.headers.get('x-content-type-options');
            if (xContentType?.toLowerCase() === 'nosniff') bestPracticesScore += 10;

            const cacheControl = response.headers.get('cache-control');
            if (cacheControl && (cacheControl.includes('max-age') || cacheControl.includes('immutable'))) {
                bestPracticesScore += 15;
            }

            const contentEncoding = response.headers.get('content-encoding');
            if (contentEncoding && ['gzip', 'br'].includes(contentEncoding)) {
                bestPracticesScore += 10;
            }

            if (doc.querySelector('meta[name="viewport"]')) bestPracticesScore += 10;
            if (doc.querySelector('script[async]') || doc.querySelector('script[defer]')) {
                bestPracticesScore += 10;
            }

            const healthScore = Math.round(
                (performanceScore + accessibilityScore + bestPracticesScore + seoScore) / 4
            );

            return {
                loadTime,
                status: response.status,
                performance: Math.round(performanceScore),
                accessibility: Math.round(accessibilityScore),
                bestPractices: Math.round(bestPracticesScore),
                seo: Math.round(seoScore),
                lcp: Math.round(lcpEstimate),
                fid: Math.round(ttfb),
                cls: Number(clsEstimate.toFixed(2)),
                healthScore,
                error: undefined,
            };
        } catch (error: any) {
            let errorMessage = 'Unknown error';

            if (error.name === 'AbortError') {
                errorMessage = 'Request timeout';
            } else if (error.message.includes('Failed to fetch')) {
                errorMessage = 'Network unreachable';
            } else if (error.message.includes('fetch failed')) {
                errorMessage = 'Fetch failed';
            } else {
                errorMessage = error.message;
            }

            console.log(`🛑 ${errorMessage}: ${normalizedUrl}`);

            return {
                ...this.getFailedMetrics(),
                error: errorMessage,
            };
        }
    }

    static async monitorAllWebsites() {
        const websites = db.getWebsites();
        for (const website of websites) {
            const metrics = await this.checkWebsite(website.url);
            db.addMetric({
                ...metrics,
                websiteId: website.id,
                timestamp: new Date(),
            });
        }
    }
}
