
import React, { useState } from 'react';
import { BrandingConfig, StarRating, Language } from '../types';
import { Palette, Sparkles, Layout, Box, ChevronDown, ChevronUp, Square, Eye, RotateCcw } from 'lucide-react';
import { COLOR_PALETTES, DEFAULT_BRANDING } from '../constants';
import { translations } from '../translations';

interface ThemeEditorProps {
  branding: BrandingConfig;
  currentStarRating: StarRating;
  onBrandingChange: (b: BrandingConfig) => void;
  onStarRatingChange: (s: StarRating) => void;
  onExport: () => void;
  onBack: () => void;
  uiLang: Language;
}

export const ThemeEditor: React.FC<ThemeEditorProps> = ({ 
  branding, currentStarRating, onBrandingChange, onStarRatingChange, onExport, onBack, uiLang 
}) => {
  const t = translations[uiLang];
  const isRTL = uiLang === 'ar';
  const [showPaletteList, setShowPaletteList] = useState(true);

  const updateColor = (key: keyof BrandingConfig, value: any) => {
    onBrandingChange({ ...branding, [key]: value });
  };

  const applyPalette = (palette: typeof COLOR_PALETTES[0]) => {
    onBrandingChange({
      ...branding,
      primaryColor: palette.colors.primary,
      secondaryColor: palette.colors.secondary,
      tertiaryColor: palette.colors.tertiary,
      quaternaryColor: palette.colors.quaternary,
      boxColor: palette.colors.box,
      borderColor: palette.colors.secondary,
    });
  };

  const handleReset = () => {
    onBrandingChange({
      ...DEFAULT_BRANDING,
      restaurantName: branding.restaurantName, 
      logoUrl: branding.logoUrl, 
    });
  };

  return (
    <div className={`w-full md:w-80 bg-white dark:bg-slate-900 border-[#E6E6E6] dark:border-slate-800 h-full overflow-y-auto p-6 fixed z-50 shadow-2xl md:relative no-print start-0 border-e transition-colors duration-300`}>
      <h2 className="text-xl font-bold mb-6 text-[#003232] dark:text-white">{t.customizeDesign}</h2>

      <div className="mb-8">
        <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 text-[#4A4F53] dark:text-slate-300`}>
          <Layout size={16} /> {t.layoutStyle}
        </h3>
        <div className={`flex gap-1 p-1 rounded-lg bg-slate-50 dark:bg-slate-950`}>
          {[1, 2, 3, 4, 5].map((star) => (
             <button
               key={star}
               onClick={() => onStarRatingChange(star as StarRating)}
               className={`flex-1 py-1.5 rounded text-xs font-bold transition-all ${
                 currentStarRating === star 
                 ? 'bg-white dark:bg-slate-800 shadow border border-slate-200 dark:border-slate-700 text-[#003232] dark:text-white' 
                 : 'text-slate-400 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
               }`}
             >
               {star}★
             </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-400 mt-2 font-medium">{(t.layoutLabels as any)[currentStarRating]}</p>
      </div>

      <div className="mb-8 border-b border-[#E6E6E6] dark:border-slate-800 pb-8">
        <button onClick={() => setShowPaletteList(!showPaletteList)} className={`w-full flex justify-between items-center text-sm font-semibold mb-3 text-[#4A4F53] dark:text-slate-300`}>
          <div className={`flex items-center gap-2`}><Sparkles size={16} /> {t.colorPalettes}</div>
          {showPaletteList ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        
        {showPaletteList && (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar p-2 rounded-lg border border-[#E6E6E6] dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
            <button onClick={handleReset} className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm transition-all border border-transparent hover:border-[#E6E6E6] dark:hover:border-slate-700 group bg-white/50 dark:bg-slate-900/50 mb-1 sticky top-0 z-10 backdrop-blur-sm shadow-sm`}>
               <div className="w-16 h-8 rounded-md flex items-center justify-center bg-gray-200 dark:bg-slate-700 shrink-0 shadow-inner group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
                  <RotateCcw size={16} className={`text-gray-500 group-hover:text-[#007846] group-hover:rotate-[-45deg] transition-all ${isRTL ? 'scale-x-[-1]' : ''}`} />
               </div>
               <span className={`text-xs font-bold text-gray-600 dark:text-slate-400 group-hover:text-[#007846] dark:group-hover:text-emerald-500`}>{t.resetDefault}</span>
            </button>

            {COLOR_PALETTES.map((palette) => (
              <button key={palette.name} onClick={() => applyPalette(palette)} className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm transition-all border border-transparent hover:border-[#E6E6E6] dark:hover:border-slate-700 group`}>
                <div className={`flex w-16 h-8 rounded-md overflow-hidden shadow-sm ring-1 ring-slate-900/10 shrink-0`}>
                  <div style={{ backgroundColor: palette.colors.primary }} className="flex-1 h-full"></div>
                  <div style={{ backgroundColor: palette.colors.secondary }} className="flex-1 h-full"></div>
                  <div style={{ backgroundColor: palette.colors.tertiary }} className="flex-1 h-full"></div>
                  <div style={{ backgroundColor: palette.colors.quaternary }} className="flex-1 h-full"></div>
                </div>
                <span className={`text-xs font-medium group-hover:text-[#003232] dark:group-hover:text-white truncate text-[#4A4F53] dark:text-slate-400`}>{palette.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mb-8">
        <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 text-[#4A4F53] dark:text-slate-300`}><Palette size={16} /> {t.fineTuneColors}</h3>
        <div className="grid grid-cols-2 gap-3">
          {['primaryColor', 'secondaryColor', 'tertiaryColor', 'quaternaryColor', 'boxColor', 'borderColor'].map((key) => (
            <div key={key}>
              <label className={`block text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-500 mb-1`}>
                {(t.colorLabels as any)[key] || key.replace('Color', '')}
              </label>
              <div className="flex items-center gap-2 p-1 rounded border bg-slate-50 dark:bg-slate-800 border-[#E6E6E6] dark:border-slate-700">
                <input type="color" value={(branding as any)[key]} onChange={(e) => updateColor(key as any, e.target.value)} className="h-6 w-6 rounded cursor-pointer border-none bg-transparent" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 text-[#4A4F53] dark:text-slate-300`}><Eye size={16} /> {t.displayOptions}</h3>
        <div className="space-y-3">
          {['showCalories', 'showAllergens'].map((key) => (
            <label key={key} className={`flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 transition bg-white dark:bg-slate-900 border-[#E6E6E6] dark:border-slate-700`}>
              <span className="text-xs font-medium text-[#4A4F53] dark:text-slate-300">{key === 'showCalories' ? t.showCalories : t.showAllergens}</span>
              <input 
                type="checkbox" 
                checked={(branding as any)[key] !== false} 
                onChange={(e) => updateColor(key as any, e.target.checked)} 
                className={`w-5 h-5 rounded focus:ring-2 appearance-none border border-gray-300 dark:border-slate-600 bg-center bg-no-repeat bg-[length:70%] transition-colors ${
                  (branding as any)[key] !== false ? 'bg-[#007846] border-[#007846] dark:bg-emerald-600 dark:border-emerald-600' : 'bg-slate-100 dark:bg-slate-700'
                }`} 
                style={{ backgroundImage: (branding as any)[key] !== false ? "url(\"data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z'/%3e%3c/svg%3e\")" : "none" } as React.CSSProperties} 
              />
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-3 mt-4 border-t border-[#E6E6E6] dark:border-slate-800 pt-6">
        <button onClick={onExport} className="w-full text-white py-3 rounded-lg font-medium shadow-lg flex justify-center items-center gap-2 transform transition active:scale-95 bg-[#007846] dark:bg-emerald-600 hover:bg-[#005f37] dark:hover:bg-emerald-700"><span>{t.printPdf}</span></button>
        <button onClick={onBack} className="w-full bg-white dark:bg-slate-800 border border-[#E6E6E6] dark:border-slate-700 text-[#4A4F53] dark:text-slate-300 py-3 rounded-lg font-medium hover:bg-[#FAFBFB] dark:hover:bg-slate-700 transition">{t.editReqs}</button>
      </div>
    </div>
  );
};
