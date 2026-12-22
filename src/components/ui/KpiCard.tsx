import React from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  accent?: 'terracotta' | 'burgundy' | 'amber' | 'forest';
}

const ACCENT_BG = {
  terracotta: 'bg-[#F6E6DF] text-[#9A3F23]',
  burgundy: 'bg-[#F2E2E0] text-[#5E1D16]',
  amber: 'bg-[#FBF0DA] text-[#B4690E]',
  forest: 'bg-[#E5F2EB] text-[#1E6B45]',
};

export function KpiCard({
  label,
  value,
  subtext,
  icon,
  accent = 'terracotta',
}: KpiCardProps) {
  return (
    <div className="bg-[#FFFDF9] border border-[#E6D8C8] rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#6E564B]">{label}</span>
        <span
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${ACCENT_BG[accent]}`}
        >
          {icon}
        </span>
      </div>
      <div>
        <div className="text-2xl font-bold text-[#2B1810] tabular-nums">{value}</div>
        {subtext && <p className="text-xs text-[#6E564B] mt-1">{subtext}</p>}
      </div>
    </div>
  );
}
