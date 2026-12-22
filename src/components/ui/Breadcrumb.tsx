import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  const { localePath, isRtl } = useLanguage();

  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#6E564B]">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <ChevronRight
                className={`w-3.5 h-3.5 shrink-0 ${isRtl ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            )}
            {item.to && !isLast ? (
              <Link to={localePath(item.to)} className="hover:text-[#9A3F23] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-[#2B1810] truncate">{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
