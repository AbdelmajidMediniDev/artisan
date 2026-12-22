import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const MODEL_NAME = 'gemini-4-hydrogen';

export class AiServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 502) {
    super(message);
    this.statusCode = statusCode;
  }
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new AiServiceError(
      "Clé API Gemini non configurée côté serveur. Ajoutez GEMINI_API_KEY dans Settings > Secrets.",
      503
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isRetryableError(err: unknown): boolean {
  if (err instanceof AiServiceError) return false;
  const msg = (err instanceof Error ? err.message : String(err || '')).toLowerCase();
  if (
    msg.includes('api_key_invalid') ||
    msg.includes('permission_denied') ||
    msg.includes('invalid argument') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('429') ||
    msg.includes('400') ||
    msg.includes('403') ||
    msg.includes('404')
  ) {
    return false;
  }
  return true;
}

async function withRetry<T>(fn: () => Promise<T>, attempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i === attempts - 1 || !isRetryableError(err)) {
        throw err;
      }
      const delayMs = 450 * (i + 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastErr;
}

function mapGeminiError(err: unknown): AiServiceError {
  if (err instanceof AiServiceError) return err;
  const msg = err instanceof Error ? err.message : String(err || '');
  console.error('[Gemini AI Error]:', msg);
  const lower = msg.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return new AiServiceError(
      'Clé API Gemini invalide ou non autorisée. Vérifiez GEMINI_API_KEY dans Settings > Secrets.',
      503
    );
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return new AiServiceError(
      'Quota de requêtes IA temporairement atteint. Veuillez réessayer dans un instant.',
      429
    );
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return new AiServiceError('Modèle IA indisponible pour le moment.', 502);
  }
  return new AiServiceError('Le service IA est temporairement indisponible.', 502);
}

function parseJsonSafe<T>(raw: string | undefined, fallbackMsg: string): T {
  let text = (raw ?? '').trim();
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  if (!text) {
    throw new AiServiceError(fallbackMsg, 502);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new AiServiceError(fallbackMsg, 502);
  }
}

export interface CatalogProductSummary {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  stock: number;
  origin: string;
  artisanName: string;
  isPromo?: boolean;
}

export interface CustomerOrderSummary {
  orderNumber: string;
  status: string;
  total: number;
  paymentMethod: string;
  createdAt: string;
}

export async function runStorefrontAssistant(params: {
  message: string;
  history: { role: 'user' | 'assistant'; text: string }[];
  lang: 'fr' | 'ar' | 'en';
  catalogProducts: CatalogProductSummary[];
  categories: string[];
  customerOrders: CustomerOrderSummary[];
}): Promise<{ reply: string; recommendedProductIds: string[] }> {
  const ai = getAiClient();
  const langLabel =
    params.lang === 'ar' ? 'Arabic (modern or warm Tunisian friendly tone)' : params.lang === 'en' ? 'English' : 'French';

  const systemInstruction = `You are the official Shopping Advisor, Gift Concierge, and 24/7 Customer Support Agent for Artisan.tn, a Tunisian handmade craft marketplace.
Primary UI language: ${langLabel}. Always answer in the language the user writes in (French, Arabic/Tunisian Derja, or English), defaulting to ${langLabel}.
Marketplace policies (strictly accurate):
- Currency: Tunisian Dinar (DT / TND).
- Delivery: Home delivery across Tunisia for 8 DT (24-72h), or free workshop pickup (0 DT).
- Payment: Cash on delivery (COD), Bank Card (Visa/Mastercard), or e-Dinar / Mobile (D17, Flouci). Downloadable PDF receipt is available on payment confirmation and in /account/orders.
- Returns & authenticity: 100% handmade in Tunisia by verified artisans; support available via /contact.
Rules:
- Keep answers concise, warm, helpful, and practical (max 110 words).
- Only recommend products present in the CATALOG JSON below (stock > 0). Return their exact "id" values in recommendedProductIds (0 to 3 items).
- If the customer asks about their orders: if USER_ORDERS is empty, invite them to sign in on /login or view /account/orders; if USER_ORDERS is provided, cite only those exact orders.
- Never invent products, prices, or tracking numbers.`;

  const contextBlock = JSON.stringify({
    CATEGORIES: params.categories,
    CATALOG: params.catalogProducts.slice(0, 40),
    USER_ORDERS: params.customerOrders,
    CONVERSATION_HISTORY: params.history.slice(-6),
    USER_MESSAGE: params.message,
  });

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: contextBlock,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Helpful customer-facing answer in the user language.',
            },
            recommendedProductIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Up to 3 matching product IDs from CATALOG.',
            },
          },
          required: ['reply', 'recommendedProductIds'],
        },
      },
    }));

    const parsed = parseJsonSafe<{ reply: string; recommendedProductIds: string[] }>(
      response.text,
      'Réponse IA invalide.'
    );
    return {
      reply: typeof parsed.reply === 'string' ? parsed.reply.trim() : '',
      recommendedProductIds: Array.isArray(parsed.recommendedProductIds)
        ? parsed.recommendedProductIds.slice(0, 3)
        : [],
    };
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export interface SellerListingResult {
  name: string;
  description: string;
  dimensions: string;
  seoKeywords: string[];
  nameAr: string;
  descriptionAr: string;
  nameEn: string;
  descriptionEn: string;
}

