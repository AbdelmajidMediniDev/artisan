import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send, Sparkles, X, ShoppingBag, ArrowRight } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

interface RecommendedItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  artisanName: string;
  image: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedProducts?: RecommendedItem[];
  isError?: boolean;
}

const UI_COPY = {
  fr: {
    buttonLabel: 'Conseiller IA',
    title: 'Conseiller & Support Artisan.tn',
    subtitle: 'Idées cadeaux, créations & suivi commande',
    greeting:
      'Bonjour ! Je suis votre conseiller Artisan.tn. Dites-moi votre budget ou occasion, ou posez-moi une question sur la livraison et vos commandes.',
    placeholder: 'Ex: Cadeau à moins de 100 DT, délai livraison...',
    send: 'Envoyer',
    thinking: 'Recherche en cours...',
    prompts: [
      'Idée cadeau à moins de 100 DT',
      'Livraison et moyens de paiement',
      'Poterie de Nabeul ou Tapis berbères',
    ],
    authPrompt: 'Quel est le statut de ma dernière commande ?',
    viewProduct: 'Voir',
  },
  ar: {
    buttonLabel: 'المساعد الذكي',
    title: 'مستشار ودعم Artisan.tn',
    subtitle: 'أفكار هدايا، منتجات تقليدية ومتابعة الطلبات',
    greeting:
      'مرحباً! أنا مستشار Artisan.tn. أخبرني بميزانيتك أو المناسبة لاقتراح قطع تقليدية، أو اسألني عن التوصيل والدفع.',
    placeholder: 'مثال: هدية بأقل من 100 د.ت، التوصيل...',
    send: 'إرسال',
    thinking: 'جاري البحث...',
    prompts: [
      'فكرة هدية بأقل من 100 د.ت',
      'التوصيل وطرق الدفع',
      'فخار نابل أو زرابي تقليدية',
    ],
    authPrompt: 'ما هي حالة طلبي الأخير؟',
    viewProduct: 'عرض',
  },
  en: {
    buttonLabel: 'AI Advisor',
    title: 'Artisan.tn Concierge & Support',
    subtitle: 'Gift ideas, handmade finds & order help',
    greeting:
      'Hello! I am your Artisan.tn concierge. Share your budget or occasion for tailored Tunisian craft picks, or ask about shipping and orders.',
    placeholder: 'e.g. Gift under 100 DT, delivery fee...',
    send: 'Send',
    thinking: 'Thinking...',
    prompts: [
      'Gift idea under 100 DT',
      'Shipping fees & payment options',
      'Nabeul pottery or Berber rugs',
    ],
    authPrompt: 'What is the status of my latest order?',
    viewProduct: 'View',
  },
};

export function StorefrontAiAgent() {
  const { lang, localePath } = useLanguage();
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const { isAuthenticated } = useAuth();
  const copy = UI_COPY[lang];

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'assistant', text: UI_COPY[lang].greeting },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ id: 'welcome', role: 'assistant', text: UI_COPY[lang].greeting }]
        : prev
    );
  }, [lang]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => !m.isError && m.id !== 'welcome')
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest<{
        reply: string;
        recommendedProducts: RecommendedItem[];
      }>('/api/ai/assistant', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmed,
          lang,
          history: nextHistory.slice(0, -1),
        }),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          recommendedProducts: res.recommendedProducts,
        },
      ]);
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : 'Service IA momentanément indisponible.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: errMsg,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = isAuthenticated
    ? [copy.authPrompt, ...copy.prompts.slice(0, 2)]
    : copy.prompts;

  return (
    <div
      dir={dir}
      className={`fixed bottom-5 z-40 ${
        dir === 'rtl' ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
      }`}
    >
      {open ? (
        <div className="w-[360px] max-w-[calc(100vw-2rem)] bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[540px]">
          {/* Header */}
          <div className="bg-[#4A1610] text-[#FAF5EE] px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#9A3F23] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{copy.title}</p>
                <p className="text-[11px] text-[#EBD8C5]/80 truncate">{copy.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer"
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FAF5EE]/60">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#9A3F23] text-white'
                      : m.isError
                      ? 'bg-[#FCEAEA] text-[#8E2222] border border-[#F5C6C6]'
                      : 'bg-[#FFFDF9] text-[#2B1810] border border-[#E6D8C8]'
                  }`}
                >
                  {m.text}
                </div>

                {m.recommendedProducts && m.recommendedProducts.length > 0 && (
                  <div className="mt-2 w-[88%] space-y-1.5">
                    {m.recommendedProducts.map((prod) => (
                      <Link
                        key={prod.id}
                        to={localePath(`/products/${prod.id}`)}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-[#FFFDF9] border border-[#E6D8C8] hover:border-[#9A3F23] transition-colors group"
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          loading="lazy"
                          className="w-10 h-10 rounded-lg object-cover shrink-0 border border-[#E6D8C8]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#2B1810] truncate group-hover:text-[#9A3F23]">
                            {prod.name}
                          </p>
                          <p className="text-[11px] text-[#6E564B] tabular-nums">
                            {prod.price} DT · {prod.artisanName}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#9A3F23] flex items-center gap-0.5 shrink-0">
                          {copy.viewProduct}
                          <ArrowRight className={`w-3 h-3 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#6E564B] px-2">
                <ShoppingBag className="w-3.5 h-3.5 animate-pulse text-[#9A3F23]" />
                <span>{copy.thinking}</span>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          {messages.length <= 2 && !loading && (
            <div className="px-3 py-2 border-t border-[#E6D8C8] bg-[#FFFDF9] flex flex-wrap gap-1.5">
              {quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-[#FAF5EE] hover:bg-[#F4EBDD] border border-[#E6D8C8] text-[#4E382E] transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 border-t border-[#E6D8C8] bg-[#FFFDF9] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={copy.placeholder}
              maxLength={500}
              className="flex-1 text-xs bg-[#FAF5EE] border border-[#E6D8C8] rounded-xl px-3 py-2 text-[#2B1810] placeholder:text-[#6E564B]/70 focus:outline-none focus:border-[#9A3F23]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={copy.send}
              className="p-2 rounded-xl bg-[#9A3F23] hover:bg-[#7D311A] text-white disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#4A1610] hover:bg-[#9A3F23] text-[#FAF5EE] shadow-lg border border-white/15 transition-colors cursor-pointer text-xs font-semibold"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{copy.buttonLabel}</span>
        </button>
      )}
    </div>
  );
}
