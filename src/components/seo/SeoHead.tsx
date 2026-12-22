import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildLocalePath, stripLocalePrefix, useLanguage } from '../../context/LanguageContext';

interface SeoHeadProps {
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'product' | 'article' | 'profile';
  noindex?: boolean;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

const DEFAULT_OG_IMAGE = '/src/assets/images/hero_tunisian_artisan_1796151327549.jpg';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function removeHreflangLinks() {
  document.head
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((node) => node.remove());
}

export function SeoHead({
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  noindex = false,
  structuredData,
}: SeoHeadProps) {
  const location = useLocation();
  const { lang } = useLanguage();

  useEffect(() => {
    const origin = window.location.origin;
    const baseRoute = stripLocalePrefix(location.pathname);
    const canonicalPath = noindex ? location.pathname : buildLocalePath(baseRoute, lang);
    const canonicalUrl = `${origin}${canonicalPath}`;
    const absoluteImage = image.startsWith('http') ? image : `${origin}${image.startsWith('/') ? image : `/${image}`}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    upsertLink('canonical', canonicalUrl);

    if (noindex) {
      removeHreflangLinks();
    } else {
      const frUrl = `${origin}${buildLocalePath(baseRoute, 'fr')}`;
      const arUrl = `${origin}${buildLocalePath(baseRoute, 'ar')}`;
      const enUrl = `${origin}${buildLocalePath(baseRoute, 'en')}`;
      upsertLink('alternate', frUrl, 'fr');
      upsertLink('alternate', arUrl, 'ar');
      upsertLink('alternate', enUrl, 'en');
      upsertLink('alternate', frUrl, 'x-default');
    }

    const ogLocale = lang === 'ar' ? 'ar_TN' : lang === 'en' ? 'en_US' : 'fr_TN';
    upsertMeta('property', 'og:site_name', 'Artisan.tn');
    upsertMeta('property', 'og:type', type === 'product' ? 'product' : type === 'article' ? 'article' : 'website');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', absoluteImage);
    upsertMeta('property', 'og:locale', ogLocale);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', absoluteImage);

    document.head.querySelectorAll('script[data-seo-ld="true"]').forEach((node) => node.remove());
    if (structuredData) {
      const schemas = Array.isArray(structuredData) ? structuredData : [structuredData];
      for (const schema of schemas) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-seo-ld', 'true');
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      }
    }
  }, [title, description, image, type, noindex, structuredData, location.pathname, lang]);

  return null;
}

export function buildBreadcrumbSchema(items: { name: string; path?: string }[]) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://artisan.tn';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      ...(item.path ? { item: `${origin}${item.path}` } : {}),
    })),
  };
}
