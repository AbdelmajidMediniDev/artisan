import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  ChevronDown,
  Heart,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { BrandName } from '../components/ui/Logo';
import { Breadcrumb } from '../components/ui/Breadcrumb';
import { SeoHead, buildBreadcrumbSchema } from '../components/seo/SeoHead';

export function AboutPage() {
  const { lang, t, localePath } = useLanguage();
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://artisan.tn';
  const meta = {
    fr: {
      title: 'À propos d’Artisan.tn — Marketplace de l’artisanat tunisien',
      desc: 'Découvrez la mission d’Artisan.tn : connecter les maîtres artisans de Nabeul, Kairouan, Djerba et Tunis directement aux passionnés du fait main.',
    },
    ar: {
      title: 'من نحن — Artisan.tn منصة الصناعات التقليدية التونسية',
      desc: 'تعرّف على رسالة Artisan.tn في ربط الحرفيين التونسيين من نابل والقيروان وجربة بعشاق الصناعة اليدوية الأصيلة.',
    },
    en: {
      title: 'About Artisan.tn — Tunisian Handmade Craft Marketplace',
      desc: 'Learn how Artisan.tn connects master craftspeople across Nabeul, Kairouan, Djerba, and Tunis directly with lovers of authentic handmade art.',
    },
  }[lang];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <SeoHead
        title={meta.title}
        description={meta.desc}
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: meta.title,
            description: meta.desc,
            url: `${origin}${localePath('/about')}`,
          },
          buildBreadcrumbSchema([
            { name: t.nav.home, path: localePath('/') },
            { name: t.nav.about, path: localePath('/about') },
          ]),
        ]}
      />
      <Breadcrumb items={[{ label: t.nav.home, to: '/' }, { label: t.nav.about }]} />
      <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-xs">
        <div className="md:col-span-5">
          <img
            src="/src/assets/images/banner_artisan_potter_1796151329976.jpg"
            alt="Atelier artisanal tunisien"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover min-h-[240px]"
          />
        </div>
        <div className="md:col-span-7 p-8 space-y-4">
          <h1 className="font-display text-3xl font-bold text-[#2B1810]">
            À propos d&apos;<BrandName />
          </h1>
          <p className="text-sm sm:text-base text-[#4E382E] leading-relaxed">
            <BrandName /> est née de la volonté de connecter directement les maîtres artisans des régions tunisiennes — Nabeul, Kairouan, Djerba, Sejnane, Tunis — aux amoureux du fait main authentique.
          </p>
          <p className="text-sm text-[#6E564B] leading-relaxed">
            Chaque pièce proposée sur notre plateforme est façonnée en petite série avec des matériaux nobles : argile locale, pure laine, feuilles de palmier et argent massif 925.
          </p>
          <div className="pt-2 flex gap-3">
            <Link to={localePath('/products')}>
              <Button pill>{t.hero.cta}</Button>
            </Link>
            <Link to={localePath('/artisans')}>
              <Button variant="secondary" pill>
                {t.nav.artisans}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: <Award className="w-6 h-6" />,
            title: 'Savoir-faire certifié',
            desc: 'Chaque atelier est vérifié pour garantir l’authenticité de la fabrication manuelle.',
          },
          {
            icon: <Heart className="w-6 h-6" />,
            title: 'Rémunération juste',
            desc: 'Les artisans fixent leurs prix et perçoivent directement le fruit de leur travail.',
          },
          {
            icon: <ShieldCheck className="w-6 h-6" />,
            title: 'Livraison soignée',
            desc: 'Emballage protégé et suivi de commande sur l’ensemble des 24 gouvernorats.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-2.5"
          >
            <div className="w-11 h-11 rounded-xl bg-[#F6E6DF] text-[#9A3F23] flex items-center justify-center">
              {item.icon}
            </div>
            <h2 className="font-display text-lg font-bold text-[#2B1810]">{item.title}</h2>
            <p className="text-sm text-[#6E564B]">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const { notify } = useCart();
  const { lang, t, localePath } = useLanguage();
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://artisan.tn';

  const contactMeta = {
    fr: {
      title: 'Contactez Artisan.tn — Support & Partenariats Artisans',
      desc: 'Contactez l’équipe Artisan.tn à Tunis pour toute question sur vos commandes, livraisons ou inscriptions d’ateliers.',
    },
    ar: {
      title: 'اتصل بنا — Artisan.tn خدمة الحرفاء والحرفيين',
      desc: 'تواصل مع فريق Artisan.tn في تونس لأي استفسار حول الطلبات أو التوصيل أو انضمام الورش الحرفية.',
    },
    en: {
      title: 'Contact Artisan.tn — Customer Care & Artisan Partnerships',
      desc: 'Reach the Artisan.tn team in Tunis for order support, delivery inquiries, or artisan workshop onboarding.',
    },
  }[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      });
      notify('Message envoyé ! Notre équipe vous répondra sous 24h.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur d’envoi', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <SeoHead
        title={contactMeta.title}
        description={contactMeta.desc}
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: contactMeta.title,
            description: contactMeta.desc,
            url: `${origin}${localePath('/contact')}`,
          },
          buildBreadcrumbSchema([
            { name: t.nav.home, path: localePath('/') },
            { name: t.nav.contact, path: localePath('/contact') },
          ]),
        ]}
      />
      <Breadcrumb items={[{ label: t.nav.home, to: '/' }, { label: t.nav.contact }]} />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold text-[#2B1810]">Contactez-nous</h1>
            <p className="text-sm text-[#6E564B]">
              Une question sur une commande, un artisan ou un partenariat ? Écrivez-nous.
            </p>
          </div>

          <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#9A3F23] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#2B1810]">
                  Siège <BrandName />
                </p>
                <p className="text-[#6E564B]">Les Berges du Lac, 1053 Tunis, Tunisie</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#9A3F23] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#2B1810]">Téléphone</p>
                <p className="text-[#6E564B]">+216 71 100 200</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#9A3F23] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#2B1810]">E-mail</p>
                <p className="text-[#6E564B]">bonjour@artisan.tn</p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="md:col-span-7 bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 sm:p-8 space-y-4 shadow-2xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nom complet"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="E-mail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Input
            label="Objet"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <Textarea
            label="Message"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <Button type="submit" disabled={sending}>
            <Send className="w-4 h-4" />
            {sending ? 'Envoi...' : 'Envoyer le message'}
          </Button>
        </form>
      </div>
    </div>
  );
}

