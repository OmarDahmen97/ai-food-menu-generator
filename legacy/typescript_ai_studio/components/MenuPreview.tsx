
import React, { useState, useMemo } from 'react';
import { GeneratedMenuData, BrandingConfig, MenuRequest, MenuItem, Language } from '../types';
import { STAR_STYLES } from '../constants';
import { Leaf, Flame, Wheat, Camera, Loader2, Upload, ChevronLeft, ChevronRight, Star, RefreshCw, Trash2, Plus } from 'lucide-react';
import { translations } from '../translations';

interface MenuPreviewProps {
  data: GeneratedMenuData;
  branding: BrandingConfig;
  request: MenuRequest;
  onGenerateImage: (sectionIndex: number, itemIndex: number) => void;
  onUploadImage: (sectionIndex: number, itemIndex: number, file: File) => void;
  onUpdateItem: (sectionIndex: number, itemIndex: number, field: keyof MenuItem, value: any) => void;
  onUpdateSectionTitle: (sectionIndex: number, value: string) => void;
  onUpdateHeader: (field: 'title' | 'tagline', value: string) => void;
  onBrandingChange?: (b: BrandingConfig) => void;
  uiLang: Language;
}

type PageItem = 
  | { type: 'header'; title: string; sIdx: number; isContinuation?: boolean }
  | { type: 'dish'; item: MenuItem; sIdx: number; iIdx: number };

