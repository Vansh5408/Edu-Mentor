import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import apiClient from '../services/apiClient';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
  const { i18n, t } = useTranslation();
  const [availableLanguages, setAvailableLanguages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    
    const fetchLanguages = async () => {
      try {
        const res = await apiClient.get('/i18n/languages');
        setAvailableLanguages(Array.isArray(res?.data?.data) ? res.data.data : []);
      } catch (error) {
        console.error("Failed to load languages:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLanguages();
  }, []);

  const changeLanguage = async (langCode) => {
    await i18n.changeLanguage(langCode);
    localStorage.setItem('preferredLanguage', langCode);
    
    
    const lang = availableLanguages.find(l => l.code === langCode);
    if (lang) {
      document.documentElement.dir = lang.direction || 'ltr';
      document.documentElement.lang = langCode;
    }
  };

  return (
    <LanguageContext.Provider value={{
      currentLanguage: i18n.language,
      availableLanguages,
      changeLanguage,
      t,
      loading
    }}>
      {children}
    </LanguageContext.Provider>
  );
};
