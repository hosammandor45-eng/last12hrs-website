import { getCollection, type CollectionEntry } from 'astro:content';

export type NewsEntry = CollectionEntry<'news'>;

export const CATEGORIES: Record<string, { label: string; description: string }> = {
  politics: { label: 'سياسة', description: 'أهم أخبار السياسة في مصر والعالم العربي والعالم، كل خبر بمصدره.' },
  egypt: { label: 'مصر', description: 'أهم أخبار مصر في آخر 12 ساعة، كل خبر بمصدره.' },
  'middle-east': { label: 'الشرق الأوسط', description: 'أهم أخبار الشرق الأوسط والعالم العربي، ومنه الإمارات، في آخر 12 ساعة.' },
  world: { label: 'العالم', description: 'أهم أخبار العالم في آخر 12 ساعة على الخريطة.' },
  economy: { label: 'اقتصاد', description: 'أخبار الاقتصاد والأسواق والأسعار، بمصادرها.' },
  sports: { label: 'رياضة', description: 'رياضة مصر أولًا، ثم البطولات العالمية، ثم الدوريات الأوروبية الخمسة الكبرى.' },
  tech: { label: 'تكنولوجيا', description: 'أخبار التكنولوجيا والذكاء الاصطناعي والهواتف، بمصادرها.' },
  entertainment: { label: 'منوعات', description: 'منوعات وثقافة وفن من مصر والعالم العربي.' },
};

/** الأقسام الجديدة في التنقل، وما يقابلها من أقسام المحتوى الحالي */
export const SECTION_GROUPS: { slug: string; label: string; cats: string[] }[] = [
  { slug: 'politics', label: 'سياسة', cats: ['politics', 'egypt', 'middle-east', 'world'] },
  { slug: 'economy', label: 'اقتصاد', cats: ['economy'] },
  { slug: 'sports', label: 'رياضة', cats: ['sports'] },
  { slug: 'tech', label: 'تكنولوجيا', cats: ['tech'] },
  { slug: 'entertainment', label: 'منوعات', cats: ['entertainment'] },
];

export const SPORTS_SCOPES: Record<string, string> = {
  egypt: 'رياضة مصر',
  global: 'بطولات عالمية',
  europe: 'الدوريات الأوروبية الخمسة الكبرى',
};

export async function getPublishedNews(): Promise<NewsEntry[]> {
  const all = await getCollection('news', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

/** رابط الخبر: حقل slug الاختياري (يسمح بروابط عربية للجديد) أو اسم الملف الحالي */
export const newsSlug = (e: NewsEntry) => (e.data.slug || '').trim() || e.id;
export const newsUrl = (e: NewsEntry) => `/news/${newsSlug(e)}/`;

/** نسخة WebP للعرض داخل الصفحات إن وُجدت (الصور التجريبية)، والأصل يبقى للمشاركة OG */
export function displayImage(src: string): string {
  return /^\/images\/demo-[a-z-]+\.png$/.test(src) ? src.replace(/\.png$/, '.webp') : src;
}

const dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  timeZone: 'Africa/Cairo',
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  hour: 'numeric', minute: '2-digit', hour12: true,
});
const shortFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  timeZone: 'Africa/Cairo', day: 'numeric', month: 'long',
  hour: 'numeric', minute: '2-digit', hour12: true,
});
const timeFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit', hour12: true,
});

export const formatDateTime = (d: Date) => `${dateFmt.format(d)} بتوقيت القاهرة`;
export const formatShort = (d: Date) => `${shortFmt.format(d)} بتوقيت القاهرة`;
export const formatTime = (d: Date) => timeFmt.format(d);

const arNum = (n: number) => n.toLocaleString('ar-EG-u-nu-latn');

/** وقت نسبي بالعربية: منذ 5 دقائق / منذ ساعة / منذ ٣ ساعات / منذ يومين */
export function relativeTime(d: Date, now = new Date()): string {
  const mins = Math.max(0, Math.floor((now.getTime() - d.getTime()) / 60000));
  if (mins < 1) return 'الآن';
  if (mins === 1) return 'منذ دقيقة';
  if (mins === 2) return 'منذ دقيقتين';
  if (mins < 60) return `منذ ${arNum(mins)} ${mins <= 10 ? 'دقائق' : 'دقيقة'}`;
  const hours = Math.floor(mins / 60);
  if (hours === 1) return 'منذ ساعة';
  if (hours === 2) return 'منذ ساعتين';
  if (hours < 24) return `منذ ${arNum(hours)} ${hours <= 10 ? 'ساعات' : 'ساعة'}`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'منذ يوم';
  if (days === 2) return 'منذ يومين';
  if (days < 30) return `منذ ${arNum(days)} ${days <= 10 ? 'أيام' : 'يومًا'}`;
  return formatShort(d);
}

/** مدة قراءة تقريبية من نص المقال */
export function readingMinutes(body: string): number {
  const words = (body || '').replace(/[#>*_`\-]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

/** صياغة مدة القراءة: دقيقة واحدة / دقيقتان / 3 دقائق / 11 دقيقة */
export function readingTimeLabel(minutes: number): string {
  if (minutes === 1) return 'دقيقة واحدة';
  if (minutes === 2) return 'دقيقتان';
  if (minutes <= 10) return `${minutes} دقائق`;
  return `${minutes} دقيقة`;
}

/** ترتيب النشرة: مصر، ثم العالم العربي (شامل الإمارات)، ثم العالم، ثم اقتصاد، ثم رياضة بترتيبها الداخلي */
export function bulletinRank(e: NewsEntry): number {
  const base: Record<string, number> = { egypt: 0, politics: 50, 'middle-east': 100, world: 200, economy: 300, sports: 400, tech: 500, entertainment: 600 };
  let r = base[e.data.category] ?? 700;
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

export function youtubeVideoId(url: string): string | null {
  const m = (url || '').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? m[1] : null;
}
