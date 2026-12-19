import { getCollection, type CollectionEntry } from 'astro:content';

export type NewsEntry = CollectionEntry<'news'>;

export const CATEGORIES: Record<string, { label: string; description: string }> = {
  egypt: { label: 'مصر', description: 'أهم أخبار مصر في آخر ١٢ ساعة، كل خبر بمصدره.' },
  'middle-east': { label: 'الشرق الأوسط', description: 'أهم أخبار الشرق الأوسط والعالم العربي، ومنه الإمارات، في آخر ١٢ ساعة.' },
  world: { label: 'العالم', description: 'أهم أخبار العالم في آخر ١٢ ساعة على الخريطة.' },
  economy: { label: 'اقتصاد', description: 'أخبار الاقتصاد والأسواق والأسعار، بمصادرها.' },
  sports: { label: 'رياضة', description: 'رياضة مصر أولًا، ثم البطولات العالمية، ثم الدوريات الأوروبية الخمسة الكبرى.' },
};

export const SPORTS_SCOPES: Record<string, string> = {
  egypt: 'رياضة مصر',
  global: 'بطولات عالمية',
  europe: 'الدوريات الأوروبية الخمسة الكبرى',
};

export async function getPublishedNews(): Promise<NewsEntry[]> {
  const all = await getCollection('news', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

const dateFmt = new Intl.DateTimeFormat('ar-EG', {
  timeZone: 'Africa/Cairo',
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  hour: 'numeric', minute: '2-digit', hour12: true,
});
const shortFmt = new Intl.DateTimeFormat('ar-EG', {
  timeZone: 'Africa/Cairo', day: 'numeric', month: 'long',
  hour: 'numeric', minute: '2-digit', hour12: true,
});

export const formatDateTime = (d: Date) => `${dateFmt.format(d)} بتوقيت القاهرة`;
export const formatShort = (d: Date) => `${shortFmt.format(d)} بتوقيت القاهرة`;

/** ترتيب النشرة: مصر، ثم العالم العربي (شامل الإمارات)، ثم العالم، ثم اقتصاد، ثم رياضة بترتيبها الداخلي */
export function bulletinRank(e: NewsEntry): number {
  const base: Record<string, number> = { egypt: 0, 'middle-east': 100, world: 200, economy: 300, sports: 400 };
  let r = base[e.data.category] ?? 500;
  if (e.data.category === 'sports') {
    r += e.data.sportsScope === 'egypt' ? 0 : e.data.sportsScope === 'global' ? 10 : 20;
  }
  return r;
}

export function sortForBulletin(list: NewsEntry[]): NewsEntry[] {
  return [...list].sort((a, b) =>
    bulletinRank(a) - bulletinRank(b) ||
    b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export function tiktokVideoId(url: string): string | null {
  const m = (url || '').match(/video\/(\d{6,})/);
  return m ? m[1] : null;
}
