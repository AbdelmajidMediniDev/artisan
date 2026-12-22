import React from 'react';

type BadgeTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_MAP: Record<BadgeTone, string> = {
  success: 'bg-[#E8F3EC] text-[#1E5E3A] border-[#C6E2D1]',
  warning: 'bg-[#FDF1DC] text-[#8F5312] border-[#F2D5A3]',
  info: 'bg-[#E9F0FA] text-[#1E477A] border-[#C5D8F2]',
  danger: 'bg-[#FCEAEA] text-[#8E2222] border-[#F4C4C4]',
  neutral: 'bg-[#F4EBDD] text-[#5E463B] border-[#E6D8C8]',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${TONE_MAP[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function getOrderStatusTone(status: string): BadgeTone {
  switch (status) {
    case 'Livrée':
      return 'success';
    case 'Expédiée':
    case 'En cours':
      return 'info';
    case 'En préparation':
    case 'En attente':
      return 'warning';
    case 'Annulée':
      return 'danger';
    default:
      return 'neutral';
  }
}
