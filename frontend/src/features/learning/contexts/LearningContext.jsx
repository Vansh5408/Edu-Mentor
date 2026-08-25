import React, { createContext, useContext, useState } from 'react';

const LearningContext = createContext(null);

export const LearningProvider = ({ children }) => {
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    difficulty: 'All', 
    language: 'All',   
  });

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ difficulty: 'All', language: 'All' });
    setSearchQuery('');
  };

  return (
    <LearningContext.Provider 
      value={{ 
        selectedClass, setSelectedClass,
        selectedSubject, setSelectedSubject,
        searchQuery, setSearchQuery,
        filters, updateFilter, clearFilters
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export const useLearning = () => {
  const context = useContext(LearningContext);
  if (!context) throw new Error('useLearning must be used within LearningProvider');
  return context;
};
