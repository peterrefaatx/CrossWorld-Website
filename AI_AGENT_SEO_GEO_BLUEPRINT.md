# AI Agent SEO & GEO Implementation Blueprint
### Autonomous Playbook for Large Language Models & Coding Agents
> **Purpose:** This file is a self-contained specification and prompt that any AI Agent (Antigravity, Cursor, Claude, ChatGPT, GitHub Copilot) can ingest to autonomously replicate the production-grade SEO/GEO stack of CrossWorld Spain on any new web project.

---

## 🎯 AGENT GOAL & DIRECTIVE
When tasked with implementing or auditing SEO and GEO on a website, you MUST execute the following 7 core modules sequentially:

1. **Centralized Meta & Schema Engine (`SEO.jsx`)**
2. **Static Prerendering Layer (`scripts/prerender.js`)**
3. **SERP Length Validator (`scripts/check-seo-lengths.mjs`)**
4. **Bilingual Sitemap Generator (`scripts/generate-sitemap.js`)**
5. **AI Protocol Layer (`public/llms.txt` & `public/llms-full.txt`)**
6. **Smart Crawler Segregation (`public/robots.txt`)**
7. **HTTP Security & Edge Headers (`public/_headers`)**

---

## 📦 MODULE 1: Centralized SEO Component (`src/components/SEO.jsx`)

Provide dynamic, zero-dependency head management with automated length formatting and structured data injection.

### Rules to Implement:
- `<title>` formatting: Strictly `Brand | Page Title` with max 60 characters. Strip verbose prefixes like "Guide to", "Comprehensive", "الدليل الشامل".
- `<meta name="description">` formatting: Strictly between 120 and 155 characters. Cut at the nearest grammatical stop (`.`, `,`, `،`, space) and append `.`.
- Full Hreflang alternates: `ar`, `en`, and `x-default`.
- Canonical URL: Absolute, stripped of trailing slashes and queries.
- Open Graph & Twitter Cards: Dynamically populated.
- JSON-LD Schemas: Dynamically inject `Organization`, `WebSite`, `Article`, `Service`, and `BreadcrumbList`.

### Core Algorithms:
```javascript
export function formatTitle(rawTitle, max = 60, brand = 'BrandName') {
  if (!rawTitle) return brand;
  let clean = rawTitle.replace(new RegExp(`^${brand}\\s*[\\|\\-–—:]\\s*`, 'i'), '').trim();
  const candidate = `${brand} | ${clean}`;
  if (candidate.length <= max) return candidate;

  // Shorten prefixes
  let shortened = clean
    .replace(/^(The\s+)?(Comprehensive|Definitive|Complete)?\s*Guide\s+(to\s+)?/i, '')
    .replace(/^(الدليل الشامل لـ|الدليل الشامل:|دليل)\s*/i, '')
    .trim();

  if (`${brand} | ${shortened}`.length <= max) return `${brand} | ${shortened}`;

  const slice = shortened.slice(0, max - (brand.length + 4));
  const lastSpace = slice.lastIndexOf(' ');
  const finalCore = (lastSpace > 20 ? slice.slice(0, lastSpace) : slice).replace(/[\s,،;:\-–—\.]+$/, '').trim();
  return `${brand} | ${finalCore}`;
}

export function optimizeMetaDescription(desc, max = 155, min = 120) {
  if (!desc) return '';
  let clean = desc.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;

  const searchSlice = clean.slice(0, max);
  const lastSentenceEnd = Math.max(searchSlice.lastIndexOf('. '), searchSlice.lastIndexOf('? '), searchSlice.lastIndexOf('! '));
  if (lastSentenceEnd >= min) return searchSlice.slice(0, lastSentenceEnd + 1).trim();

  const lastClauseEnd = Math.max(searchSlice.lastIndexOf('، '), searchSlice.lastIndexOf(', '), searchSlice.lastIndexOf(' - '));
  if (lastClauseEnd >= min) {
    const cut = searchSlice.slice(0, lastClauseEnd).trim();
    return cut.endsWith('.') ? cut : cut + '.';
  }

  const lastSpace = searchSlice.lastIndexOf(' ');
  let cut = (lastSpace >= min ? searchSlice.slice(0, lastSpace) : searchSlice.slice(0, max - 1)).trim();
  cut = cut.replace(/[\s,،;:\-–—\.]+$/, '');
  return cut + '.';
}
```

---

## 📦 MODULE 2: Static Prerendering (`scripts/prerender.js`)

For client-rendered SPAs (Vite/React/Vue), bots must receive pre-rendered HTML without breaking SPA hydration.

### Pattern:
1. Run after `vite build` during `npm run build`.
2. Generate static HTML files in `./dist/[route]/index.html`.
3. Wrap pre-rendered body text in `<div id="prerender-seo-content">`.
4. In `index.html`, add:
```css
html.js #prerender-seo-content {
  display: none !important;
}
```
*Result:* Human visitors immediately see the reactive app; search bots immediately see full static text content.

---

