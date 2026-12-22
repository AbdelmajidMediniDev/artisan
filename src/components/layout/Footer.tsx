import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { BrandName, Logo } from '../ui/Logo';
import { MedinaSkylineSvg } from '../ui/MedinaSkylineSvg';

export function Footer() {
  const { lang, t, localePath } = useLanguage();
  const catNames = {
    poterie: lang === 'ar' ? 'الفخار' : lang === 'en' ? 'Pottery' : 'Poterie',
    bijoux: lang === 'ar' ? 'المجوهرات' : lang === 'en' ? 'Jewelry' : 'Bijoux',
    tapis: lang === 'ar' ? 'الزرابي' : lang === 'en' ? 'Rugs' : 'Tapis',
    decoration: lang === 'ar' ? 'الديكور' : lang === 'en' ? 'Home Decor' : 'Décoration',
  };

  return (
    <footer className="bg-[#4A1610] text-[#FAF5EE] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          {/* Brand */}
          <div className="lg:col-span-3 space-y-3">
            <Logo variant="light" size="md" />
            <p className="text-xs text-[#EBD8C5]/80 leading-relaxed max-w-xs">
              {t.footer.tagline}
            </p>
          </div>

          {/* Links */}
          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-sm font-semibold text-white">{t.footer.usefulLinks}</h3>
            <ul className="space-y-1.5 text-xs text-[#EBD8C5]/85">
              <li>
                <Link to={localePath('/')} className="hover:text-white transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to={localePath('/about')} className="hover:text-white transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to={localePath('/faq')} className="hover:text-white transition-colors">
                  {t.nav.faq}
                </Link>
              </li>
              <li>
                <Link to={localePath('/artisans')} className="hover:text-white transition-colors">
                  {t.nav.artisans}
                </Link>
              </li>
              <li>
                <Link to={localePath('/blog')} className="hover:text-white transition-colors">
                  {t.nav.blog}
                </Link>
              </li>
              <li>
                <Link to={localePath('/contact')} className="hover:text-white transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-sm font-semibold text-white">{t.footer.categories}</h3>
            <ul className="space-y-1.5 text-xs text-[#EBD8C5]/85">
              <li>
                <Link to={localePath('/products?category=poterie')} className="hover:text-white transition-colors">
                  {catNames.poterie}
                </Link>
              </li>
              <li>
                <Link to={localePath('/products?category=bijoux')} className="hover:text-white transition-colors">
                  {catNames.bijoux}
                </Link>
              </li>
              <li>
                <Link to={localePath('/products?category=tapis')} className="hover:text-white transition-colors">
                  {catNames.tapis}
                </Link>
              </li>
              <li>
                <Link to={localePath('/products?category=decoration')} className="hover:text-white transition-colors">
                  {catNames.decoration}
                </Link>
              </li>
            </ul>
          </div>

          {/* Suivez-nous */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">{t.footer.followUs}</h3>
            <div className="flex items-center gap-3.5 text-[#FAF5EE]">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Artisan.tn"
                className="hover:text-[#EBD8C5] transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Artisan.tn"
                className="hover:text-[#EBD8C5] transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube Artisan.tn"
                className="hover:text-[#EBD8C5] transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                </svg>
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok Artisan.tn"
                className="hover:text-[#EBD8C5] transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.7a8.18 8.18 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-1.01-.08z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Artisan.tn"
                className="hover:text-[#EBD8C5] transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Tunisian Medina Skyline SVG */}
          <div className="lg:col-span-3 flex flex-col items-start lg:items-center justify-end select-none">
            <MedinaSkylineSvg className="w-72 sm:w-80 lg:w-full max-w-[330px] h-auto text-[#FAF5EE]/90" />

            <div className="-mt-1 -rotate-3 flex flex-col items-center">
              <p className="font-display italic text-lg tracking-wide text-[#F3DEC7]">
                {t.footer.prideQuote}
              </p>
              <svg
                viewBox="0 0 180 12"
                className="w-36 h-2.5 text-[#EBD8C5]/80 -mt-0.5 ml-10"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 9 Q 86 2 174 4"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EBD8C5]/75">
          <p>
            © 2026 <BrandName tone="light" /> - {t.footer.rights}
          </p>
          <div className="flex items-center gap-4">
            <Link to={localePath('/about')} className="hover:text-white transition-colors">
              {t.footer.terms}
            </Link>
            <span aria-hidden="true">·</span>
            <Link to={localePath('/about')} className="hover:text-white transition-colors">
              {t.footer.privacy}
            </Link>
            <span aria-hidden="true">·</span>
            <Link to={localePath('/contact')} className="hover:text-white transition-colors">
              {t.footer.legal}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
