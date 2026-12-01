import { useEffect } from 'react';
import { useCatalog } from '../context/CatalogContext';

interface SeoHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonicalPath: string;
}

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  keywords,
  ogTitle,
  ogDescription,
  ogImage,
  canonicalPath,
}: SeoHeadProps) {
  const { catalog } = useCatalog();
  const seo = catalog?.seo;

  const finalTitle = title ?? seo?.homeTitle ?? 'поликарбонат.бел';
  const finalDesc = description ?? seo?.homeDescription ?? '';
  const finalKeywords = keywords ?? seo?.keywords ?? '';
  const finalOgTitle = ogTitle ?? seo?.ogTitle ?? finalTitle;
  const finalOgDesc = ogDescription ?? seo?.ogDescription ?? finalDesc;
  const rawOgImage = ogImage ?? seo?.ogImage ?? '/images/products/691672157322-teplitsa-iz-polikarbonata-dachnaya-.jpg';
  const finalOgImage = /^https?:\/\//i.test(rawOgImage)
    ? rawOgImage
    : `https://поликарбонат.бел${rawOgImage.startsWith('/') ? rawOgImage : `/${rawOgImage}`}`;

  useEffect(() => {
    document.title = finalTitle;
    if (finalDesc) upsertMeta('meta[name="description"]', 'name', 'description', finalDesc);
    if (finalKeywords) upsertMeta('meta[name="keywords"]', 'name', 'keywords', finalKeywords);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', finalOgTitle);
    if (finalOgDesc) upsertMeta('meta[property="og:description"]', 'property', 'og:description', finalOgDesc);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', finalOgImage);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `https://поликарбонат.бел${canonicalPath}`);
    }
  }, [finalTitle, finalDesc, finalKeywords, finalOgTitle, finalOgDesc, finalOgImage, canonicalPath]);

  return null;
}
