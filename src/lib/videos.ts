import settings from '../data/settings.json';
import { tiktokVideoId, youtubeVideoId } from './news';

export type VideoItem = {
  url: string;
  title: string;
  duration: string;
  thumb: string | null;
  platform: string;
};

/** فيديوهات يوتيوب/تيك توك من إعدادات لوحة التحكم (settings.json) */
export function getSettingsVideos(limit = 24): VideoItem[] {
  const s = settings as any;
  return [
    ...((s.videos || []) as any[])
      .filter(v => v && typeof v.url === 'string' && v.url.trim())
      .map(v => {
        const url = v.url.trim();
        const yt = youtubeVideoId(url);
        const tt = tiktokVideoId(url);
        return {
          url,
          title: (v.title || '').trim() || (yt ? 'فيديو من قناتنا على يوتيوب' : 'فيديو من حسابنا على تيك توك'),
          duration: (v.duration || '').trim(),
          thumb: yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : null,
          platform: yt ? 'يوتيوب' : tt ? 'تيك توك' : 'فيديو',
        };
      }),
    ...((s.tiktokVideos || []) as string[])
      .filter(u => tiktokVideoId(u || ''))
      .map(u => ({
        url: u,
        title: 'نشرة آخر ١٢ ساعة على تيك توك',
        duration: '',
        thumb: null,
        platform: 'تيك توك',
      })),
  ].slice(0, limit);
}
