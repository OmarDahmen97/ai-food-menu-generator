import React from 'react';
import { CuisineType, SaudiRegion, MenuRequest, StarRating, BrandingConfig, Language, MealCategory } from '../types';
import { ChefHat, Globe, MapPin, Star, Utensils, Building2, Languages } from 'lucide-react';
import { translations } from '../translations';

interface MenuFormProps {
  request: MenuRequest;
  onChange: (req: MenuRequest) => void;
  branding: BrandingConfig;
  onBrandingChange: (b: BrandingConfig) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  uiLang: Language;
}

export const MenuForm: React.FC<MenuFormProps> = ({ request, onChange, branding, onBrandingChange, onSubmit, isGenerating, uiLang }) => {
  const t = translations[uiLang];
  const isRTL = uiLang === 'ar';

  const updateField = <K extends keyof MenuRequest>(field: K, value: MenuRequest[K]) => {
    onChange({ ...request, [field]: value });
  };

  const toggleCuisine = (cuisine: CuisineType) => {
    const current = request.cuisines;
    const updated = current.includes(cuisine)
      ? current.filter(c => c !== cuisine)
      : [...current, cuisine];
    if (updated.length > 0) updateField('cuisines', updated);
  };

  const handleCategoryChange = (key: string, field: 'selected' | 'count', value: any) => {
    const updatedCats = { ...request.categories };
    if (field === 'count') {
      // Strictly enforce min 1 and max 10
      const count = Math.min(10, Math.max(1, parseInt(value) || 1));
      updatedCats[key] = { ...updatedCats[key], count };
    } else {
      updatedCats[key] = { ...updatedCats[key], [field]: value };
    }
    updateField('categories', updatedCats);
  };

  return (
    <div className={`rounded-2xl shadow-xl border border-[#E6E6E6] dark:border-slate-800 max-w-4xl mx-auto bg-white dark:bg-slate-900 transition-colors duration-300`}>
      <div className="p-6 md:p-8">
        <div className={`flex items-center gap-3 mb-6`}>
          <div className="p-3 rounded-full text-white shrink-0 bg-[#007846] dark:bg-emerald-600">
            <ChefHat size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#003232] dark:text-white">{t.chefConfig}</h2>
            <p className="text-sm opacity-80 dark:text-slate-400">{t.chefConfigDesc}</p>
          </div>
        </div>

        <div className="mb-8">
          <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-slate-200`}>
             <Building2 size={16} /> {t.facilityName}
          </label>
          <input 
            type="text"
            value={branding.restaurantName}
            onChange={(e) => onBrandingChange({ ...branding, restaurantName: e.target.value })}
            className={`w-full p-3 border rounded-lg focus:ring-2 outline-none text-lg font-medium bg-white dark:bg-slate-800 border-[#E6E6E6] dark:border-slate-700 text-[#003232] dark:text-white focus:ring-[#007846] dark:focus:ring-emerald-500`}
            placeholder={t.facilityPlaceholder}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
               <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-slate-200`}>
                <Star size={16} className="text-[#003232] dark:text-emerald-500" /> {t.starRating}
              </label>
              <div className={`flex items-center gap-2`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => updateField('starRating', star as StarRating)}
                    className={`p-2 rounded-lg transition-all ${request.starRating >= star ? 'bg-[#007846] dark:bg-emerald-600 text-white' : 'bg-[#E6E6E6] dark:bg-slate-800 text-slate-500'}`}
                  >
                    <Star fill={request.starRating >= star ? "currentColor" : "none"} size={28} />
                  </button>
                ))}
                <span className={`text-sm font-medium ${isRTL ? 'mr-2' : 'ml-2'} text-[#4A4F53] dark:text-slate-400`}>
                  {(t.starLabels as any)[request.starRating]}
                </span>
              </div>
            </div>

            <div>
              <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-slate-200`}>
                <MapPin size={16} /> {t.region}
              </label>
              <select 
                className={`w-full p-3 border rounded-lg focus:ring-2 outline-none bg-white dark:bg-slate-800 border-[#E6E6E6] dark:border-slate-700 text-[#003232] dark:text-white focus:ring-[#007846] dark:focus:ring-emerald-500`}
                value={request.region}
                onChange={(e) => updateField('region', e.target.value as SaudiRegion)}
              >
                {Object.values(SaudiRegion).map(r => (
                  <option key={r} value={r}>
                    {(t.regionLabels as any)[r] || r}
                  </option>
                ))}
              </select>
            </div>

             <div>
              <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-slate-200`}>
                <Globe size={16} /> {t.cuisinesTitle}
              </label>
              <div className={`flex flex-wrap gap-2`}>
                {Object.values(CuisineType).map((c) => {
                  const isActive = request.cuisines.includes(c);
                  return (
                    <button
                      key={c}
                      onClick={() => toggleCuisine(c)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                        isActive 
                        ? 'bg-[#007846] dark:bg-emerald-600 border-[#007846] dark:border-emerald-600 text-white shadow-md' 
                        : 'bg-slate-50 dark:bg-slate-800 border-[#E6E6E6] dark:border-slate-700 text-[#4A4F53] dark:text-slate-400 hover:border-slate-400'
                      }`}
                    >
                      {(t.cuisineLabels as any)[c] || c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 text-[#003232] dark:text-slate-200`}>
                <Languages size={16} /> {t.menuLanguage}
              </label>
              <div className={`flex p-1 rounded-lg border gap-1 shadow-sm bg-slate-50 dark:bg-slate-800 border-[#E6E6E6] dark:border-slate-700`}>
                {(['en', 'ar'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => updateField('language', lang)}
                    className={`flex-1 py-2.5 rounded-md text-xs font-bold transition-all uppercase tracking-wider ${
                      request.language === lang 
                      ? 'bg-[#007846] dark:bg-emerald-600 text-white shadow-sm' 
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {lang === 'en' ? t.langEn : t.langAr}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl border bg-slate-50 dark:bg-slate-950 border-[#E6E6E6] dark:border-slate-800">
            <label className={`block text-sm font-semibold mb-4 flex items-center gap-2 text-[#003232] dark:text-slate-200`}>
              <Utensils size={16} /> {t.sectionsTitle}
            </label>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {Object.entries(request.categories).map(([key, rawVal]) => {
                const config = rawVal as { selected: boolean; count: number };
                const translatedCategory = (t.categoryLabels as any)[key] || key;
                return (
                  <div key={key} className={`flex items-center justify-between p-3 rounded-lg shadow-sm border bg-white dark:bg-slate-800 border-[#E6E6E6] dark:border-slate-700 group category-item-group transition-all duration-200`}>
                    <label className={`flex items-center gap-3 cursor-pointer flex-grow`}>
                      <input 
                        type="checkbox" 
                        checked={config.selected}
                        onChange={(e) => handleCategoryChange(key, 'selected', e.target.checked)}
                        className={`w-5 h-5 rounded focus:ring-2 appearance-none border border-gray-300 dark:border-slate-600 bg-center bg-no-repeat bg-[length:70%] ${
                          config.selected ? 'bg-[#007846] border-[#007846]' : 'bg-slate-100 dark:bg-slate-700'
                        }`}
                        style={{ 
                          backgroundImage: config.selected ? "url(\"data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z'/%3e%3c/svg%3e\")" : "none",
                        } as React.CSSProperties}
                      />
                      <span className={`text-sm font-medium ${config.selected ? 'text-[#003232] dark:text-white' : 'text-slate-400 dark:text-slate-600'}`}>
                        {translatedCategory}
                      </span>
                    </label>
                    
                    {config.selected && (
                      <div className={`flex items-center gap-2 ${isRTL ? 'mr-4' : 'ml-4'}`}>
                        <span className="text-xs opacity-60 dark:text-slate-500">{t.itemCount}</span>
                        <input 
                          type="number" 
                          min="1" 
                          max="10"
                          value={config.count}
                          onChange={(e) => handleCategoryChange(key, 'count', e.target.value)}
                          className="w-16 p-1 text-center border rounded text-sm outline-none focus:ring-2 bg-white dark:bg-slate-900 border-[#E6E6E6] dark:border-slate-700 text-[#003232] dark:text-white focus:ring-[#007846] dark:focus:ring-emerald-500 transition-colors"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-10">
          <button
            onClick={onSubmit}
            disabled={isGenerating}
            className="w-full font-bold py-4 rounded-xl shadow-lg transform transition active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-white bg-[#007846] dark:bg-emerald-600 hover:bg-[#005f37] dark:hover:bg-emerald-700 shadow-emerald-900/10"
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t.chefsThinking}
              </>
            ) : (
              <>{t.createMenu}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