export async function generateSellerListing(params: {
  draftPrompt: string;
  category: string;
  shopName: string;
  city: string;
}): Promise<SellerListingResult> {
  const ai = getAiClient();

  const systemInstruction = `You are an expert e-commerce copywriter and SEO specialist for Tunisian handmade crafts on Artisan.tn.
Given an artisan's short notes (in French, Arabic, or Tunisian dialect), workshop name, city, and product category:
1. Write a compelling, authentic French product title (4-9 words, SEO friendly) and rich artisanal French description (2-3 crisp sentences highlighting craft technique, natural materials, and home/gift use).
2. Suggest realistic dimensions/weight formatting (e.g. "Hauteur 28 cm · Diamètre 16 cm") if not stated.
3. Provide 5 relevant French/multilingual SEO keywords.
4. Translate the product title and description accurately into Arabic (nameAr, descriptionAr) and English (nameEn, descriptionEn).
Never include pricing claims or external URLs.`;

  const promptPayload = JSON.stringify({
    workshop: params.shopName,
    city: params.city,
    category: params.category,
    artisanNotes: params.draftPrompt,
  });

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: promptPayload,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            dimensions: { type: Type.STRING },
            seoKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            nameAr: { type: Type.STRING },
            descriptionAr: { type: Type.STRING },
            nameEn: { type: Type.STRING },
            descriptionEn: { type: Type.STRING },
          },
          required: [
            'name',
            'description',
            'dimensions',
            'seoKeywords',
            'nameAr',
            'descriptionAr',
            'nameEn',
            'descriptionEn',
          ],
        },
      },
    }));

    return parseJsonSafe<SellerListingResult>(
      response.text,
      'Impossible de générer la fiche produit.'
    );
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export interface AdminInsightsResult {
  executiveSummary: string;
  businessActions: string[];
  seasonalCampaign: {
    title: string;
    angle: string;
    targetAudience: string;
  };
  marketingAssets: {
    instagramHook: string;
    whatsappArtisanPitch: string;
    blogTopicIdea: string;
  };
}

export async function generateAdminBusinessInsights(params: {
  mode: 'insights' | 'marketing';
  customPrompt?: string;
  lang: 'fr' | 'ar' | 'en';
  metricsSnapshot: {
    usersCount: number;
    artisansCount: number;
    pendingArtisans: number;
    productsCount: number;
    lowStockCount: number;
    ordersCount: number;
    gmvTotal: number;
    commissionTotal: number;
    categoriesSummary: { name: string; count: number }[];
    lowStockNames: string[];
  };
}): Promise<AdminInsightsResult> {
  const ai = getAiClient();
  const langLabel =
    params.lang === 'ar' ? 'Arabic' : params.lang === 'en' ? 'English' : 'French';

  const systemInstruction = `You are the Chief Growth, Marketing & Operations Copilot for Artisan.tn (Tunisian handmade marketplace).
Respond strictly in ${langLabel} using Tunisian Dinar (DT) when referencing prices.
Analyze the live marketplace snapshot and admin focus (${params.mode}) to produce:
1. executiveSummary: 2-3 sharp diagnostic sentences based on the exact numbers provided.
2. businessActions: 3 concrete, actionable priorities for operations, catalog moderation, stock replenishment, or conversion.
3. seasonalCampaign: timely campaign idea tailored to Tunisian crafts, gifting, diaspora, or tourism.
4. marketingAssets:
   - instagramHook: ready-to-post Reels/Instagram/TikTok caption + hook.
   - whatsappArtisanPitch: ready-to-send WhatsApp message to recruit a Tunisian artisan onto Artisan.tn.
   - blogTopicIdea: SEO article title + angle tailored for /blog.`;

  const promptPayload = JSON.stringify({
    mode: params.mode,
    adminRequest: params.customPrompt || '',
    snapshot: params.metricsSnapshot,
  });

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: promptPayload,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: { type: Type.STRING },
            businessActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            seasonalCampaign: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                angle: { type: Type.STRING },
                targetAudience: { type: Type.STRING },
              },
              required: ['title', 'angle', 'targetAudience'],
            },
            marketingAssets: {
              type: Type.OBJECT,
              properties: {
                instagramHook: { type: Type.STRING },
                whatsappArtisanPitch: { type: Type.STRING },
                blogTopicIdea: { type: Type.STRING },
              },
              required: ['instagramHook', 'whatsappArtisanPitch', 'blogTopicIdea'],
            },
          },
          required: [
            'executiveSummary',
            'businessActions',
            'seasonalCampaign',
            'marketingAssets',
          ],
        },
      },
    }));

    return parseJsonSafe<AdminInsightsResult>(
      response.text,
      "Impossible de générer l'analyse IA."
    );
  } catch (err) {
    throw mapGeminiError(err);
  }
}