export const MenuPreview: React.FC<MenuPreviewProps> = ({ 
  data, branding, request, 
  onGenerateImage, onUploadImage, onUpdateItem, onUpdateSectionTitle, onUpdateHeader, onBrandingChange, uiLang 
}) => {
  const tUi = translations[uiLang];
  const tMenu = translations[request.language];
  const styleConfig = STAR_STYLES[request.starRating] || STAR_STYLES[1];
  
  const isUiRTL = uiLang === 'ar';
  const isMenuRTL = request.language === 'ar';

  const fontHeaderClass = isMenuRTL ? styleConfig.fontArabicHeader : styleConfig.fontHeader;
  const fontBodyClass = isMenuRTL ? styleConfig.fontArabicBody : styleConfig.fontBody;
  
  const containerStyle = {
    '--bg-color': branding.quaternaryColor,
    '--text-color': branding.primaryColor,
    '--accent-color': branding.tertiaryColor,
    '--secondary-color': branding.secondaryColor,
    '--box-color': branding.boxColor,
    '--border-color': branding.borderColor,
  } as React.CSSProperties;

  const pages = useMemo(() => {
    const _pages: PageItem[][] = [];
    // Start with cover page (empty array for now, logic below adds it)
    _pages.push([]);

    data.sections.forEach((section, sIdx) => {
       let currentPageItems: PageItem[] = [];
       currentPageItems.push({ type: 'header', title: section.title, sIdx, isContinuation: false });

       let dishCountOnPage = 0;
       let limit = 6;
       if (request.starRating === 1) limit = 4;
       else if (request.starRating === 3 || request.starRating === 4 || request.starRating === 5) limit = 5;

       section.items.forEach((item, iIdx) => {
          if (dishCountOnPage >= limit) {
             _pages.push(currentPageItems);
             currentPageItems = [];
             dishCountOnPage = 0;
             currentPageItems.push({ type: 'header', title: section.title, sIdx, isContinuation: true });
          }
          currentPageItems.push({ type: 'dish', item, sIdx, iIdx });
          dishCountOnPage++;
       });

       if (currentPageItems.length > 0) {
         _pages.push(currentPageItems);
       }
    });

    return _pages;
  }, [data, request.starRating]);

  const [activePageIndex, setActivePageIndex] = useState(0);

  const handleNext = () => setActivePageIndex((prev) => Math.min(pages.length - 1, prev + 1));
  const handlePrev = () => setActivePageIndex((prev) => Math.max(0, prev - 1));

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onBrandingChange) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        onBrandingChange({ ...branding, logoUrl: ev.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    if (onBrandingChange) {
      onBrandingChange({ ...branding, logoUrl: undefined });
    }
  };

  const renderDishImage = (item: MenuItem, sIdx: number, iIdx: number, className: string = "") => {
    if (item.imageUrl) {
      return (
        <div className={`relative overflow-hidden rounded-lg shadow-sm group/img ${className}`}>
           {item.isGeneratingImage && (
             <div className="absolute inset-0 z-20 bg-white/80 flex flex-col items-center justify-center backdrop-blur-sm">
                 <Loader2 className="animate-spin mb-2 text-emerald-600" size={24} />
                 <span className="text-[10px] font-medium text-emerald-800">{isMenuRTL ? 'جاري التوليد...' : 'Regenerating...'}</span>
             </div>
           )}
           <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
           {!item.isGeneratingImage && (
             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-3 no-print">
                <button 
                  onClick={() => onGenerateImage(sIdx, iIdx)}
                  className="p-2 bg-white rounded-full hover:bg-emerald-50 text-emerald-600 shadow-lg transition-transform hover:scale-105"
                  title={tUi.regenerate}
                >
                  <RefreshCw size={18} />
                </button>
                <label htmlFor={`replace-upload-${sIdx}-${iIdx}`} className="p-2 bg-white rounded-full cursor-pointer hover:bg-gray-50 text-gray-700 shadow-lg transition-transform hover:scale-105" title={tUi.uploadPhoto}>
                   <Upload size={18} />
                </label>
                <input 
                  type="file" 
                  id={`replace-upload-${sIdx}-${iIdx}`}
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadImage(sIdx, iIdx, file);
                  }}
                />
             </div>
           )}
        </div>
      );
    }
    return (
      <div className={`relative flex items-center justify-center bg-gray-50/10 border border-current/20 rounded-lg hover:border-emerald-500 transition-all overflow-hidden ${className} no-print group/placeholder`}>
        {item.isGeneratingImage ? (
           <div className="flex flex-col items-center">
             <Loader2 className="animate-spin mb-2 text-emerald-600" size={24} />
             <span className="text-[10px] font-medium text-emerald-800">{isMenuRTL ? 'جاري الإنشاء...' : 'Creating...'}</span>
           </div>
        ) : (
          <div className="flex flex-col gap-2 items-center w-full px-1">
             <div className="text-[10px] opacity-40 mb-1 font-sans">{tUi.addPhoto}</div>
             <div className="flex gap-2 w-full justify-center">
                <button 
                    onClick={() => onGenerateImage(sIdx, iIdx)}
                    className="flex items-center justify-center gap-1 bg-white/90 shadow-sm px-2 py-1 rounded text-[10px] font-medium text-gray-700 hover:text-emerald-600 hover:bg-white transition-all"
                >
                    <Camera size={14} /> <span>AI</span>
                </button>
                <label 
                    htmlFor={`upload-${sIdx}-${iIdx}`}
                    className="flex items-center justify-center gap-1 bg-white/90 shadow-sm px-2 py-1 rounded text-[10px] font-medium text-gray-700 hover:text-emerald-600 cursor-pointer hover:bg-white transition-all"
                >
                    <Upload size={14} /> <span>Up</span>
                </label>
             </div>
             <input 
                type="file" 
                id={`upload-${sIdx}-${iIdx}`}
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadImage(sIdx, iIdx, file);
                }}
             />
          </div>
        )}
      </div>
    );
  };

  const renderDietaryInfo = (item: MenuItem, sIdx: number, iIdx: number, align: 'left' | 'center' | 'right' = 'left') => {
    let alignClass = isMenuRTL ? 'items-start text-right' : 'items-start text-left';
    let inputAlignClass = isMenuRTL ? 'text-right' : 'text-left';

    if (align === 'center') {
      alignClass = 'items-center text-center';
      inputAlignClass = 'text-center';
    } else if (align === 'right') {
      alignClass = isMenuRTL ? 'items-end text-left' : 'items-end text-right';
      inputAlignClass = isMenuRTL ? 'text-left' : 'text-right';
    }

    return (
      <div className={`flex flex-col gap-1 text-[10px] opacity-60 mt-1 w-full ${alignClass}`}>
        <div className={`flex items-center gap-1 w-full max-w-full overflow-hidden ${!branding.showCalories ? 'invisible' : 'visible'}`}>
             <span className="opacity-50 text-[9px] shrink-0">{tMenu.caloriesLabel}</span>
             <input 
                className={`bg-transparent border-b border-dashed border-gray-300 focus:border-indigo-500 focus:outline-none flex-grow px-1 hover:bg-black/5 ${inputAlignClass}`}
                value={item.calories || ''}
                placeholder={tMenu.caloriesPlaceholder}
                onChange={(e) => onUpdateItem(sIdx, iIdx, 'calories', e.target.value)}
             />
        </div>
        
        <div className={`flex items-center gap-1 w-full max-w-full overflow-hidden ${!branding.showAllergens ? 'invisible' : 'visible'}`}>
             <span className="opacity-50 text-[9px] whitespace-nowrap pt-0.5 shrink-0">{tMenu.allergensLabel}</span>
             <input 
                className={`bg-transparent border-b border-dashed border-gray-300 focus:border-indigo-500 focus:outline-none px-1 hover:bg-black/5 flex-grow ${inputAlignClass}`}
                value={item.tags?.join(', ') || ''}
                placeholder={tMenu.allergensPlaceholder}
                onChange={(e) => {
                  const val = e.target.value;
                  const tags = val.split(',').map(t => t.trim()); 
                  onUpdateItem(sIdx, iIdx, 'tags', tags);
                }}
             />
        </div>
      </div>
    );
  };

  const renderTheme1 = (items: PageItem[]) => {
    const dishItems = items.filter(i => i.type === 'dish') as (PageItem & { type: 'dish' })[];
    return (
      <div className="grid grid-cols-2 gap-5 mt-0">
        {dishItems.map((d, idx) => (
          <div key={idx} className="border-4 rounded-2xl p-4 flex flex-col h-full shadow-sm" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--box-color)' }}>
            {renderDishImage(d.item, d.sIdx, d.iIdx, "w-full h-40 mb-2 rounded-lg")}
            <div className="flex justify-between items-start mb-2">
              <textarea 
                className={`font-bold text-lg bg-transparent w-full focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 resize-none overflow-hidden ${fontHeaderClass}`} 
                style={{ color: 'var(--text-color)' }}
                value={d.item.name}
                rows={2}
                onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'name', e.target.value)}
              />
            </div>
            <textarea 
               className={`text-xs opacity-80 leading-tight bg-transparent w-full resize-none focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded mb-2 flex-grow text-gray-700 dark:text-gray-400 ${fontBodyClass}`}
               rows={4}
               value={d.item.description}
               onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'description', e.target.value)}
            />
            {renderDietaryInfo(d.item, d.sIdx, d.iIdx, 'left')}
            <div className={`mt-auto flex pt-2 ${isMenuRTL ? 'justify-start' : 'justify-end'}`}>
               <span className="font-bold text-lg px-2 rounded-md flex items-center" style={{ backgroundColor: 'var(--accent-color)', color: 'white' }}>
                  <input className={`bg-transparent w-24 focus:outline-none text-white ${isMenuRTL ? 'text-left' : 'text-right'}`} value={d.item.price} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'price', e.target.value)} />
                  <span className={isMenuRTL ? 'mr-1' : 'ml-0.5'}>⃁</span>
               </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderTheme2 = (items: PageItem[]) => {
    const dishItems = items.filter(i => i.type === 'dish') as (PageItem & { type: 'dish' })[];
    return (
      <div className="flex flex-col gap-0 mt-1">
        {dishItems.map((d, idx) => (
          <div key={idx} className={`flex gap-4 items-start py-1`}>
             {renderDishImage(d.item, d.sIdx, d.iIdx, "w-32 h-28 rounded-md shadow-sm shrink-0")}
             <div className="flex-grow">
                <div className={`flex items-baseline gap-4 border-b border-dotted pb-1 mb-1`} style={{ borderColor: 'var(--secondary-color)' }}>
                   <input className={`font-bold text-lg bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 flex-1 ${fontHeaderClass}`} style={{ color: 'var(--text-color)' }} value={d.item.name} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'name', e.target.value)} />
                    <div className="flex items-center font-bold shrink-0" style={{ color: 'var(--accent-color)' }}>
                       <input className={`bg-transparent w-16 focus:outline-none ${isMenuRTL ? 'text-left' : 'text-right'}`} value={d.item.price} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'price', e.target.value)} />
                       <span className={isMenuRTL ? 'mr-0.5' : '-ml-0.5'}>⃁</span>
                    </div>
                </div>
                <textarea className={`text-sm opacity-70 bg-transparent w-full resize-none focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded mb-1 text-gray-600 dark:text-gray-400 ${fontBodyClass}`} rows={3} value={d.item.description} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'description', e.target.value)} />
                {renderDietaryInfo(d.item, d.sIdx, d.iIdx, 'left')}
             </div>
          </div>
        ))}
      </div>
    );
  };

  const renderTheme3 = (items: PageItem[]) => {
    const dishItems = items.filter(i => i.type === 'dish') as (PageItem & { type: 'dish' })[];
    return (
      <div className="flex flex-col gap-0 mt-1">
        {dishItems.map((d, idx) => (
          <div key={idx} className="flex flex-col relative w-full py-2">
             <div className={`flex gap-4 items-start w-full mb-1`}>
                {renderDishImage(d.item, d.sIdx, d.iIdx, "w-48 h-28 rounded-lg border-2 border-double flex-shrink-0")}
                <div className={`flex flex-col pt-1 w-full items-start`}>
                  <input 
                    className={`font-bold text-xl bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 border-b-2 w-full text-start ${fontHeaderClass}`} 
                    style={{ color: 'var(--text-color)', borderColor: 'var(--accent-color)' }} 
                    value={d.item.name} 
                    onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'name', e.target.value)} 
                  />
                  <div className="w-full">
                    {renderDietaryInfo(d.item, d.sIdx, d.iIdx, 'left')}
                  </div>
                  <div className={`flex items-center gap-0.5 font-bold text-lg mt-1 opacity-70`} style={{ color: 'var(--text-color)' }}>
                    <input className={`bg-transparent w-16 focus:outline-none text-start`} value={d.item.price} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'price', e.target.value)} />
                    <span className={isMenuRTL ? 'mr-0' : '-ml-1.5'}>⃁</span>
                  </div>
                </div>
             </div>
             <textarea 
               className={`text-sm italic opacity-80 bg-transparent w-full resize-none focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded text-start mb-1 text-gray-700 dark:text-gray-400 ${fontBodyClass}`} 
               rows={2} 
               value={d.item.description} 
               onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'description', e.target.value)} 
             />
          </div>
        ))}
      </div>
    );
  };

  const renderTheme4 = (items: PageItem[]) => {
    const dishItems = items.filter(i => i.type === 'dish') as (PageItem & { type: 'dish' })[];
    return (
      <div className="flex flex-col gap-0 mt-1">
        {dishItems.map((d, idx) => (
          <div key={idx} className={`flex items-center gap-6 py-4 border-b`} style={{ borderColor: 'var(--secondary-color)' }}>
             <div className="flex-grow flex flex-col justify-center">
                <input className={`font-light uppercase tracking-widest text-xl bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 mb-2 ${fontHeaderClass}`} style={{ color: 'var(--text-color)' }} value={d.item.name} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'name', e.target.value)} />
                <textarea className={`text-sm opacity-60 bg-transparent w-full resize-none focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded mb-1 text-gray-500 dark:text-gray-400 ${fontBodyClass}`} rows={2} value={d.item.description} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'description', e.target.value)} />
                <div className="mb-2 flex justify-start w-full">{renderDietaryInfo(d.item, d.sIdx, d.iIdx, 'left')}</div>
                <div className={`text-xl font-medium flex items-center gap-0.5 justify-start`} style={{ color: 'var(--accent-color)' }}>
                   <input className={`bg-transparent w-16 focus:outline-none shrink-0 ${isMenuRTL ? 'text-right' : 'text-left'}`} value={d.item.price} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'price', e.target.value)} />
                   <span className={isMenuRTL ? 'mr-0' : '-ml-1.5'}>⃁</span>
                </div>
             </div>
          </div>
        ))}
      </div>
    );
  };

  const renderTheme5 = (items: PageItem[]) => {
    const dishItems = items.filter(i => i.type === 'dish') as (PageItem & { type: 'dish' })[];
    return (
      <div className="flex flex-col gap-6 mt-2 items-center">
        {dishItems.map((d, idx) => (
          <div key={idx} className="flex flex-col items-center text-center w-4/5">
             <div className="flex flex-col items-center w-full">
                <input className={`text-2xl tracking-widest bg-transparent text-center focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 w-full mb-1 uppercase ${fontHeaderClass}`} style={{ color: 'var(--text-color)' }} value={d.item.name} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'name', e.target.value)} />
                <div className="w-8 h-[1px] mb-2 opacity-50" style={{ backgroundColor: 'var(--accent-color)' }}></div>
                <textarea className={`italic text-sm opacity-70 bg-transparent w-full resize-none focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded text-center mb-1 text-gray-700 dark:text-gray-400 ${fontBodyClass}`} rows={2} value={d.item.description} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'description', e.target.value)} />
                <div className="w-full flex justify-center">{renderDietaryInfo(d.item, d.sIdx, d.iIdx, 'center')}</div>
                <div className={`text-lg mt-1 opacity-90 flex justify-center items-center gap-0.5 ${fontHeaderClass}`} style={{ color: 'var(--text-color)' }}>
                   <input className={`bg-transparent w-16 focus:outline-none ${isMenuRTL ? 'text-left' : 'text-right'}`} value={d.item.price} onChange={(e) => onUpdateItem(d.sIdx, d.iIdx, 'price', e.target.value)} />
                   <span className={isMenuRTL ? 'mr-1' : '-ml-0.5'}>⃁</span>
                </div>
             </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col items-center py-8 bg-gray-200 dark:bg-slate-900 print:bg-white print:p-0 print:w-full h-full overflow-y-auto overflow-x-hidden transition-colors duration-300 print:overflow-visible print:block">
      {/* Navigation Bar */}
      <div 
        className={`flex items-center justify-between w-[210mm] mb-6 no-print px-4`}
        dir={isUiRTL ? 'rtl' : 'ltr'}
      >
        <button 
          onClick={handlePrev} 
          disabled={activePageIndex === 0} 
          className={`flex items-center px-4 py-2 bg-white dark:bg-slate-800 rounded-lg shadow-md transition-all ${activePageIndex === 0 ? 'opacity-30 cursor-not-allowed text-slate-400' : 'text-[#007846] dark:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:shadow-emerald-900/10 active:scale-95 border-2 border-transparent hover:border-emerald-200 dark:hover:border-emerald-800'}`}
        >
          <ChevronLeft size={18} className={isUiRTL ? 'ms-2 rotate-180' : 'me-2'} /> 
          <span className="font-bold">{tUi.prev}</span>
        </button>

        <div className="flex flex-col items-center">
          <span className="font-bold text-slate-600 dark:text-slate-300">
            {activePageIndex === 0 ? tUi.coverPage : `${tUi.page} ${activePageIndex} ${tUi.of} ${pages.length - 1}`}
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">{tUi.theme}: {(tUi.layoutLabels as any)[request.starRating]}</span>
        </div>

        <button 
          onClick={handleNext} 
          disabled={activePageIndex === pages.length - 1} 
          className={`flex items-center px-4 py-2 bg-white dark:bg-slate-800 rounded-lg shadow-md transition-all ${activePageIndex === pages.length - 1 ? 'opacity-30 cursor-not-allowed text-slate-400' : 'text-[#007846] dark:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:shadow-emerald-900/10 active:scale-95 border-2 border-transparent hover:border-emerald-200 dark:hover:border-emerald-800'}`}
        >
          <span className="font-bold">{tUi.next}</span> 
          <ChevronRight size={18} className={isUiRTL ? 'ms-2 rotate-180' : 'me-2'} />
        </button>
      </div>

      <div className="print:w-full print:block">
        {pages.map((pageItems, pIdx) => {
          const headerItem = pageItems.find(p => p.type === 'header') as { type: 'header', title: string, sIdx: number } | undefined;
          const isCoverPage = pIdx === 0;

          return (
            <div key={pIdx} className={`w-[210mm] h-[297mm] shadow-2xl print:shadow-none mx-auto relative overflow-hidden transition-all duration-300 mb-8 print:mb-0 ${pIdx !== activePageIndex ? 'hidden print:block' : 'block'} ${fontBodyClass} ${isMenuRTL ? 'rtl font-arabic' : 'ltr'} print-page-break`} style={{ ...containerStyle, backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }} dir={isMenuRTL ? 'rtl' : 'ltr'}>
              <div className={`h-full w-full p-12 flex flex-col relative z-10`}>
                {(request.starRating === 2) && (<div className={`absolute top-0 bottom-0 border-l border-dashed pointer-events-none opacity-20 ${isMenuRTL ? 'right-8 border-r border-l-0' : 'left-8 border-l border-r-0'}`} style={{ borderColor: 'var(--secondary-color)' }}></div>)}
                {isCoverPage && (
                   <div className="flex-grow flex flex-col items-center justify-center text-center">
                      <div className="relative group/logo mb-8 no-print">
                        {branding.logoUrl ? (
                          <div className="relative inline-block group">
                             <img src={branding.logoUrl} alt="Logo" className="h-40 w-auto object-contain" />
                             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-4 rounded-lg">
                                <label className="p-3 bg-white rounded-full cursor-pointer hover:bg-indigo-50 text-indigo-600 shadow-xl transition-transform hover:scale-110" title={tUi.logoChange}>
                                   <RefreshCw size={24} />
                                   <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                                </label>
                                <button onClick={handleRemoveLogo} className="p-3 bg-white rounded-full hover:bg-red-50 text-red-600 shadow-xl transition-transform hover:scale-110" title={tUi.logoDelete}><Trash2 size={24} /></button>
                             </div>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center w-40 h-40 border-4 border-dashed rounded-2xl cursor-pointer hover:border-emerald-500 hover:bg-white/50 transition-all group/empty-logo" style={{ borderColor: 'var(--secondary-color)', opacity: 0.6 }}>
                              <Plus size={32} className="mb-2 text-current" />
                              <span className="text-xs font-bold uppercase tracking-widest">{tMenu.addLogo}</span>
                              <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                          </label>
                        )}
                      </div>
                      {branding.logoUrl && (<img src={branding.logoUrl} alt="Logo" className="hidden print:block h-40 w-auto mb-8 mx-auto object-contain" />)}
                      <h1 className={`text-6xl md:text-7xl font-bold tracking-tight mb-6 ${fontHeaderClass}`} style={{ color: 'var(--text-color)' }}>{branding.restaurantName}</h1>
                      <div className={`w-32 h-1 mb-8 opacity-50`} style={{ backgroundColor: 'var(--accent-color)' }}></div>
                      <textarea className={`text-3xl uppercase tracking-widest bg-transparent w-full focus:outline-none rounded text-center mb-2 resize-none overflow-hidden ${fontHeaderClass}`} style={{ color: 'var(--secondary-color)' }} value={data.title} rows={2} onChange={(e) => onUpdateHeader('title', e.target.value)} />
                      <textarea className={`text-xl italic opacity-70 bg-transparent w-full focus:outline-none rounded text-center resize-none overflow-hidden ${fontBodyClass}`} value={data.tagline} rows={2} onChange={(e) => onUpdateHeader('tagline', e.target.value)} />
                   </div>
                )}
                {!isCoverPage && (
                  <div className={`flex justify-between items-center mb-2 border-b pb-2 opacity-30`} style={{ borderColor: 'var(--secondary-color)' }}>
                     <input
                       className={`font-bold text-sm bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 ${fontBodyClass}`}
                       style={{ color: 'var(--text-color)' }}
                       value={branding.restaurantName}
                       onChange={(e) => onBrandingChange?.({ ...branding, restaurantName: e.target.value })}
                     />
                     <input
                       className={`text-xs bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 text-right ${fontBodyClass}`}
                       value={data.title}
                       onChange={(e) => onUpdateHeader('title', e.target.value)}
                     />
                  </div>
                )}
                {!isCoverPage && headerItem && (
                   <div className={`mt-1 mb-1 ${request.starRating === 5 ? 'text-center' : (isMenuRTL ? 'text-right' : 'text-left')}`}>
                       <input className={`text-3xl font-bold bg-transparent w-full focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 uppercase tracking-wider ${fontHeaderClass} ${request.starRating === 5 ? 'text-center' : (isMenuRTL ? 'text-right' : 'text-left')}`} style={{ color: 'var(--accent-color)' }} value={headerItem.title} onChange={(e) => onUpdateSectionTitle(headerItem.sIdx, e.target.value)} />
                   </div>
                )}
                {!isCoverPage && (
                  <div className="flex-grow">
                    {request.starRating === 1 && renderTheme1(pageItems)}
                    {request.starRating === 2 && renderTheme2(pageItems)}
                    {request.starRating === 3 && renderTheme3(pageItems)}
                    {request.starRating === 4 && renderTheme4(pageItems)}
                    {request.starRating === 5 && renderTheme5(pageItems)}
                  </div>
                )}
                {!isCoverPage && (
                  <footer className={`mt-auto pt-6 text-center text-[10px] opacity-40 border-t ${fontBodyClass}`} style={{ borderColor: 'var(--secondary-color)' }}>
                    <div className={`flex justify-between items-center`}>
                       <div className="flex items-center">
                         <input
                           className="bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 w-16"
                           value={branding.footerLeftText || (isMenuRTL ? tMenu.page : 'Page')}
                           placeholder={isMenuRTL ? tMenu.page : 'Page'}
                           onChange={(e) => onBrandingChange?.({ ...branding, footerLeftText: e.target.value })}
                         />
                         <span>{pIdx}</span>
                       </div>
                       <input
                         className="font-semibold uppercase tracking-widest bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 text-center"
                         style={{ color: 'var(--text-color)' }}
                         value={branding.restaurantName}
                         onChange={(e) => onBrandingChange?.({ ...branding, restaurantName: e.target.value })}
                       />
                       <input
                         className="bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded px-1 text-right w-28"
                         value={branding.footerRightText || (isMenuRTL ? tMenu.arabicPricesFull : tMenu.pricesInSarFull)}
                         placeholder={isMenuRTL ? tMenu.arabicPricesFull : tMenu.pricesInSarFull}
                         onChange={(e) => onBrandingChange?.({ ...branding, footerRightText: e.target.value })}
                       />
                    </div>
                  </footer>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