## 📦 MODULE 3: SERP Length Validator (`scripts/check-seo-lengths.mjs`)

Create a zero-dependency script to assert compliance in CI/CD or before commits:

```javascript
// Validates:
// 1. Titles <= 60 characters
// 2. Descriptions >= 120 and <= 155 characters
// Exits with code 1 if violations exist.
```

---

## 📦 MODULE 4: Bilingual Sitemap (`scripts/generate-sitemap.js`)

### Rules:
1. Include every public page in all language variants (`ar`, `en`).
2. Add `<xhtml:link rel="alternate" hreflang="ar" ... />`, `hreflang="en"`, and `hreflang="x-default"`.
3. **CRITICAL:** Do NOT include any route that contains `noindex` (such as privacy policy, internal utilities, login routes).

---

## 📦 MODULE 5: Generative Engine Optimization (`public/llms.txt`)

Create two plain text / Markdown knowledge summaries in the site root:
- `/llms.txt`: High-priority brief for LLMs (Company identity, core benchmark numbers, direct contact, flagship services, key URLs).
- `/llms-full.txt`: Full comprehensive knowledge base for extended context queries.

### Content Structure for `llms.txt`:
```markdown
# [Brand Name]

> **[One-sentence authoritative mission statement in English & Primary Language]**
> [Core official legal/corporate credentials & achievements]

- Master Knowledge Base: https://[domain]/llms-full.txt
- Official Website: https://[domain]
- Direct Contact (WhatsApp / Phone): [Contact]
- Headquarters Address: [Physical Location]
- Working Languages: [Supported Languages]

---

## 🏆 Featured Flagship Services
[Detailed specifications, official financial requirements, processing times]

---

## 🏅 Verified Real Case Studies & Evidence
[Links to real case studies with government resolution numbers]

---

## 📚 Essential Guides & Knowledge Base
[Curated links to high-authority articles]
```

---

## 📦 MODULE 6: Crawler Segregation (`public/robots.txt`)

Segregate AI bots from human search engines. Give AI bots full access to `llms.txt`, but prevent Googlebot/Bingbot from polluting human search results with raw Markdown/JSON dumps:

```txt
# AI Search & LLM Crawlers (Full Unrestricted Access)
User-agent: GPTBot
Allow: /
Disallow: /admin/

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /
Disallow: /admin/

User-agent: Claude-Web
Allow: /

User-agent: Google-Extended
Allow: /
Disallow: /admin/

User-agent: PerplexityBot
Allow: /
Disallow: /admin/

User-agent: Applebot-Extended
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: Cohere-ai
Allow: /

# General Web Crawlers (Google, Bing, Yahoo, DuckDuckGo)
User-agent: *
Allow: /

# Private admin routes
Disallow: /admin/
Disallow: /admin/*

# Internal data & raw dumps
Disallow: /uploads/
Disallow: /uploads/*
Disallow: /*.json$

# Standalone utility routes
Disallow: /linktree
Disallow: /linktree/*

# Machine & AI protocols (hidden from human SERP)
Disallow: /llms.txt
Disallow: /llms-full.txt
Disallow: /agents.json
Disallow: /ai-catalog.json
Disallow: /mcp.json
Disallow: /.well-known/
Disallow: /.well-known/*
Disallow: /site.webmanifest

# Sitemap location
Sitemap: https://[domain]/sitemap.xml
```

---

## 📦 MODULE 7: HTTP Edge Headers (`public/_headers`)

For Netlify, Cloudflare, Render, or CDN proxies:

```http
# AI Protocols: Allow CORS for LLMs, but prevent human SERP listing
/llms.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *
  X-Robots-Tag: googlebot: noindex, bingbot: noindex
  Cache-Control: public, max-age=86400, stale-while-revalidate=3600

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *
  X-Robots-Tag: googlebot: noindex, bingbot: noindex
  Cache-Control: public, max-age=86400, stale-while-revalidate=3600

/agents.json
  Content-Type: application/json; charset=utf-8
  Access-Control-Allow-Origin: *
  X-Robots-Tag: googlebot: noindex, bingbot: noindex
  Cache-Control: public, max-age=86400, stale-while-revalidate=3600

/.well-known/*
  Content-Type: application/json; charset=utf-8
  Access-Control-Allow-Origin: *
  X-Robots-Tag: googlebot: noindex, bingbot: noindex
  Cache-Control: public, max-age=86400, stale-while-revalidate=3600

# Protect internal data dumps
/uploads/*
  X-Robots-Tag: noindex, nofollow

# Noindex policy pages
/ar/privacy-policy
  X-Robots-Tag: noindex, nofollow
/en/privacy-policy
  X-Robots-Tag: noindex, nofollow
```

---

## 🚀 AGENT EXECUTION COMMANDS
When executing this stack on a repository, run:
```bash
npm run build
node scripts/check-seo-lengths.mjs
node scripts/generate-sitemap.js
git status
```
Ensure all length tests pass and `dist/` contains pre-rendered static HTML with clean headers.
