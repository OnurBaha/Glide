import React from 'react';

export default function CardHeader({ icon: Icon, iconColor, title, subtitle, right }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-2.5">
        {Icon && (
          <div className={`w-7 h-7 rounded-lg ${iconColor || 'bg-brand-cyan'} flex items-center justify-center`}>
            <Icon size={14} className="text-white" />
          </div>
        )}
        <div>
          <h3 className="text-[13px] font-bold text-brand-blue dark:text-slate-200 leading-none">{title}</h3>
          {subtitle && <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {right && <div>{right}</div>}
    </div>
  );
}
