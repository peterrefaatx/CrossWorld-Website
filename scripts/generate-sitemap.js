import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { articles } from '../src/data/articles.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://www.crossworldspain.com';
const TODAY = new Date().toISOString().split('T')[0];

function formatIsoDate(val, fallback = TODAY) {
  if (!val) return fallback;
  const d = val instanceof Date ? val : new Date(val);
  return Number.isNaN(d.getTime()) ? fallback : d.toISOString().split('T')[0];
}

const ARTICLE_DATES = articles
  .map((a) => formatIsoDate(a.updated_at || a.created_at || a.date, ''))
  .filter(Boolean)
  .sort();
const LATEST_ARTICLE_DATE = ARTICLE_DATES[ARTICLE_DATES.length - 1] || TODAY;
const STATIC_SERVICE_LASTMOD = '2026-12-14';

const STATIC_PAGES = [
  { path: '', priorityAr: '1.0', priorityEn: '0.9', changefreq: 'weekly' },
  { path: 'nomadas-digitales', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'weekly' },
  { path: 'estudiar-en-espana', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'weekly' },
  { path: 'formacion-profesional', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'weekly' },
  { path: 'traduccion-jurada-legalizacion', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'weekly' },
  { path: 'non-lucrativa', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'weekly' },
  { path: 'arraigo-sociolaboral', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'weekly' },
  { path: 'arraigo-socioformativo', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'weekly' },
  { path: 'arraigo-segunda-oportunidad', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'weekly' },
  { path: 'schengen-visa-egypt', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'weekly' },
  { path: 'articles', priorityAr: '0.9', priorityEn: '0.85', changefreq: 'daily' },
  { path: 'contact', priorityAr: '0.8', priorityEn: '0.75', changefreq: 'monthly' },
  { path: 'share-experience', priorityAr: '0.7', priorityEn: '0.65', changefreq: 'monthly' },
];

function buildUrlEntry({ loc, arUrl, enUrl, lastmod, changefreq, priority }) {
  return `  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${arUrl}" />
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${arUrl}" />
    <lastmod>${lastmod || TODAY}</lastmod>
    <changefreq>${changefreq || 'weekly'}</changefreq>
    <priority>${priority || '0.8'}</priority>
  </url>`;
}

export function generateSitemap() {
  const urlEntries = [];

  // 1. Static Pages
  for (const page of STATIC_PAGES) {
    const subPath = page.path ? `/${page.path}` : '';
    const arUrl = `${BASE_URL}/ar${subPath}/`;
    const enUrl = `${BASE_URL}/en${subPath}/`;
    const staticLastmod =
      page.path === '' || page.path === 'articles' ? LATEST_ARTICLE_DATE : STATIC_SERVICE_LASTMOD;

    // Arabic URL
    urlEntries.push(
      buildUrlEntry({
        loc: arUrl,
        arUrl,
        enUrl,
        lastmod: staticLastmod,
        changefreq: page.changefreq,
        priority: page.priorityAr,
      })
    );

    // English URL
    urlEntries.push(
      buildUrlEntry({
        loc: enUrl,
        arUrl,
        enUrl,
        lastmod: staticLastmod,
        changefreq: page.changefreq,
        priority: page.priorityEn,
      })
    );
  }

  // 2. Article Pages
  for (const art of articles) {
    const slugAr = art.slug_ar || art.slug;
    const slugEn = art.slug_en || art.slug;
    const arUrl = `${BASE_URL}/ar/article/${slugAr}/`;
    const enUrl = `${BASE_URL}/en/article/${slugEn}/`;
    const lastmod = formatIsoDate(art.updated_at || art.created_at || art.date, LATEST_ARTICLE_DATE);

    // Arabic article URL
    urlEntries.push(
      buildUrlEntry({
        loc: arUrl,
        arUrl,
        enUrl,
        lastmod,
        changefreq: 'weekly',
        priority: '0.85',
      })
    );

    // English article URL
    urlEntries.push(
      buildUrlEntry({
        loc: enUrl,
        arUrl,
        enUrl,
        lastmod,
        changefreq: 'weekly',
        priority: '0.75',
      })
    );
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">

${urlEntries.join('\n\n')}

</urlset>
`;

  const sitemapPath = path.resolve(__dirname, '../public/sitemap.xml');
  fs.writeFileSync(sitemapPath, sitemapXml, 'utf8');
  console.log(`[Sitemap] Generated ${urlEntries.length} URL entries in ${sitemapPath}`);
}

// Run if called directly
generateSitemap();
