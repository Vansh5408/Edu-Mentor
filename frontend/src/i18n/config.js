import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import axios from 'axios';
import { API_BASE_URL } from '../services/apiClient';



const loadTranslations = async (language) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/i18n/translations/${encodeURIComponent(language)}?module=common`,
      { timeout: 10000 }
    );
    const payload = response.data?.data ?? response.data;
    return payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
  } catch (error) {
    console.warn(`Failed to load translations for ${language}:`, error?.message || error);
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