const FAQ_ITEMS = [
  {
    id: 'fabrication',
    q: (
      <>
        Comment sont fabriqués les produits proposés sur <BrandName /> ?
      </>
    ),
    a: 'Toutes les créations sont fabriquées à la main par des artisans tunisiens certifiés (Nabeul, Kairouan, Djerba, Sejnane, Tunis) selon des savoir-faire traditionnels authentiques.',
  },
  {
    id: 'livraison',
    q: 'Quels sont les délais et tarifs de livraison en Tunisie ?',
    a: 'La livraison s’effectue partout en Tunisie en 2 à 5 jours ouvrables. Les frais de port standards sont de 8 DT, et la livraison est offerte dès 150 DT d’achat.',
  },
  {
    id: 'paiement',
    q: 'Quels moyens de paiement acceptez-vous ?',
    a: 'Vous pouvez régler par carte bancaire (Visa / Mastercard), par e-Dinar / paiement mobile (D17) ou en espèces à la livraison.',
  },
  {
    id: 'retours',
    q: 'Puis-je retourner un article s’il ne me convient pas ?',
    a: 'Oui, vous disposez d’un délai de 14 jours après réception pour demander un échange ou un remboursement, à condition que la pièce soit intacte dans son emballage d’origine.',
  },
  {
    id: 'vendeur',
    q: (
      <>
        Comment devenir artisan vendeur sur <BrandName /> ?
      </>
    ),
    a: 'Créez un compte en choisissant le profil « Artisan / Vendeur » lors de l’inscription, puis complétez les informations de votre atelier. Notre équipe valide votre boutique sous 24 à 48 heures.',
  },
];

const FAQ_PLAIN_QUESTIONS: Record<string, string> = {
  fabrication: 'Comment sont fabriqués les produits proposés sur Artisan.tn ?',
  livraison: 'Quels sont les délais et tarifs de livraison en Tunisie ?',
  paiement: 'Quels moyens de paiement acceptez-vous ?',
  retours: 'Puis-je retourner un article s’il ne me convient pas ?',
  vendeur: 'Comment devenir artisan vendeur sur Artisan.tn ?',
};

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { lang, t, localePath } = useLanguage();

  const faqMeta = {
    fr: {
      title: 'FAQ — Questions fréquentes | Artisan.tn',
      desc: 'Réponses sur la fabrication artisanale, la livraison en Tunisie, les paiements (Carte, e-Dinar, espèces) et les retours sous 14 jours.',
    },
    ar: {
      title: 'الأسئلة الشائعة — Artisan.tn',
      desc: 'إجابات حول جودة الصناعات اليدوية، التوصيل في تونس، طرق الدفع الإلكتروني والاسترجاع.',
    },
    en: {
      title: 'FAQ — Frequently Asked Questions | Artisan.tn',
      desc: 'Answers on handmade Tunisian crafts, nationwide delivery, card & e-Dinar payments, and 14-day returns.',
    },
  }[lang];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: FAQ_PLAIN_QUESTIONS[item.id] || String(item.q),
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <SeoHead
        title={faqMeta.title}
        description={faqMeta.desc}
        structuredData={[
          faqSchema,
          buildBreadcrumbSchema([
            { name: t.nav.home, path: localePath('/') },
            { name: t.nav.faq, path: localePath('/faq') },
          ]),
        ]}
      />
      <Breadcrumb items={[{ label: t.nav.home, to: '/' }, { label: t.nav.faq }]} />
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-[#F6E6DF] text-[#9A3F23] flex items-center justify-center mx-auto">
          <HelpCircle className="w-6 h-6" />
        </div>
        <h1 className="font-display text-3xl font-bold text-[#2B1810]">
          Foire aux questions (FAQ)
        </h1>
        <p className="text-sm text-[#6E564B] max-w-xl mx-auto">
          Retrouvez toutes les réponses concernant vos commandes, la livraison, les paiements et nos ateliers partenaires.
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.id}
              className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl overflow-hidden shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#FAF5EE]/60 transition-colors"
              >
                <span className="font-semibold text-sm sm:text-base text-[#2B1810]">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#9A3F23] shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-1 text-sm text-[#4E382E] leading-relaxed border-t border-[#EFE4D6]">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#2B1810]">
            Vous avez une autre question ?
          </h2>
          <p className="text-xs text-[#6E564B]">
            Notre service client est disponible 24/7 pour vous accompagner.
          </p>
        </div>
        <Link to={localePath('/contact')}>
          <Button pill>Contacter l&apos;équipe</Button>
        </Link>
      </div>
    </div>
  );
}
