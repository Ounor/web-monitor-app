import fs from 'fs';
import path from 'path';
import pdf from 'html-pdf';

export const ReportGenerator = {
    generateHTML(website: Website, metrics: Metric[]) {
        const latest = metrics[metrics.length - 1];
        return `
            <html>
            <head><title>Отчёт: ${website.name}</title></head>
            <body style="font-family: sans-serif; padding: 20px;">
                <h1>Отчёт по ${website.name}</h1>
                <p><strong>URL:</strong> <a href="${website.url}">${website.url}</a></p>
                <p><strong>Дата:</strong> ${new Date().toLocaleString()}</p>

                <h2>Метрики</h2>
                <ul>
                    <li>Производительность: ${latest.performance}/100</li>
                    <li>Доступность: ${latest.accessibility}/100</li>
                    <li>SEO: ${latest.seo}/100</li>
                    <li>Best Practices: ${latest.bestPractices}/100</li>
                    <li>Health Score: ${latest.healthScore}/100</li>
                </ul>

                <h2>Core Web Vitals</h2>
                <ul>
                    <li>LCP: ${latest.lcp} мс</li>
                    <li>FID: ${latest.fid} мс</li>
                    <li>CLS: ${latest.cls}</li>
                </ul>
            </body>
            </html>
        `;
    },

    async generatePDF(website: Website, metrics: Metric[], outputPath: string) {
        const html = this.generateHTML(website, metrics);
        const options = { format: 'A4' };

        return new Promise<void>((resolve, reject) => {
            pdf.create(html, options).toFile(outputPath, (err, res) => {
                if (err) reject(err);
                else resolve();
            });
        });
    },
};
