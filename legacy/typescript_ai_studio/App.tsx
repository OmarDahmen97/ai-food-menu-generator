
import React, { useState, useEffect } from 'react';
import { MenuForm } from './components/MenuForm';
import { MenuPreview } from './components/MenuPreview';
import { ThemeEditor } from './components/ThemeEditor';
import { generateMenuContent, generateDishImage } from './services/geminiService';
import { DEFAULT_REQUEST, DEFAULT_BRANDING } from './constants';
import { MenuRequest, GeneratedMenuData, BrandingConfig, MenuItem, Language } from './types';
import { ChefHat, Globe, Moon, Sun } from 'lucide-react';
import { translations } from './translations';

const App: React.FC = () => {
  const [step, setStep] = useState<number>(0); 
  const [uiLang, setUiLang] = useState<Language>('en');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [request, setRequest] = useState<MenuRequest>(DEFAULT_REQUEST);
  const [branding, setBranding] = useState<BrandingConfig>(DEFAULT_BRANDING);
  const [menuData, setMenuData] = useState<GeneratedMenuData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const t = translations[uiLang];
  const isUiRTL = uiLang === 'ar';

  // Apply dark mode class to body/html
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleGenerate = async () => {
    setStep(1);
    setError(null);
    try {
      const finalName = branding.restaurantName.trim() || (uiLang === 'ar' ? "فندق الضيافة" : "Al Diyafa Hotel");
      const data = await generateMenuContent(request, finalName);
      setMenuData(data);
      setStep(2);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong.");
      setStep(0);
    }
  };

  const handleExport = () => {
    window.print();
  };

  const handleGenerateImage = async (sectionIndex: number, itemIndex: number) => {
    if (!menuData) return;
    const newData = { ...menuData };
    const item = newData.sections[sectionIndex].items[itemIndex];
    item.isGeneratingImage = true;
    setMenuData(newData);

    try {
      const imageUrl = await generateDishImage(item.name, item.visualDescription || item.description);
      const updatedData = { ...menuData };
      updatedData.sections[sectionIndex].items[itemIndex].imageUrl = imageUrl;
      updatedData.sections[sectionIndex].items[itemIndex].isGeneratingImage = false;
      setMenuData(updatedData);
    } catch (err) {
      console.error("Failed to generate image", err);
      const errorData = { ...menuData };
      errorData.sections[sectionIndex].items[itemIndex].isGeneratingImage = false;
      setMenuData(errorData);
      alert("Failed to generate image.");
    }
  };

  const handleUploadImage = (sectionIndex: number, itemIndex: number, file: File) => {
    if (!menuData) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const updatedData = { ...menuData };
      updatedData.sections[sectionIndex].items[itemIndex].imageUrl = result;
      setMenuData(updatedData);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateItem = (sectionIndex: number, itemIndex: number, field: keyof MenuItem, value: any) => {
    if (!menuData) return;
    const updatedData = { ...menuData };
    // @ts-ignore
    updatedData.sections[sectionIndex].items[itemIndex][field] = value;
    setMenuData(updatedData);
  };

  const handleUpdateSectionTitle = (sectionIndex: number, value: string) => {
    if (!menuData) return;
    const updatedData = { ...menuData };
    updatedData.sections[sectionIndex].title = value;
    setMenuData(updatedData);
  };

  const handleUpdateHeader = (field: 'title' | 'tagline', value: string) => {
     if (!menuData) return;
     setMenuData({ ...menuData, [field]: value });
  };

  const toggleUiLang = () => {
    setUiLang(prev => prev === 'en' ? 'ar' : 'en');
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300 ${isUiRTL ? 'font-arabic' : ''} print:block print:min-h-0 print:bg-white`} dir={isUiRTL ? 'rtl' : 'ltr'}>
      
      <nav className={`bg-white dark:bg-slate-900 border-b border-[#E6E6E6] dark:border-slate-800 px-6 py-4 flex justify-between items-center shadow-sm no-print sticky top-0 z-[100]`}>
        <div className={`flex items-center gap-2 text-[#007846] dark:text-emerald-500`}>
          <ChefHat className="h-6 w-6" />
          <span className="font-bold text-xl tracking-tight text-[#003232] dark:text-white">{t.appName}</span>
        </div>
        
        <div className={`flex items-center gap-4 md:gap-6`}>
          <div className="text-sm text-[#4A4F53] dark:text-slate-400 hidden md:block">
            {t.appSubtitle}
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-full border border-[#E6E6E6] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-[#4A4F53] dark:text-slate-300"
              title={isDarkMode ? t.lightMode : t.darkMode}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button 
              onClick={toggleUiLang}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#E6E6E6] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-sm font-semibold"
            >
              <Globe size={16} />
              {uiLang === 'en' ? 'العربية' : 'English'}
            </button>
          </div>
        </div>
      </nav>

      <main className={`flex-grow flex flex-col md:flex-row h-full overflow-hidden relative print:block print:h-auto print:overflow-visible`}>
        
        {step === 0 && (
          <div className="w-full p-6 md:p-12 overflow-y-auto">
             <div className="max-w-4xl mx-auto text-center mb-10">
               <h1 className="text-4xl md:text-5xl font-extrabold text-[#003232] dark:text-white mb-4 tracking-tight leading-tight">
                 {isUiRTL ? (
                   <>أنشئ <span className="text-[#007846] dark:text-emerald-500">{t.heroHighlight}</span> في دقائق</>
                 ) : (
                   <>Create <span className="text-[#007846] dark:text-emerald-500">{t.heroHighlight}</span> in Minutes</>
                 )}
               </h1>
               <p className="text-lg text-[#4A4F53] dark:text-slate-400 max-w-2xl mx-auto">
                 {t.heroDesc}
               </p>
             </div>
             
             {error && (
               <div className="max-w-3xl mx-auto mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg">
                 {error}
               </div>
             )}

             <MenuForm 
               request={request} 
               onChange={setRequest} 
               branding={branding}
               onBrandingChange={setBranding}
               onSubmit={handleGenerate} 
               isGenerating={false} 
               uiLang={uiLang}
             />
          </div>
        )}

        {step === 1 && (
           <div className="w-full flex items-center justify-center p-12">
             <div className="text-center">
                <MenuForm 
                  request={request} 
                  onChange={()=>{}} 
                  branding={branding}
                  onBrandingChange={()=>{}}
                  onSubmit={()=>{}} 
                  isGenerating={true} 
                  uiLang={uiLang}
                />
             </div>
           </div>
        )}

        {step === 2 && menuData && (
          <>
            <ThemeEditor 
              branding={branding}
              currentStarRating={request.starRating}
              onBrandingChange={setBranding}
              onStarRatingChange={(s) => setRequest({...request, starRating: s})}
              onExport={handleExport}
              onBack={() => setStep(0)}
              uiLang={uiLang}
            />
            <div className="flex-grow bg-slate-100 dark:bg-slate-900/50 overflow-hidden relative print:block print:bg-white print:overflow-visible">
              <MenuPreview 
                data={menuData} 
                branding={branding} 
                request={request}
                onGenerateImage={handleGenerateImage}
                onUploadImage={handleUploadImage}
                onUpdateItem={handleUpdateItem}
                onUpdateSectionTitle={handleUpdateSectionTitle}
                onUpdateHeader={handleUpdateHeader}
                onBrandingChange={setBranding}
                uiLang={uiLang}
              />
            </div>
          </>
        )}

      </main>
    </div>
  );
};

export default App;
