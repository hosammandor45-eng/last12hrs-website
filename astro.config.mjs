import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// العنوان الأساسي للموقع — مكان واحد للتغيير:
// الافتراضي هو النطاق الفرعي المجاني من Cloudflare Pages.
// لو اشتريت دومين خاص بعدين، حط متغير بيئة SITE_URL في Cloudflare Pages
// (مثال: https://last12hrs.com) واعمل إعادة نشر، من غير ما تعدّل الكود.
const SITE_URL = process.env.SITE_URL || 'https://last12hrs.pages.dev';

export default defineConfig({
  site: SITE_URL,
  integrations: [sitemap()],
  build: { inlineStylesheets: 'auto' },
});
