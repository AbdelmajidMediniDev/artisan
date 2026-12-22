import type { AppLang } from '../context/LanguageContext';

export interface LocalizedBlogText {
  title: string;
  excerpt: string;
  categoryLabel: string;
  readTime: string;
  sections: { heading: string; body: string }[];
}

export interface BlogPost {
  slug: string;
  image: string;
  imageAlt: Record<AppLang, string>;
  author: string;
  publishedAt: string;
  relatedCategorySlug: string;
  locales: Record<AppLang, LocalizedBlogText>;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'poterie-nabeul-savoir-faire-ancestral',
    image: '/src/assets/images/banner_artisan_potter_1796151329976.jpg',
    imageAlt: {
      fr: 'Potière de Nabeul peignant à la main un plat en céramique traditionnelle',
      ar: 'حرفية من نابل ترسم يدوياً زخارف تقليدية على طبق خزفي',
      en: 'Nabeul artisan hand-painting a traditional Tunisian ceramic dish',
    },
    author: 'Amira Ben Salah',
    publishedAt: '2026-11-20',
    relatedCategorySlug: 'poterie',
    locales: {
      fr: {
        title: 'La poterie de Nabeul : un savoir-faire millénaire entre terre et feu',
        excerpt:
          'Plongez dans les ateliers du Cap Bon où l’argile locale se transforme en pièces émaillées aux motifs géométriques bleus, jaunes et verts.',
        categoryLabel: 'Poterie & Céramique',
        readTime: '4 min de lecture',
        sections: [
          {
            heading: 'De l’argile brute au tour du maître potier',
            body: 'À Nabeul, la terre est d’abord décantée dans des bassins puis pétrie longuement afin d’obtenir une pâte homogène. Sur le tour actionné au pied, chaque vase, bol ou amphore prend vie sous les mains du potier avant un séchage naturel au soleil.',
          },
          {
            heading: 'L’art de l’émaillage et des motifs du Cap Bon',
            body: 'Après une première cuisson, la pièce est trempée dans un bain d’émail blanc puis décorée à main levée à l’aide de pinceaux fins. Le bleu de cobalt, le vert cuivre et le jaune d’antimoine racontent l’héritage andalou, amazigh et ottoman de la région.',
          },
        ],
      },
      ar: {
        title: 'فخار نابل: حرفة عريقة تجمع بين الطين والنار',
        excerpt:
          'جولة داخل ورشات الوطن القبلي حيث يتحول الطين المحلي إلى تحف خزفية مزينة بزخارف هندسية باللون الأزرق والأصفر والأخضر.',
        categoryLabel: 'الفخار والخزف',
        readTime: '4 دقائق قراءة',
        sections: [
          {
            heading: 'من الطين الخام إلى دولاب المعلم الفخاري',
            body: 'في نابل، يُنقى الطين ويُعجن بعناية للحصول على عجينة متجانسة، ثم يشكّل الحرفي الأواني والقلل على الدولاب التقليدي قبل تجفيفها تحت شمس المتوسط.',
          },
          {
            heading: 'فن الطلاء والزخرفة التقليدية',
            body: 'بعد الحرق الأول، تُغمس القطع في الطلاء الأبيض ثم تُرسم باليد باستخدام ريشة دقيقة بألوان الأزرق الكوبالت والأخضر النحاسي والأصفر المستلهمة من التراث التونسي الأصيل.',
          },
        ],
      },
      en: {
        title: 'Nabeul Pottery: An Ancestral Craft Between Clay and Kiln',
        excerpt:
          'Step inside Cap Bon workshops where local clay becomes hand-glazed ceramics painted with cobalt blue, ochre yellow, and copper green.',
        categoryLabel: 'Pottery & Ceramics',
        readTime: '4 min read',
        sections: [
          {
            heading: 'From raw local clay to the potter’s wheel',
            body: 'In Nabeul, mineral-rich clay is purified, kneaded, and shaped on foot-powered wheels before drying slowly in warm coastal air.',
          },
          {
            heading: 'Hand-painted glazes of Cap Bon',
            body: 'Once bisque-fired, each vessel receives an opaque glaze and delicate freehand brushwork blending Amazigh, Andalusian, and Ottoman heritage.',
          },
        ],
      },
    },
  },
  {
    slug: 'tapis-berbere-kairouan-symboles-laine',
    image: '/src/assets/images/product_berber_rug_1796151329269.jpg',
    imageAlt: {
      fr: 'Tapis berbère Mergoum en pure laine tissé à Kairouan',
      ar: 'زربية ومرقوم تونسي من الصوف الخالص منسوج في القيروان',
      en: 'Handwoven pure wool Berber Mergoum rug from Kairouan',
    },
    author: 'Youssef Trabelsi',
    publishedAt: '2026-11-14',
    relatedCategorySlug: 'tapis',
    locales: {
      fr: {
        title: 'Tapis berbère et Mergoum de Kairouan : décoder le langage de la laine',
        excerpt:
          'Chaque losange, chevron et teinture végétale d’un tapis tunisien raconte une histoire familiale et protège le foyer.',
        categoryLabel: 'Tapis & Tissage',
        readTime: '5 min de lecture',
        sections: [
          {
            heading: 'Une pure laine préparée à la main',
            body: 'La tonte printanière offre une laine longue et résistante. Lavée, cardée puis filée au fuseau, elle est teinte avec de la garance, du henné, des écorces de grenade ou de l’indigo naturel.',
          },
          {
            heading: 'La géométrie sacrée des motifs',
            body: 'Les losanges symbolisent la fécondité et l’harmonie, tandis que les zigzags évoquent l’eau et la protection. Un tapis noué main nécessite souvent plusieurs mois de travail patient sur métier vertical.',
          },
        ],
      },
      ar: {
        title: 'الزربية والمرقوم القيرواني: لغة الرموز المنسوجة بالصوف',
        excerpt:
          'كل شكل هندسي وكل لون نباتي طبيعي في الزربية التونسية يروي حكاية عائلية وتراثاً ضارباً في التاريخ.',
        categoryLabel: 'الزرابي والنسيج',
        readTime: '5 دقائق قراءة',
        sections: [
          {
            heading: 'صوف خالص محضر ومصبوغ طبيعياً',
            body: 'يُغسل الصوف ويُمشط ويُغزل يدوياً، ثم يُصبغ بمواد طبيعية مثل الحناء وقشور الرمان والنيلة والفوة لإنتاج ألوان دافئة تدوم لعقود.',
          },
          {
            heading: 'الرموز الهندسية الأصيلة',
            body: 'ترمز المعينات والخطوط المتكسرة إلى الخصوبة والماء والحماية، ويتطلب نسج زربية واحدة أسابيع وأشهراً من الإتقان على السداية التقليدية.',
          },
        ],
      },
      en: {
        title: 'Kairouan Berber Rugs & Mergoum: Decoding the Language of Wool',
        excerpt:
          'Every diamond motif and botanical dye woven into a Tunisian rug carries family stories and protective symbolism.',
        categoryLabel: 'Rugs & Weaving',
        readTime: '5 min read',
        sections: [
          {
            heading: 'Hand-spun wool and botanical dyes',
            body: 'Spring fleece is washed, carded, and spun by hand before being dyed with pomegranate rind, henna, madder root, and indigo.',
          },
          {
            heading: 'Sacred geometric motifs',
            body: 'Diamonds represent harmony and abundance while chevrons evoke flowing water. A single hand-knotted rug can take months of patient loom work.',
          },
        ],
      },
    },
  },
  {
    slug: 'bijoux-argent-djerba-patrimoine-tunisien',
    image: '/src/assets/images/product_silver_earrings_1796151329349.jpg',
    imageAlt: {
      fr: 'Boucles d’oreilles artisanales en argent 925 ciselé de Djerba',
      ar: 'أقراط فضية تقليدية منقوشة يدوياً من جربة',
      en: 'Hand-engraved 925 sterling silver earrings from Djerba',
    },
    author: 'Sarra Gharbi',
    publishedAt: '2026-11-05',
    relatedCategorySlug: 'bijoux',
    locales: {
      fr: {
        title: 'Les bijoux en argent de Djerba : l’élégance du filigrane et de l’émail',
        excerpt:
          'Découvrez les secrets des orfèvres djerbiens qui travaillent l’argent 925, le corail méditerranéen et les émaux colorés.',
        categoryLabel: 'Bijoux Traditionnels',
        readTime: '4 min de lecture',
        sections: [
          {
            heading: 'La finesse du filigrane tunisien',
            body: 'À Houmt Souk et Hara Sghira, les maîtres bijoutiers torsadent de fins fils d’argent pour composer des khamsa, khalkhal et boucles d’oreilles aériennes d’une précision remarquable.',
          },
          {
            heading: 'Des pièces porte-bonheur intemporelles',
            body: 'Associés à la turquoise, au corail ou aux émaux bleus et verts, ces bijoux traversent les générations tout en s’accordant parfaitement aux tenues contemporaines.',
          },
        ],
      },
      ar: {
        title: 'صياغة الفضة في جربة: أناقة النقش والخيوط الفضية',
        excerpt:
          'اكتشفوا أسرار صاغة جزيرة جربة في تشكيل الفضة الخالصة عيار 925 وترصيعها بالمرجان والفيروز.',
        categoryLabel: 'المجوهرات التقليدية',
        readTime: '4 دقائق قراءة',
        sections: [
          {
            heading: 'دقة النقش والزخرفة الفضية',
            body: 'في حومة السوق، يبدع الحرفيون في جدل خيوط الفضة الدقيقة وصياغة الخمسة والخلال والأقراط المزركشة بدقة متناهية.',
          },
          {
            heading: 'تحف تراثية تجمع الأصالة والعصرية',
            body: 'تتزين هذه القطع بأحجار الفيروز والمرجان المتوسطي لتمنح إطلالة تجمع بين عراقة التراث التونسي والذوق الحديث.',
          },
        ],
      },
      en: {
        title: 'Djerba Silver Jewelry: Filigree Precision and Enamel Heritage',
        excerpt:
          'Explore how Djerba silversmiths craft 925 sterling silver filigree paired with coral, turquoise, and Mediterranean enamel.',
        categoryLabel: 'Traditional Jewelry',
        readTime: '4 min read',
        sections: [
          {
            heading: 'Delicate Tunisian filigree',
            body: 'In Houmt Souk, master smiths twist fine silver threads into intricate khamsa pendants and lightweight earrings.',
          },
          {
            heading: 'Timeless heirloom accents',
            body: 'Set with natural turquoise and Mediterranean coral, Djerban jewelry pairs effortlessly with both ceremonial and modern silhouettes.',
          },
        ],
      },
    },
  },
  {
    slug: 'vannerie-palmier-gabes-ecologie-artisanat',
    image: '/src/assets/images/product_palm_basket_1796151329688.jpg',
    imageAlt: {
      fr: 'Couffin artisanal tressé en feuilles de palmier naturelles à Gabès',
      ar: 'قفة تقليدية مضفورة من سعف النخيل الطبيعي من قابس',
      en: 'Handwoven palm-leaf basket crafted in Gabès',
    },
    author: 'Nabil Khelifi',
    publishedAt: '2026-10-28',
    relatedCategorySlug: 'accessoires',
    locales: {
      fr: {
        title: 'La vannerie en palmier de Gabès : l’art durable du couffin tunisien',
        excerpt:
          'Comment les fibres d’oasis tressées à la main deviennent des accessoires écoresponsables prisés dans le monde entier.',
        categoryLabel: 'Vannerie & Fibres',
        readTime: '3 min de lecture',
        sections: [
          {
            heading: 'Une ressource renouvelable issue des oasis',
            body: 'Après la taille annuelle des palmiers dattiers, les jeunes palmes sont séchées à l’ombre pour conserver souplesse et teinte dorée, sans aucun produit chimique.',
          },
          {
            heading: 'Tressage en spirale et finitions en cuir',
            body: 'Les tresses cousues à la main forment des paniers robustes, des sets de table et des luminaires naturels agrémentés de anses en cuir végétal.',
          },
        ],
      },
      ar: {
        title: 'صناعة السعف في قابس: فن القفة التونسية الصديقة للبيئة',
        excerpt:
          'كيف تتحول ألياف نخيل الواحات التونسية إلى حقائب وأكسسوارات يدوية مستدامة وأنيقة.',
        categoryLabel: 'صناعة السعف والسمار',
        readTime: '3 دقائق قراءة',
        sections: [
          {
            heading: 'مادة طبيعية متجددة من واحات الجنوب',
            body: 'بعد تقليم أشجار النخيل، تُجفف الأوراق في الظل للحفاظ على مرونتها ولونها الذهبي الطبيعي دون مواد كيميائية.',
          },
          {
            heading: 'ضفر يدوي متين ولمسات جلدية',
            body: 'تُخاط الضفائر يدوياً لصناعة القفة التونسية الأصيلة وسلال الديكور والمصابيح الطبيعية المزودة بمقابض جلدية.',
          },
        ],
      },
      en: {
        title: 'Gabès Palm Basketry: Sustainable Craftsmanship of the Tunisian Couffin',
        excerpt:
          'How sun-dried oasis palm fronds are braided into durable, eco-friendly baskets and home accents.',
        categoryLabel: 'Basketry & Natural Fibers',
        readTime: '3 min read',
        sections: [
          {
            heading: 'A renewable resource from southern oases',
            body: 'Harvested during seasonal palm pruning, tender fronds are shade-dried to preserve their natural strength and warm golden hue.',
          },
          {
            heading: 'Spiral braiding & leather finishing',
            body: 'Artisans stitch continuous palm braids into sturdy market baskets, lampshades, and trays finished with vegetable-tanned leather.',
          },
        ],
      },
    },
  },
];

export function getBlogPostBySlug(slug?: string): BlogPost | undefined {
  if (!slug) return undefined;
  return BLOG_POSTS.find((p) => p.slug === slug);
}
