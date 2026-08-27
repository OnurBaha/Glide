import { useState, useMemo } from 'react';

export function useSearch(items = [], searchKeys = ['name', 'title']) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    if (!searchQuery || !searchQuery.trim()) return items;
    const query = searchQuery.toLowerCase().trim();

    return items.filter((item) => {
      return searchKeys.some((key) => {
        const val = item[key];
        if (!val) return false;
        return String(val).toLowerCase().includes(query);
      });
    });
  }, [items, searchQuery, searchKeys]);

  return {
    searchQuery,
    setSearchQuery,
    filteredItems
  };
}
