import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
  const { i18n, t } = useTranslation();
  const [availableLanguages, setAvailableLanguages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    
    const fetchLanguages = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
        const res = await axios.get(`${API_URL}/i18n/languages`);
        setAvailableLanguages(res.data.data);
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
