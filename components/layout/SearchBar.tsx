'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { FiSearch, FiX } from 'react-icons/fi';

const SEARCH_CATEGORIES = [
  { label: 'All Products', value: '' },
  { label: 'Clothes', value: 'clothes' },
  { label: 'Crafts', value: 'crafts' },
];

interface SearchSuggestion {
  label: string;
  category: string;
  categoryValue: string;
}

interface SearchBarProps {
  variant?: 'desktop' | 'mobile';
}

export default function SearchBar({ variant = 'desktop' }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const isMobile = variant === 'mobile';

  // Build quick suggestions from the query
  useEffect(() => {
    const q = query.trim();
    if (q.length < 1) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    const built = SEARCH_CATEGORIES.map((cat) => ({
      label: `Search for "${q}" in ${cat.label}`,
      category: cat.label,
      categoryValue: cat.value,
    }));
    setSuggestions(built);
    setShowDropdown(true);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
        if (!query) setIsExpanded(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [query]);

  const handleExpand = () => {
    setIsExpanded(true);
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
  };

  const handleClose = () => {
    setShowDropdown(false);
    setQuery('');
    setIsExpanded(false);
  };

  const handleSearch = useCallback(
    (q: string, category: string) => {
      if (!q.trim()) return;
      const params = new URLSearchParams({ q: q.trim() });
      if (category) params.set('category', category);
      router.push(`/products?search=${encodeURIComponent(q.trim())}${category ? `&category=${category}` : ''}`);
      setShowDropdown(false);
      setQuery('');
      setIsExpanded(false);
    },
    [router]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch(query, '');
    if (e.key === 'Escape') handleClose();
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
    inputRef.current?.focus({ preventScroll: true });
  };

  // Mobile search bar renders full-width fixed overlay when expanded so it never overflows or shifts layout
  if (isMobile) {
    return (
      <div ref={containerRef} className="relative flex items-center">
        <button
          type="button"
          onClick={handleExpand}
          aria-label="Open search"
          className="p-2 rounded-xl text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-colors"
        >
          <FiSearch className="w-5 h-5" />
        </button>

        {isExpanded && (
          <>
            {/* Backdrop */}
            <div
              onClick={handleClose}
              className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-50"
              aria-hidden="true"
            />

            {/* Full-width mobile top search bar */}
            <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 px-3 py-3 shadow-lg">
              <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-full px-3.5 py-2 focus-within:border-primary-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary-100 transition-all">
                <FiSearch className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search sarees, panjabi, crafts…"
                  className="flex-1 min-w-0 bg-transparent text-base text-gray-800 placeholder-gray-400 outline-none"
                  aria-label="Search products"
                  autoComplete="off"
                />
                {query && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear search"
                    className="p-1 text-gray-400 hover:text-gray-600 shrink-0"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="mt-2 w-full text-center text-xs font-semibold text-gray-500 hover:text-gray-800 py-1"
              >
                Cancel
              </button>

              {/* Mobile Dropdown suggestions */}
              {showDropdown && suggestions.length > 0 && (
                <div className="mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden">
                  {suggestions.map((s) => (
                    <button
                      key={s.categoryValue}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSearch(query, s.categoryValue);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left hover:bg-primary-50 hover:text-primary-700 transition-colors border-b last:border-b-0 border-gray-50"
                    >
                      <FiSearch className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-gray-700 truncate">{s.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  // Desktop wide inline search bar (fixed inside flex-1 container so nav items never shrink or wrap)
  return (
    <div ref={containerRef} className="relative flex items-center w-full">
      <div className="flex items-center bg-gray-50 hover:bg-gray-100/70 border border-gray-200 rounded-full pl-4 pr-2 py-1.5 w-full shadow-xs focus-within:border-primary-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary-100 transition-all">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search sarees, panjabi, crafts…"
          className="flex-1 min-w-0 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none py-1"
          aria-label="Search products"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="p-1.5 text-gray-400 hover:text-gray-600 shrink-0"
          >
            <FiX className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => (query.trim() ? handleSearch(query, '') : inputRef.current?.focus())}
          aria-label="Search"
          className="ml-1 inline-flex items-center justify-center w-9 h-8 rounded-full bg-primary-600 hover:bg-primary-700 text-white shrink-0 transition-colors"
        >
          <FiSearch className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>

      {/* Dropdown suggestions */}
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-lg z-50 overflow-hidden animate-slide-down">
          {suggestions.map((s) => (
            <button
              key={s.categoryValue}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleSearch(query, s.categoryValue);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left hover:bg-primary-50 hover:text-primary-700 transition-colors group"
            >
              <FiSearch className="w-4 h-4 text-gray-400 group-hover:text-primary-500 shrink-0" />
              <span className="text-gray-700 group-hover:text-primary-700 truncate">{s.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
