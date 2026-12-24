import { useEffect } from 'react';
import { useI18n } from '@/src/i18n/I18nContext';
import type { PortalView } from '@/src/types/academy';

interface SeoHeadSyncProps {
  view: PortalView;
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function SeoHeadSync({ view }: SeoHeadSyncProps) {
  const { lang } = useI18n();

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const coverImageUrl = `${window.location.origin}/og-cover.png`;

    const viewTitles: Record<PortalView, { ar: string; en: string }> = {
      public: {
        ar: 'ضَاد — العربية بكل سهولة | Dhad',
        en: 'Dhad — Arabic Made Effortless | ضَاد',
      },
      guide: {
        ar: 'الدليل التعريفي المصور للمنصة — ضَاد | Dhad Platform Guide',
        en: 'Illustrated Platform Guide — Dhad | ضَاد',
      },
      placement: {
        ar: 'اختبار تحديد المستوى — ضَاد | Dhad',
        en: 'Arabic Placement Test — Dhad | ضَاد',
      },
      onboarding: {
        ar: 'إعداد خطة التعلم — ضَاد | Dhad',
        en: 'Learning Setup — Dhad | ضَاد',
      },
      student: {
        ar: 'بوابة الطالب — ضَاد | Dhad',
        en: 'Student Portal — Dhad | ضَاد',
      },
      parent: {
        ar: 'بوابة ولي الأمر — ضَاد | Dhad',
        en: 'Parent Oversight Portal — Dhad | ضَاد',
      },
      teacher: {
        ar: 'بوابة المعلم — ضَاد | Dhad',
        en: 'Educator Portal — Dhad | ضَاد',
      },
      admin: {
        ar: 'لوحة التحكم الإدارية — ضَاد | Dhad',
        en: 'Admin Console — Dhad | ضَاد',
      },
      finance: {
        ar: 'الإدارة المالية — ضَاد | Dhad',
        en: 'Finance Portal — Dhad | ضَاد',
      },
    };

    const title = viewTitles[view]?.[lang] || viewTitles.public[lang];
    const description =
      lang === 'ar'
        ? 'أتقن العربية الفصحى مع منصة ضَاد للأطفال والبالغين: مناهج متدرجة وفق CEFR، نطق صوتي وتدريب كتابة تفاعلي، وحصص مباشرة.'
        : 'Master Modern Standard Arabic with Dhad (ضَاد). Structured CEFR courses, live classes, interactive speech & tracing for kids and adults.';

    document.title = title;
    upsertCanonical(canonicalUrl);

    upsertMeta('meta[name="description"]', { name: 'description' }, description);
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, title);
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, description);
    upsertMeta('meta[property="og:image"]', { property: 'og:image' }, coverImageUrl);
    upsertMeta(
      'meta[property="og:locale"]',
      { property: 'og:locale' },
      lang === 'ar' ? 'ar_AR' : 'en_US'
    );
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, title);
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description);
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, coverImageUrl);
  }, [lang, view]);

  return null;
}
