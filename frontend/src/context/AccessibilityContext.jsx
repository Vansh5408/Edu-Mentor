import React, { createContext, useContext, useState, useEffect } from 'react';

const AccessibilityContext = createContext();

export const useAccessibility = () => useContext(AccessibilityContext);

export const AccessibilityProvider = ({ children }) => {
  const [highContrast, setHighContrast] = useState(false);
  const [fontSize, setFontSize] = useState('medium'); 
  const [reducedMotion, setReducedMotion] = useState(false);

  
  useEffect(() => {
    const saved = localStorage.getItem('accessibilityPrefs');
    if (saved) {
      try {
        const prefs = JSON.parse(saved);
        if (prefs && typeof prefs === 'object') {
          setHighContrast(Boolean(prefs.highContrast));
          if (['small', 'medium', 'large', 'xlarge'].includes(prefs.fontSize)) {
            setFontSize(prefs.fontSize);
          }
          setReducedMotion(Boolean(prefs.reducedMotion));
        }
      } catch {
        localStorage.removeItem('accessibilityPrefs');
      }
    }
  }, []);

  
  useEffect(() => {
    const root = document.documentElement;
    
    
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    
    const sizeMap = {
      small: '14px',
      medium: '16px',
      large: '20px',
      xlarge: '24px'
    };
    root.style.fontSize = sizeMap[fontSize];

    
    if (reducedMotion) {
      root.classList.add('reduced-motion');
      
    } else {
      root.classList.remove('reduced-motion');
    }

    
    localStorage.setItem('accessibilityPrefs', JSON.stringify({ highContrast, fontSize, reducedMotion }));

  }, [highContrast, fontSize, reducedMotion]);

  return (
    <AccessibilityContext.Provider value={{
      highContrast,
      setHighContrast,
      fontSize,
      setFontSize,
      reducedMotion,
      setReducedMotion
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
};
