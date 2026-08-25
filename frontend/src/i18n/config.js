import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import axios from 'axios';



const loadTranslations = async (language) => {
  try {
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    const response = await axios.get(`${API_URL}/i18n/translations/${language}?module=common`);
    return response.data;
  } catch (error) {
    console.error(`Failed to load translations for ${language}`, error);
    return {};
  }
};

const customBackend = {
  type: 'backend',
  read: (language, namespace, callback) => {
    loadTranslations(language).then(translations => {
      callback(null, translations);
    }).catch(error => {
      callback(error, false);
    });
  }
};

i18n
  .use(customBackend)
  .use(initReactI18next)
  .init({
    lng: 'en', 
    fallbackLng: 'en',
    ns: ['common'],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false 
    },
    react: {
      useSuspense: false 
    }
  });

export default i18n;
