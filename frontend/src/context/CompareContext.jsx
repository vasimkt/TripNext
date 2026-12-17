import { createContext, useContext, useState } from 'react';

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const toggleCompare = (pkgId) => {
    setSelectedIds((prev) => {
      if (prev.includes(pkgId)) return prev.filter((id) => id !== pkgId);
      if (prev.length >= 4) return [...prev.slice(1), pkgId];
      return [...prev, pkgId];
    });
  };

  const clearCompare = () => {
    setSelectedIds([]);
    setCompareOpen(false);
  };

  return (
    <CompareContext.Provider
      value={{
        selectedIds,
        compareOpen,
        setCompareOpen,
        toggleCompare,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
