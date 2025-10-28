"use client";

import { createContext, useContext, useState, ReactNode } from 'react';
import { API } from '../lib/api';

interface SearchResult {
  products: any[];
  courses: any[];
}

interface SearchContextType {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: SearchResult;
  loading: boolean;
  performSearch: (query: string) => Promise<void>;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const SearchProvider = ({ children }: { children: ReactNode }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult>({ products: [], courses: [] });
  const [loading, setLoading] = useState(false);

  const performSearch = async (query: string) => {
    if (!query) {
      setSearchResults({ products: [], courses: [] });
      return;
    }
    setLoading(true);
    try {
      const res = await API.get(`/search?q=${encodeURIComponent(query)}`);
      setSearchResults(res.data);
    } catch (error) {
      console.error("Search failed:", error);
      setSearchResults({ products: [], courses: [] });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SearchContext.Provider value={{ searchQuery, setSearchQuery, searchResults, loading, performSearch }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};