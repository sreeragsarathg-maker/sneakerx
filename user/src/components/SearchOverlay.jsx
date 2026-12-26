import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import SneakerImage from './SneakerImage.jsx';
import { applyPresetFilter, selectActiveProducts } from '../store/slices/catalogSlice.js';
import { selectUI, setSearchOpen } from '../store/slices/uiSlice.js';
import { formatINR } from '../utils/formatters.js';
import {
  getCutoutImage,
  getPrimaryImage,
  getSellingPrice,
} from '../utils/productHelpers.js';
import {
  clearAllRecentSearches,
  deleteRecentSearch,
  filterSneakerMatches,
  getSuggestedSneakers,
  pushRecentSearch,
  readRecentSearches,
  SUGGESTED_SEARCH_TERMS,
} from '../utils/searchHistory.js';

/** Responsive search dialog with recent searches, suggestions, and live sneaker matches. */
export default function SearchOverlay() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { searchOpen } = useSelector(selectUI);
  const products = useSelector(selectActiveProducts);
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState(() => readRecentSearches());

  useEffect(() => {
    if (!searchOpen) return undefined;
    setRecentSearches(readRecentSearches());
    const onKeyDown = (e) => {
      if (e.key === 'Escape') dispatch(setSearchOpen(false));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, dispatch]);

  if (!searchOpen) return null;

  const trimmed = query.trim();
  const matches = trimmed
    ? filterSneakerMatches(products, trimmed, 6)
    : getSuggestedSneakers(products, 4);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (trimmed) {
      setRecentSearches(pushRecentSearch(trimmed));
    }
    dispatch(applyPresetFilter({ query: trimmed }));
    dispatch(setSearchOpen(false));
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const handlePickTerm = (term) => {
    setQuery(term);
    setRecentSearches(pushRecentSearch(term));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search sneakers"
      onClick={() => dispatch(setSearchOpen(false))}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-4 sm:pt-16 md:pt-24 p-3 sm:p-gutter-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="search-pop-enter w-full max-w-2xl max-h-[calc(100svh-2rem)] overflow-y-auto rounded-none bg-surface border border-outline-variant p-4 sm:p-gutter-lg flex flex-col gap-gutter-md shadow-2xl"
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-gutter-sm">
          <div className="relative flex-1">
            <span
              className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Nike, Adidas, New Balance, Running, Lifestyle..."
              className="w-full rounded-none border border-outline-variant bg-surface-container-low pl-11 pr-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => dispatch(setSearchOpen(false))}
            aria-label="Close search"
            className="w-10 h-10 rounded-none border border-outline-variant inline-flex items-center justify-center hover:bg-surface-container-low text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </form>

        {!trimmed && recentSearches.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  history
                </span>
                <span>Recent Searches</span>
              </span>
              <button
                type="button"
                onClick={() => setRecentSearches(clearAllRecentSearches())}
                className="font-label text-[11px] uppercase text-primary hover:underline"
              >
                Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {recentSearches.map((term) => (
                <div
                  key={term}
                  className="inline-flex items-center bg-surface-container-low border border-outline-variant rounded-none"
                >
                  <button
                    type="button"
                    onClick={() => handlePickTerm(term)}
                    className="px-2.5 py-1 font-body text-body-sm text-on-surface hover:text-primary"
                  >
                    {term}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecentSearches(deleteRecentSearch(term))}
                    aria-label={`Remove ${term} from recent searches`}
                    className="pr-1.5 pl-0.5 py-1 text-on-surface-variant hover:text-primary inline-flex items-center"
                  >
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
            Popular Suggestions
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_SEARCH_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handlePickTerm(term)}
                className="rounded-none border border-outline-variant px-3 py-1 font-label text-label-sm uppercase text-on-surface-variant hover:border-primary hover:bg-primary hover:text-on-primary transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col divide-y divide-outline-variant max-h-72 overflow-y-auto border-t border-outline-variant pt-1">
          {matches.length === 0 ? (
            <p className="py-gutter-lg text-center font-body text-body-md text-on-surface-variant">
              No silhouettes matching &ldquo;{query}&rdquo;.
            </p>
          ) : (
            matches.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                onClick={() => {
                  setRecentSearches(pushRecentSearch(trimmed || item.name));
                  dispatch(setSearchOpen(false));
                }}
                className="py-gutter-sm flex items-center gap-gutter-md hover:bg-surface-container-low px-gutter-sm transition-colors duration-state-change"
              >
                <SneakerImage
                  src={getCutoutImage(item)}
                  fallbackSrc={getPrimaryImage(item)}
                  alt={item.name}
                  brand={item.brand}
                  category={item.category}
                  compact
                  className="w-14 h-14 card-ivory-stage object-contain p-1 border border-outline-variant shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    {item.brand} · {item.category}
                  </p>
                  <p className="font-title text-title-md text-on-surface truncate">
                    {item.name}
                  </p>
                </div>
                <span className="font-title text-title-md text-on-surface tabular-nums">
                  {formatINR(getSellingPrice(item))}
                </span>
              </Link>
            ))
          )}
        </div>

        <div className="flex justify-end border-t border-outline-variant pt-3">
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-1 font-label text-label-md uppercase tracking-wider text-accent-light hover:text-on-surface"
          >
            <span>View all in Shop</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
