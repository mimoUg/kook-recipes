import { getCollection, type CollectionEntry } from 'astro:content';

export type Rezept = CollectionEntry<'rezepte'>;

/**
 * Master switch for the German section (/de/). While false, no /de/ page is
 * built, so nothing German is published, indexed or listed in the sitemap.
 * Set DE_PREVIEW=1 at build time to render the drafts locally for review.
 */
export const DE_LIVE = false;
export const DE_PREVIEW = process.env.DE_PREVIEW === '1';
export const DE_ENABLED = DE_LIVE || DE_PREVIEW;

export function getRezeptSlug(rezept: Rezept): string {
    return rezept.id.replace(/\/index$/, '');
}

export function formatDateDe(date: Date | null): string {
    if (!date) return '';
    return new Intl.DateTimeFormat('de-DE', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

export async function getAllRezepte(): Promise<Rezept[]> {
    if (!DE_ENABLED) return [];
    const all = await getCollection('rezepte');
    return all
        .filter((r) => DE_PREVIEW || r.data.published === true)
        .sort((a, b) => {
            const at = a.data.publishedDate?.getTime() ?? 0;
            const bt = b.data.publishedDate?.getTime() ?? 0;
            return bt - at || a.data.title.localeCompare(b.data.title, 'de');
        });
}

/** hreflang alternates for a German recipe page. */
export function deAlternates(site: URL, slug: string, enSlug?: string) {
    const self = new URL(`/de/rezepte/${slug}/`, site).toString();
    const alts = [{ hreflang: 'de-DE', href: self }];
    if (enSlug) {
        const en = new URL(`/recipes/${enSlug}/`, site).toString();
        alts.push({ hreflang: 'en', href: en });
        alts.push({ hreflang: 'x-default', href: en });
    } else {
        alts.push({ hreflang: 'x-default', href: self });
    }
    return alts;
}
