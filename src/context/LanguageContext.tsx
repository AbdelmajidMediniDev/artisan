import React, { createContext, useContext, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export type AppLang = 'fr' | 'ar' | 'en';

const PRIVATE_PREFIXES = ['/login', '/register', '/cart', '/checkout', '/account', '/seller', '/admin'];

export function detectLangFromPath(pathname: string): AppLang {
  if (pathname === '/ar' || pathname.startsWith('/ar/')) return 'ar';
  if (pathname === '/en' || pathname.startsWith('/en/')) return 'en';
  return 'fr';
}

export function stripLocalePrefix(pathname: string): string {
  if (pathname === '/ar' || pathname === '/en') return '/';
  if (pathname.startsWith('/ar/')) return pathname.slice(3) || '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3) || '/';
  return pathname || '/';
}

export function buildLocalePath(path: string, lang: AppLang): string {
  const [cleanPathAndQuery, hash] = path.split('#');
  const [rawPathname, query] = cleanPathAndQuery.split('?');
  const normalizedPath = rawPathname.startsWith('/') ? rawPathname : `/${rawPathname}`;

  const isPrivate = PRIVATE_PREFIXES.some(
    (prefix) => normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`)
  );
  if (isPrivate) {
    return path;
  }

  const basePath = stripLocalePrefix(normalizedPath);
  const localized =
    lang === 'fr' ? basePath : basePath === '/' ? `/${lang}` : `/${lang}${basePath}`;
  const withQuery = query ? `${localized}?${query}` : localized;
  return hash ? `${withQuery}#${hash}` : withQuery;
}

export interface Translations {
  announcement: {
    delivery: string;
    securePay: string;
    support: string;
  };
  nav: {
    home: string;
    categories: string;
    allShop: string;
    artisans: string;
    promos: string;
    blog: string;
    about: string;
    contact: string;
    faq: string;
    searchPlaceholder: string;
    searchLabel: string;
    account: string;
    favorites: string;
    cart: string;
    mySpace: string;
    myOrders: string;
    logout: string;
    shopBtn: string;
  };
  hero: {
    cta: string;
    handmade: string;
    tunisianCraft: string;
    supportArtisans: string;
    slides: {
      title: string;
      subtitle: string;
      alt: string;
    }[];
  };
  home: {
    categoriesTitle: string;
    viewAllCategories: string;
    popularTitle: string;
    viewMoreProducts: string;
    trust: { title: string; sub: string }[];
    newsletterTitle: string;
    newsletterSub: string;
    newsletterPlaceholder: string;
    newsletterSuccess: string;
    sellerEyebrow: string;
    sellerTitle: string;
    sellerSub: string;
    sellerCta: string;
  };
  product: {
    addToCart: string;
    outOfStock: string;
    reviews: string;
    inStock: string;
    available: string;
    similar: string;
    descriptionTab: string;
    shippingTab: string;
    origin: string;
    dimensions: string;
    materials: string;
    byArtisan: string;
    viewShop: string;
    handmadeCheck: string;
    naturalCheck: string;
    authenticCheck: string;
    shippingTitle: string;
    shippingDesc: string;
  };
  shop: {
    title: string;
    promosTitle: string;
    favoritesTitle: string;
    subtitle: string;
    filters: string;
    reset: string;
    category: string;
    price: string;
    allPrices: string;
    rating: string;
    sortBy: string;
    sortNewest: string;
    sortPopular: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortRating: string;
    emptyTitle: string;
    emptyDesc: string;
    creationsCount: string;
    showFilters: string;
    hideFilters: string;
  };
  artisans: {
    title: string;
    subtitle: string;
    visitWorkshop: string;
    verified: string;
    creationsTitle: string;
    allShopLink: string;
    emptyCreations: string;
  };
  blog: {
    title: string;
    subtitle: string;
    readArticle: string;
    backToBlog: string;
    relatedProducts: string;
    publishedOn: string;
    by: string;
  };
  footer: {
    tagline: string;
    usefulLinks: string;
    categories: string;
    followUs: string;
    prideQuote: string;
    rights: string;
    terms: string;
    privacy: string;
    legal: string;
  };
  notFound: {
    badge: string;
    title: string;
    desc: string;
    backHome: string;
    browseShop: string;
  };
}

const DICTIONARY: Record<AppLang, Translations> = {
  fr: {
    announcement: {
      delivery: 'Livraison partout en Tunisie',
      securePay: 'Paiement sécurisé',
      support: 'Service client 24/7',
    },
    nav: {
      home: 'Accueil',
      categories: 'Catégories',
      allShop: 'Toute la boutique',
      artisans: 'Nos Artisans',
      promos: 'Promotions',
      blog: 'Journal',
      about: 'À propos',
      contact: 'Contact',
      faq: 'FAQ',
      searchPlaceholder: 'Rechercher un produit...',
      searchLabel: 'Rechercher',
      account: 'Compte',
      favorites: 'Favoris',
      cart: 'Panier',
      mySpace: 'Mon espace',
      myOrders: 'Mes commandes',
      logout: 'Déconnexion',
      shopBtn: 'Boutique',
    },
    hero: {
      cta: 'Explorer la boutique',
      handmade: '100% fait main',
      tunisianCraft: 'Artisanat tunisien',
      supportArtisans: 'Soutien aux artisans',
      slides: [
        {
          title: "L'art de nos artisans, chez vous.",
          subtitle:
            'Découvrez des créations uniques fabriquées à la main par des artisans passionnés.',
          alt: 'Créations artisanales tunisiennes dans une cour traditionnelle',
        },
        {
          title: 'Savoir-faire de Nabeul & du Cap Bon.',
          subtitle:
            'Des pièces de poterie et céramique peintes à la main selon des motifs ancestraux.',
          alt: 'Maître potière de Nabeul peignant une assiette en céramique à la main',
        },
        {
          title: 'Tissages berbères & héritage textile.',
          subtitle:
            'Tapis Mergoum, kilims et créations en pure laine tissés dans les ateliers de Kairouan.',
          alt: 'Tapis berbère tunisien tissé à la main en pure laine',
        },
      ],
    },
    home: {
      categoriesTitle: 'Nos Catégories',
      viewAllCategories: 'Voir toutes les catégories',
      popularTitle: 'Produits Populaires',
      viewMoreProducts: 'Voir plus de produits',
      trust: [
        { title: 'Livraison rapide', sub: '(2-5 jours)' },
        { title: 'Paiement sécurisé', sub: '(SSL)' },
        { title: 'Assistance client', sub: '24/7' },
        { title: 'Retours faciles', sub: '(sous 14 jours)' },
        { title: 'Emballage soigné', sub: '(idéal cadeau)' },
      ],
      newsletterTitle: 'Inscrivez-vous à notre newsletter',
      newsletterSub: 'Recevez nos nouveautés et offres exclusives',
      newsletterPlaceholder: 'Votre adresse e-mail',
      newsletterSuccess: 'Merci ! Vous êtes inscrit(e) à notre newsletter.',
      sellerEyebrow: 'Vous êtes artisan ?',
      sellerTitle: 'Rejoignez notre marketplace',
      sellerSub: 'et vendez vos créations partout en Tunisie.',
      sellerCta: 'Devenir vendeur',
    },
    product: {
      addToCart: 'Ajouter au panier',
      outOfStock: 'Épuisé',
      reviews: 'avis',
      inStock: 'En stock',
      available: 'disponibles',
      similar: 'Créations similaires',
      descriptionTab: 'Description',
      shippingTab: 'Livraison',
      origin: 'Origine',
      dimensions: 'Dimensions',
      materials: 'Matériaux',
      byArtisan: 'Par',
      viewShop: 'Voir la boutique',
      handmadeCheck: '100% fait main',
      naturalCheck: 'Matériaux naturels',
      authenticCheck: 'Fabrication tunisienne authentique',
      shippingTitle: 'Livraison partout en Tunisie (2 à 5 jours ouvrables)',
      shippingDesc:
        "Frais de livraison fixes à 8 DT à domicile, ou retrait gratuit directement chez l'artisan. Emballage renforcé spécial céramique et pièces fragiles.",
    },
    shop: {
      title: 'Boutique Artisanat',
      promosTitle: 'Promotions Artisanat',
      favoritesTitle: 'Mes Favoris',
      subtitle: 'Des pièces uniques façonnées avec passion',
      filters: 'Filtres',
      reset: 'Réinitialiser',
      category: 'Catégorie',
      price: 'Prix',
      allPrices: 'Tous les prix',
      rating: 'Note',
      sortBy: 'Trier par :',
      sortNewest: 'Plus récents',
      sortPopular: 'Populaires',
      sortPriceAsc: 'Prix croissant',
      sortPriceDesc: 'Prix décroissant',
      sortRating: 'Mieux notés',
      emptyTitle: 'Aucune création ne correspond à vos critères.',
      emptyDesc: 'Essayez d’élargir vos filtres ou explorez toutes nos catégories tunisiennes.',
      creationsCount: 'créations',
      showFilters: 'Afficher les filtres',
      hideFilters: 'Masquer les filtres',
    },
    artisans: {
      title: 'Nos Artisans Tunisiens',
      subtitle:
        'De Nabeul à Kairouan, de Djerba à la Médina de Tunis, rencontrez les maîtres artisans derrière chaque pièce.',
      visitWorkshop: "Visiter l'atelier",
      verified: 'Artisan vérifié',
      creationsTitle: "Créations de l'atelier",
      allShopLink: 'Toute la boutique',
      emptyCreations: 'Cet atelier prépare ses prochaines créations.',
    },
    blog: {
      title: 'Journal du Patrimoine Tunisien',
      subtitle:
        'Récits d’ateliers, techniques ancestrales et portraits de nos artisans de Nabeul, Kairouan, Djerba et Gabès.',
      readArticle: "Lire l'article",
      backToBlog: 'Retour au journal',
      relatedProducts: 'Découvrir les créations associées',
      publishedOn: 'Publié le',
      by: 'Par',
    },
    footer: {
      tagline:
        'La marketplace de référence dédiée au savoir-faire authentique des artisans tunisiens.',
      usefulLinks: 'Liens utiles',
      categories: 'Catégories',
      followUs: 'Suivez-nous',
      prideQuote: 'Fière de notre artisanat',
      rights: 'Tous droits réservés.',
      terms: 'Conditions générales',
      privacy: 'Politique de confidentialité',
      legal: 'Mentions légales',
    },
    notFound: {
      badge: 'Erreur 404',
      title: 'Page introuvable',
      desc: "La page ou création artisanale que vous recherchez n'est plus disponible ou a été déplacée.",
      backHome: "Retour à l'accueil",
      browseShop: 'Explorer la boutique',
    },
  },
  ar: {
    announcement: {
      delivery: 'توصيل إلى كافة ولايات تونس',
      securePay: 'دفع إلكتروني آمن',
      support: 'خدمة الحرفاء 24/7',
    },
    nav: {
      home: 'الرئيسية',
      categories: 'الأصناف',
      allShop: 'كل المنتجات',
      artisans: 'الحرفيون',
      promos: 'التخفيضات',
      blog: 'المدونة',
      about: 'من نحن',
      contact: 'اتصل بنا',
      faq: 'الأسئلة الشائعة',
      searchPlaceholder: 'ابحث عن منتج تقليدي...',
      searchLabel: 'بحث',
      account: 'حسابي',
      favorites: 'المفضلة',
      cart: 'السلة',
      mySpace: 'فضائي الشخصي',
      myOrders: 'طلباتي',
      logout: 'تسجيل الخروج',
      shopBtn: 'المتجر',
    },
    hero: {
      cta: 'استكشف المتجر',
      handmade: 'صناعة يدوية 100%',
      tunisianCraft: 'تراث تونسي أصيل',
      supportArtisans: 'دعم مباشر للحرفيين',
      slides: [
        {
          title: 'فن حرفيينا التونسيين، في منزلكم.',
          subtitle: 'اكتشفوا قطعاً فنية فريدة مصنوعة يدوياً بشغف وإتقان في أرقى الورش التونسية.',
          alt: 'إبداعات حرفية تونسية تقليدية',
        },
        {
          title: 'فخار وخزف نابل والوطن القبلي.',
          subtitle: 'قطع خزفية مرسومة يدوياً بألوان وزخارف تونسية عريقة متوارثة عبر الأجيال.',
          alt: 'حرفية من نابل ترسم على صحن خزفي يدوياً',
        },
        {
          title: 'الزربية البربرية والنسج القيرواني.',
          subtitle: 'مرقوم وزرابي من الصوف الخالص منسوجة يدوياً في ورشات القيروان.',
          alt: 'زربية تونسية تقليدية منسوجة يدوياً من الصوف الخالص',
        },
      ],
    },
    home: {
      categoriesTitle: 'أصناف الصناعات التقليدية',
      viewAllCategories: 'عرض كل الأصناف',
      popularTitle: 'المنتجات الأكثر رواجاً',
      viewMoreProducts: 'اكتشف المزيد من المنتجات',
      trust: [
        { title: 'توصيل سريع', sub: '(2-5 أيام)' },
        { title: 'دفع آمن', sub: '(SSL)' },
        { title: 'مرافقة الحرفاء', sub: '24/7' },
        { title: 'إرجاع سهل', sub: '(خلال 14 يوماً)' },
        { title: 'تغليف أنيق', sub: '(مثالي للهدايا)' },
      ],
      newsletterTitle: 'اشترك في نشرتنا البريدية',
      newsletterSub: 'توصّل بأحدث الإبداعات والعروض الحصرية',
      newsletterPlaceholder: 'بريدك الإلكتروني',
      newsletterSuccess: 'شكراً لك! تم تسجيلك في نشرتنا بنجاح.',
      sellerEyebrow: 'هل أنت حرفي أو صانع تقليدي؟',
      sellerTitle: 'انضم إلى منصتنا',
      sellerSub: 'وبِع إبداعاتك اليدوية في كافة أنحاء تونس.',
      sellerCta: 'سجّل كبائع',
    },
    product: {
      addToCart: 'أضف إلى السلة',
      outOfStock: 'نفدت الكمية',
      reviews: 'تقييم',
      inStock: 'متوفر',
      available: 'قطعة متوفرة',
      similar: 'إبداعات مشابهة',
      descriptionTab: 'الوصف',
      shippingTab: 'التوصيل',
      origin: 'المنشأ',
      dimensions: 'الأبعاد',
      materials: 'المواد الأولية',
      byArtisan: 'من ورشة',
      viewShop: 'زيارة الورشة',
      handmadeCheck: 'صناعة يدوية 100%',
      naturalCheck: 'مواد طبيعية أصيلة',
      authenticCheck: 'صنع تونسي تقليدي موثق',
      shippingTitle: 'توصيل لكامل تراب الجمهورية (2 إلى 5 أيام عمل)',
      shippingDesc:
        'معلوم التوصيل القار 8 دنانير إلى المنزل، أو الاستلام المجاني مباشرة من ورشة الحرفي مع تغليف محكم للقطع الهشة.',
    },
    shop: {
      title: 'متجر الصناعات التقليدية',
      promosTitle: 'عروض وتخفيضات الحرفيين',
      favoritesTitle: 'قائمة المفضلة',
      subtitle: 'قطع فريدة مصنوعة يدوياً بشغف وتفانٍ',
      filters: 'التصفية',
      reset: 'إعادة ضبط',
      category: 'الصنف',
      price: 'السعر',
      allPrices: 'كل الأسعار',
      rating: 'التقييم',
      sortBy: 'ترتيب حسب:',
      sortNewest: 'الأحدث',
      sortPopular: 'الأكثر شعبية',
      sortPriceAsc: 'السعر: من الأقل إلى الأعلى',
      sortPriceDesc: 'السعر: من الأعلى إلى الأقل',
      sortRating: 'الأعلى تقييماً',
      emptyTitle: 'لا توجد منتجات مطابقة لاختياراتك.',
      emptyDesc: 'جرّب توسيع معايير البحث أو استعرض جميع أصناف الصناعات التقليدية.',
      creationsCount: 'إبداعات',
      showFilters: 'إظهار الفلاتر',
      hideFilters: 'إخفاء الفلاتر',
    },
    artisans: {
      title: 'حرفيونا التونسيون',
      subtitle: 'من نابل إلى القيروان ومن جربة إلى المدينة العتيقة بتونس، تعرّف على أمهر الحرفيين.',
      visitWorkshop: 'زيارة الورشة',
      verified: 'حرفي موثق',
      creationsTitle: 'إبداعات الورشة',
      allShopLink: 'كل المتجر',
      emptyCreations: 'تستعد هذه الورشة لإطلاق مجموعتها الجديدة قريباً.',
    },
    blog: {
      title: 'مدونة التراث والحرف التونسية',
      subtitle: 'قصص الورشات، التقنيات التقليدية العريقة، وحكايات الحرفيين من نابل والقيروان وجربة وقابس.',
      readArticle: 'اقرأ المقال',
      backToBlog: 'العودة إلى المدونة',
      relatedProducts: 'اكتشف المنتجات المرتبطة',
      publishedOn: 'نُشر في',
      by: 'بقلم',
    },
    footer: {
      tagline: 'المنصة المرجعية للصناعات التقليدية التونسية الأصيلة ودعم الحرفيين.',
      usefulLinks: 'روابط مفيدة',
      categories: 'الأصناف',
      followUs: 'تابعونا',
      prideQuote: 'فخورون بحرفيينا وتراثنا',
      rights: 'جميع الحقوق محفوظة.',
      terms: 'الشروط العامة',
      privacy: 'سياسة الخصوصية',
      legal: 'الإشعارات القانونية',
    },
    notFound: {
      badge: 'خطأ 404',
      title: 'الصفحة غير موجودة',
      desc: 'عذراً، الصفحة أو القطعة الحرفية التي تبحث عنها غير متوفرة حالياً أو تم نقلها.',
      backHome: 'العودة إلى الرئيسية',
      browseShop: 'استكشف المتجر',
    },
  },
  en: {
    announcement: {
      delivery: 'Nationwide delivery across Tunisia',
      securePay: 'Secure online payment',
      support: '24/7 Customer support',
    },
    nav: {
      home: 'Home',
      categories: 'Categories',
      allShop: 'All crafts',
      artisans: 'Our Artisans',
      promos: 'Deals',
      blog: 'Journal',
      about: 'About',
      contact: 'Contact',
      faq: 'FAQ',
      searchPlaceholder: 'Search handmade crafts...',
      searchLabel: 'Search',
      account: 'Account',
      favorites: 'Wishlist',
      cart: 'Cart',
      mySpace: 'My Dashboard',
      myOrders: 'My Orders',
      logout: 'Sign out',
      shopBtn: 'Shop',
    },
    hero: {
      cta: 'Explore the shop',
      handmade: '100% handmade',
      tunisianCraft: 'Tunisian heritage',
      supportArtisans: 'Support local makers',
      slides: [
        {
          title: 'The art of Tunisian makers, in your home.',
          subtitle:
            'Discover authentic one-of-a-kind creations handcrafted by passionate Tunisian artisans.',
          alt: 'Handmade Tunisian crafts in a sunlit traditional courtyard',
        },
        {
          title: 'Nabeul & Cap Bon ceramic mastery.',
          subtitle:
            'Hand-painted pottery and glazed ceramics crafted with ancestral Mediterranean motifs.',
          alt: 'Master potter in Nabeul hand-painting a ceramic plate',
        },
        {
          title: 'Berber weaving & wool heritage.',
          subtitle:
            'Pure wool Mergoum rugs and kilims woven on traditional looms in Kairouan workshops.',
          alt: 'Handwoven Tunisian Berber wool rug',
        },
      ],
    },
    home: {
      categoriesTitle: 'Craft Categories',
      viewAllCategories: 'View all categories',
      popularTitle: 'Popular Creations',
      viewMoreProducts: 'View more products',
      trust: [
        { title: 'Fast delivery', sub: '(2–5 business days)' },
        { title: 'Secure payment', sub: '(SSL)' },
        { title: 'Customer care', sub: '24/7' },
        { title: 'Easy returns', sub: '(within 14 days)' },
        { title: 'Gift packaging', sub: '(protective wrap)' },
      ],
      newsletterTitle: 'Join our craft newsletter',
      newsletterSub: 'Receive new workshop drops and exclusive seasonal offers',
      newsletterPlaceholder: 'Your email address',
      newsletterSuccess: 'Thank you! You are subscribed to our newsletter.',
      sellerEyebrow: 'Are you an artisan?',
      sellerTitle: 'Join our marketplace',
      sellerSub: 'and sell your handmade creations across Tunisia.',
      sellerCta: 'Become a seller',
    },
    product: {
      addToCart: 'Add to cart',
      outOfStock: 'Sold out',
      reviews: 'reviews',
      inStock: 'In stock',
      available: 'available',
      similar: 'Similar creations',
      descriptionTab: 'Description',
      shippingTab: 'Shipping',
      origin: 'Origin',
      dimensions: 'Dimensions',
      materials: 'Materials',
      byArtisan: 'By',
      viewShop: 'Visit workshop',
      handmadeCheck: '100% handmade',
      naturalCheck: 'Natural materials',
      authenticCheck: 'Authentic Tunisian craftsmanship',
      shippingTitle: 'Delivery across Tunisia (2 to 5 business days)',
      shippingDesc:
        'Flat 8 DT home delivery fee, or free direct workshop pickup. Reinforced protective packaging for fragile ceramics.',
    },
    shop: {
      title: 'Tunisian Craft Shop',
      promosTitle: 'Artisan Deals',
      favoritesTitle: 'My Wishlist',
      subtitle: 'Unique handcrafted pieces shaped with passion',
      filters: 'Filters',
      reset: 'Reset',
      category: 'Category',
      price: 'Price',
      allPrices: 'All prices',
      rating: 'Rating',
      sortBy: 'Sort by:',
      sortNewest: 'Newest',
      sortPopular: 'Most popular',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortRating: 'Top rated',
      emptyTitle: 'No crafts match your current filters.',
      emptyDesc: 'Try broadening your filters or explore all Tunisian categories.',
      creationsCount: 'creations',
      showFilters: 'Show filters',
      hideFilters: 'Hide filters',
    },
    artisans: {
      title: 'Our Tunisian Artisans',
      subtitle:
        'From Nabeul to Kairouan, Djerba to the Medina of Tunis, meet the master makers behind each piece.',
      visitWorkshop: 'Visit workshop',
      verified: 'Verified artisan',
      creationsTitle: 'Workshop creations',
      allShopLink: 'Full catalog',
      emptyCreations: 'This workshop is preparing its next collection.',
    },
    blog: {
      title: 'Tunisian Heritage Journal',
      subtitle:
        'Stories from the loom and kiln: ancestral techniques and artisan portraits from Nabeul, Kairouan, Djerba, and Gabès.',
      readArticle: 'Read article',
      backToBlog: 'Back to journal',
      relatedProducts: 'Explore related creations',
      publishedOn: 'Published on',
      by: 'By',
    },
    footer: {
      tagline:
        'The curated marketplace dedicated to authentic Tunisian craftsmanship and local makers.',
      usefulLinks: 'Useful links',
      categories: 'Categories',
      followUs: 'Follow us',
      prideQuote: 'Proud of our heritage',
      rights: 'All rights reserved.',
      terms: 'Terms of service',
      privacy: 'Privacy policy',
      legal: 'Legal notice',
    },
    notFound: {
      badge: '404 Error',
      title: 'Page not found',
      desc: 'The page or handmade piece you are looking for is no longer available or has moved.',
      backHome: 'Back to home',
      browseShop: 'Explore catalog',
    },
  },
};

interface LanguageContextValue {
  lang: AppLang;
  isRtl: boolean;
  t: Translations;
  localePath: (path: string) => string;
  switchLanguage: (nextLang: AppLang) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const lang = detectLangFromPath(location.pathname);
  const isRtl = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [lang, isRtl]);

  const localePath = (path: string) => buildLocalePath(path, lang);

  const switchLanguage = (nextLang: AppLang) => {
    const base = stripLocalePrefix(location.pathname);
    const target = buildLocalePath(`${base}${location.search}${location.hash}`, nextLang);
    navigate(target);
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isRtl,
        t: DICTIONARY[lang],
        localePath,
        switchLanguage,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
