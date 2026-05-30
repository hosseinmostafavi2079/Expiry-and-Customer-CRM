import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subText?: string | number;
  subTextColor?: string;
  icon: LucideIcon;
  bgColor?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subText,
  subTextColor = 'text-slate-400',
  icon: Icon,
  bgColor = 'bg-white'
}) => {
  const isRedVariant = bgColor.includes('rose') || bgColor.includes('red');

  return (
    <div className={`relative overflow-hidden rounded-2xl p-6 transition-all duration-300 ${
      isRedVariant 
        ? 'bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-lg shadow-rose-500/10' 
        : 'bg-white text-slate-900 border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-1'
    }`}>
      {/* Subtle backdrop glowing effect for luxury touch */}
      <div className={`absolute -right-6 -bottom-6 w-24 h-24 rounded-full blur-2xl pointer-events-none opacity-20 ${
        isRedVariant ? 'bg-white' : 'bg-indigo-500'
      }`} />

      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-bold tracking-wide ${isRedVariant ? 'text-rose-100' : 'text-slate-500'} mb-1.5`}>
            {title}
          </p>
          <h3 className="text-3xl font-extrabold tracking-tight font-sans">
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-xl flex-shrink-0 transition-transform duration-300 group-hover:scale-110 ${
          isRedVariant ? 'bg-white/10 text-white' : 'bg-indigo-50 text-indigo-600'
        }`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      
      {subText && (
        <div className={`mt-5 pt-4 border-t ${isRedVariant ? 'border-white/10' : 'border-slate-100'} flex items-center justify-between text-xs`}>
          <span className={`font-medium ${isRedVariant ? 'text-rose-100' : 'text-slate-400'}`}>{subText}</span>
        </div>
      )}
    </div>
  );
};
