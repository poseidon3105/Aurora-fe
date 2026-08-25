import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
  active?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  return (
    <div className="flex items-center gap-2 text-xs font-medium text-[#434654] overflow-x-auto no-scrollbar">
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#737685] shrink-0" />}
          {item.onClick && !item.active ? (
            <button
              onClick={item.onClick}
              className="hover:text-[#003d9b] transition-colors cursor-pointer shrink-0 font-medium"
            >
              {item.label}
            </button>
          ) : (
            <span className={`shrink-0 ${item.active ? 'text-[#0052cc] font-bold' : 'text-[#051a3e] font-semibold'}`}>
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
