// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import keystatic from '@keystatic/astro';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

// slug -> English slug for German recipes that have an English equivalent
const deDir = './src/content/rezepte';
/** @type {Record<string,string>} */
const enMap = {};
if (existsSync(deDir)) {
    for (const f of readdirSync(deDir).filter((n) => n.endsWith('.md'))) {
        const src = readFileSync(`${deDir}/${f}`, 'utf8');
        const en = /^enSlug:\s*["']?([^"'\n]+)["']?\s*$/m.exec(src)?.[1];
        if (en) enMap[f.replace(/\.md$/, '')] = en;
    }
}
const site = 'https://kookrecipes.com';


// https://astro.build/config
export default defineConfig({
    site: process.env.SITE_URL || 'https://kookrecipes.com',
    integrations: [react(), keystatic(), sitemap({
            filter: (page) =>
                !/\/de\/(impressum|datenschutz)\/?$/.test(page),
            serialize(item) {
                const m = /\/de\/rezepte\/([^/]+)\/?$/.exec(item.url);
                if (m) {
                    const links = [{ url: item.url, lang: 'de-DE' }];
                    if (enMap[m[1]]) {
                        links.push({ url: `${site}/recipes/${enMap[m[1]]}/`, lang: 'en' });
                    }
                    item.links = links;
                }
                return item;
            },
        })],
    adapter: vercel(),
    output: 'static',
    // Keystatic's admin UI needs to run its own scripts, so the strict
    // default CSP would block it. The public site has no user-generated HTML.
    security: {
        csp: false,
    },
    markdown: {
        shikiConfig: {
            theme: 'github-light',
        },
    },
});
