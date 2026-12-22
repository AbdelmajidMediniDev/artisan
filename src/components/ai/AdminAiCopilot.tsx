import React, { useState } from 'react';
import { Check, Copy, Megaphone, Sparkles, TrendingUp } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../ui/Button';

interface AdminInsightsResult {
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

export function AdminAiCopilot() {
  const { lang } = useLanguage();
  const [mode, setMode] = useState<'insights' | 'marketing'>('insights');
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AdminInsightsResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const runCopilot = async (selectedMode: 'insights' | 'marketing' = mode) => {
    setMode(selectedMode);
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest<AdminInsightsResult>('/api/ai/admin/insights', {
        method: 'POST',
        body: JSON.stringify({
          mode: selectedMode,
          customPrompt: customPrompt.trim(),
          lang,
        }),
      });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de générer l'analyse IA."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#4A1610] text-[#FAF5EE] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#2B1810]">
              Copilote IA Admin, Marketing & Prospection
            </h2>
            <p className="text-xs text-[#6E564B]">
              Analyse temps réel des ventes, modération catalogue et scripts marketing prêts à copier
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={mode === 'insights' ? 'primary' : 'secondary'}
            onClick={() => runCopilot('insights')}
            disabled={loading}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            {loading && mode === 'insights' ? 'Analyse...' : 'Audit Business'}
          </Button>
          <Button
            size="sm"
            variant={mode === 'marketing' ? 'primary' : 'secondary'}
            onClick={() => runCopilot('marketing')}
            disabled={loading}
          >
            <Megaphone className="w-3.5 h-3.5" />
            {loading && mode === 'marketing' ? 'Rédaction...' : 'Kit Marketing & Prospection'}
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          maxLength={300}
          placeholder="Question stratégique optionnelle (ex: Comment recruter 20 potiers à Nabeul ?)"
          className="flex-1 text-xs bg-[#FAF5EE] border border-[#E6D8C8] rounded-xl px-3.5 py-2 text-[#2B1810] placeholder:text-[#6E564B]/70 focus:outline-none focus:border-[#9A3F23]"
        />
        <Button
          size="sm"
          variant="secondary"
          onClick={() => runCopilot(mode)}
          disabled={loading}
        >
          {loading ? 'Génération...' : 'Lancer'}
        </Button>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FCEAEA] border border-[#F5C6C6] px-3.5 py-2.5 text-xs text-[#8E2222]">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4 pt-2 border-t border-[#E6D8C8]">
          <div className="rounded-xl bg-[#FAF5EE] border border-[#E6D8C8] p-3.5 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A3F23]">
              Synthèse exécutive
            </p>
            <p className="text-sm text-[#2B1810] leading-relaxed">{result.executiveSummary}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAF5EE] border border-[#E6D8C8] p-3.5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A1610]">
                Actions prioritaires (Catalogue & Opérations)
              </p>
              <ul className="space-y-1.5 text-xs text-[#2B1810] list-disc pl-4">
                {result.businessActions.map((act, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {act}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-[#FAF5EE] border border-[#E6D8C8] p-3.5 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A1610]">
                Campagne saisonnière recommandée
              </p>
              <p className="text-sm font-semibold text-[#2B1810]">
                {result.seasonalCampaign.title}
              </p>
              <p className="text-xs text-[#4E382E] leading-relaxed">
                {result.seasonalCampaign.angle}
              </p>
              <p className="text-[11px] text-[#6E564B]">
                Cible : {result.seasonalCampaign.targetAudience}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                key: 'ig',
                label: 'Post Instagram / TikTok',
                value: result.marketingAssets.instagramHook,
              },
              {
                key: 'wa',
                label: 'Message WhatsApp Prospection Artisan',
                value: result.marketingAssets.whatsappArtisanPitch,
              },
              {
                key: 'blog',
                label: 'Idée Article Blog SEO',
                value: result.marketingAssets.blogTopicIdea,
              },
            ].map((asset) => (
              <div
                key={asset.key}
                className="rounded-xl bg-[#FAF5EE] border border-[#E6D8C8] p-3 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#9A3F23]">{asset.label}</span>
                    <button
                      type="button"
                      onClick={() => copyText(asset.key, asset.value)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4E382E] hover:text-[#9A3F23] cursor-pointer"
                    >
                      {copiedKey === asset.key ? (
                        <>
                          <Check className="w-3 h-3 text-[#1E6B45]" />
                          Copié
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copier
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-[#2B1810] leading-relaxed whitespace-pre-line">
                    {asset.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
