import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedNews, CATEGORIES, newsUrl } from '../lib/news';

export async function GET(context: APIContext) {
  const news = await getPublishedNews();
  return rss({
    title: 'آخر ١٢ ساعة — Last 12 Hours',
    description: 'أهم أخبار آخر ١٢ ساعة على الخريطة — مين قال إيه؟ كل خبر بمصدره.',
    site: context.site!,
    items: news.map(n => ({
      title: n.data.title,
      description: n.data.summary,
      pubDate: n.data.publishedAt,
      link: newsUrl(n),
      categories: [CATEGORIES[n.data.category].label],
    })),
    customData: '<language>ar-eg</language>',
  });
}
