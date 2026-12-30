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
        ar: 'Arabic Best Class Academy — تعلّم، تحدّث، أنجز!',
        en: 'Arabic Best Class Academy — Learn, Speak, Achieve!',
      },
      placement: {
        ar: 'اختبار تحديد المستوى — Arabic Best Class',
        en: 'Arabic Placement Test — Arabic Best Class',
      },
      onboarding: {
        ar: 'إعداد خطة التعلم — Arabic Best Class',
        en: 'Learning Setup — Arabic Best Class',
      },
      student: {
        ar: 'بوابة الطالب — Arabic Best Class',
        en: 'Student Portal — Arabic Best Class',
      },
      parent: {
        ar: 'بوابة ولي الأمر — Arabic Best Class',
        en: 'Parent Oversight Portal — Arabic Best Class',
      },
      teacher: {
        ar: 'بوابة المعلم — Arabic Best Class',
        en: 'Educator Portal — Arabic Best Class',
      },
      admin: {
        ar: 'لوحة التحكم الإدارية — Arabic Best Class',
        en: 'Admin Console — Arabic Best Class',
      },
      finance: {
        ar: 'الإدارة المالية — Arabic Best Class',
        en: 'Finance Portal — Arabic Best Class',
      },
    };

    const title = viewTitles[view]?.[lang] || viewTitles.public[lang];
    const description =
      lang === 'ar'
        ? 'دروس عربية لجميع الأعمار مع أكاديمية Arabic Best Class: حصص فردية مباشرة مع معلمين ناطقين بالعربية، خط عربي، ثقافة، وتلاوة قرآن.'
        : 'Arabic Classes for All Ages. Learning Arabic was never this easy and fun! Live 1:1 lessons with native teachers at Arabic Best Class Academy.';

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
