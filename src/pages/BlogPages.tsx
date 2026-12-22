import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, User } from 'lucide-react';
import { BLOG_POSTS, getBlogPostBySlug } from '../data/blogPosts';
import { useLanguage } from '../context/LanguageContext';
import { apiRequest } from '../lib/api';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { Button } from '../components/ui/Button';
import { SeoHead, buildBreadcrumbSchema } from '../components/seo/SeoHead';

export function BlogListPage() {
  const { lang, t, localePath, isRtl } = useLanguage();
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://artisan.tn';

  const breadcrumbItems = [
    { label: t.nav.home, to: '/' },
    { label: t.nav.blog },
  ];

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: t.blog.title,
    description: t.blog.subtitle,
    url: `${origin}${localePath('/blog')}`,
    inLanguage: lang,
    blogPost: BLOG_POSTS.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.locales[lang].title,
      datePublished: post.publishedAt,
      author: { '@type': 'Person', name: post.author },
      url: `${origin}${localePath(`/blog/${post.slug}`)}`,
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title={`${t.blog.title} — Artisan.tn`}
        description={t.blog.subtitle}
        structuredData={[
          blogSchema,
          buildBreadcrumbSchema([
            { name: t.nav.home, path: localePath('/') },
            { name: t.nav.blog, path: localePath('/blog') },
          ]),
        ]}
      />

      <Breadcrumb items={breadcrumbItems} />

      <div className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9A3F23] uppercase tracking-wider">
          <BookOpen className="w-4 h-4" />
          Artisan.tn
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2B1810]">
          {t.blog.title}
        </h1>
        <p className="text-sm sm:text-base text-[#6E564B] leading-relaxed">
          {t.blog.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {BLOG_POSTS.map((post) => {
          const copy = post.locales[lang];
          return (
            <article
              key={post.slug}
              className="group bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <Link
                to={localePath(`/blog/${post.slug}`)}
                className="block aspect-[16/9] overflow-hidden bg-[#F4EBDD]"
              >
                <img
                  src={post.image}
                  alt={post.imageAlt[lang]}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </Link>
              <div className="p-6 flex-1 flex flex-col space-y-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#6E564B]">
                  <span className="font-semibold text-[#9A3F23]">{copy.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={post.publishedAt} className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    {post.publishedAt}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {copy.readTime}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-[#2B1810] group-hover:text-[#9A3F23] transition-colors">
                  <Link to={localePath(`/blog/${post.slug}`)}>{copy.title}</Link>
                </h2>

                <p className="text-sm text-[#4E382E] leading-relaxed flex-1">
                  {copy.excerpt}
                </p>

                <div className="pt-2 flex items-center justify-between text-xs font-semibold text-[#9A3F23]">
                  <span className="text-[#6E564B] font-normal inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {post.author}
                  </span>
                  <Link
                    to={localePath(`/blog/${post.slug}`)}
                    className="inline-flex items-center gap-1 hover:text-[#5E1D16]"
                  >
                    {t.blog.readArticle}
                    <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, localePath, isRtl } = useLanguage();
  const post = getBlogPostBySlug(slug);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!post) return;
    apiRequest<Product[]>(`/api/products?category=${encodeURIComponent(post.relatedCategorySlug)}`)
      .then((list) => setRelatedProducts(list.slice(0, 4)))
      .catch(() => setRelatedProducts([]));
  }, [post]);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <SeoHead
          title={`${t.notFound.title} — Artisan.tn`}
          description={t.notFound.desc}
          noindex
        />
        <h1 className="font-display text-2xl font-bold text-[#2B1810]">{t.notFound.title}</h1>
        <Link to={localePath('/blog')}>
          <Button>{t.blog.backToBlog}</Button>
        </Link>
      </div>
    );
  }

  const copy = post.locales[lang];
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://artisan.tn';
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: copy.title,
    description: copy.excerpt,
    image: `${origin}${post.image}`,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    inLanguage: lang,
    author: {
      '@type': 'Person',
      name: post.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Artisan.tn',
    },
    mainEntityOfPage: `${origin}${localePath(`/blog/${post.slug}`)}`,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <SeoHead
        title={`${copy.title} — Artisan.tn`}
        description={copy.excerpt}
        image={post.image}
        type="article"
        structuredData={[
          articleSchema,
          buildBreadcrumbSchema([
            { name: t.nav.home, path: localePath('/') },
            { name: t.nav.blog, path: localePath('/blog') },
            { name: copy.title, path: localePath(`/blog/${post.slug}`) },
          ]),
        ]}
      />

      <Breadcrumb
        items={[
          { label: t.nav.home, to: '/' },
          { label: t.nav.blog, to: '/blog' },
          { label: copy.title },
        ]}
      />

      <article className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-3xl overflow-hidden shadow-xs">
        <div className="aspect-[16/8] bg-[#F4EBDD]">
          <img
            src={post.image}
            alt={post.imageAlt[lang]}
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#6E564B]">
            <Link
              to={localePath(`/products?category=${post.relatedCategorySlug}`)}
              className="font-semibold text-[#9A3F23] hover:underline"
            >
              {copy.categoryLabel}
            </Link>
            <span aria-hidden="true">·</span>
            <time dateTime={post.publishedAt} className="inline-flex items-center gap-1 tabular-nums">
              <Calendar className="w-3.5 h-3.5" />
              {t.blog.publishedOn} {post.publishedAt}
            </time>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              {t.blog.by} {post.author}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {copy.readTime}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#2B1810] leading-tight">
            {copy.title}
          </h1>

          <p className="text-base text-[#4E382E] leading-relaxed font-medium border-s-4 border-[#9A3F23] ps-4">
            {copy.excerpt}
          </p>

          <div className="space-y-6 pt-2">
            {copy.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2B1810]">
                  {section.heading}
                </h2>
                <p className="text-sm sm:text-base text-[#4E382E] leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="pt-4 border-t border-[#EFE4D6] flex flex-wrap items-center justify-between gap-4">
            <Link
              to={localePath('/blog')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A3F23] hover:text-[#5E1D16]"
            >
              <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              {t.blog.backToBlog}
            </Link>
            <Link to={localePath(`/products?category=${post.relatedCategorySlug}`)}>
              <Button size="sm" pill>
                {t.blog.relatedProducts}
              </Button>
            </Link>
          </div>
        </div>
      </article>

      {relatedProducts.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#2B1810]">
            {t.blog.relatedProducts}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
