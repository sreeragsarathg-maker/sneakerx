import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import SneakerImage from './SneakerImage.jsx';
import { selectCartCount } from '../store/slices/cartSlice';
import { selectWishlistCount } from '../store/slices/wishlistSlice';
import { selectUser } from '../store/slices/userSlice';
import {
  applyPresetFilter,
  selectActiveProducts,
  setSearchQuery,
} from '../store/slices/catalogSlice';
import {
  closeMobileMenu,
  selectUI,
  setSearchOpen,
  toggleMobileMenu,
} from '../store/slices/uiSlice';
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

/** Sticky editorial header with responsive navigation and pop-open search featuring recent searches & suggestions. */
export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const products = useSelector(selectActiveProducts);
  const cartCount = useSelector(selectCartCount);
  const wishlistCount = useSelector(selectWishlistCount);
  const { isAuthenticated } = useSelector(selectUser);
  const { mobileMenuOpen } = useSelector(selectUI);

  const [headerQuery, setHeaderQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => readRecentSearches());
  const searchBoxRef = useRef(null);
  const searchInputRef = useRef(null);

  const searchParams = new URLSearchParams(location.search);
  const activeCollection = searchParams.get('collection');

  const isHome = location.pathname === '/';
  const isShopAll = location.pathname === '/shop' && !activeCollection;
  const isLimited =
    location.pathname === '/limited-edition' ||
    (location.pathname === '/shop' && activeCollection === 'limited');

  useEffect(() => {
    setDropdownOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (dropdownOpen) {
      setRecentSearches(readRecentSearches());
    }
  }, [dropdownOpen]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const hasQuery = Boolean(headerQuery.trim());

  const searchMatches = useMemo(
    () => filterSneakerMatches(products, headerQuery, 6),
    [products, headerQuery]
  );

  const suggestedProducts = useMemo(
    () => getSuggestedSneakers(products, 4),
    [products]
  );

  const handleHomeNav = () => {
    dispatch(closeMobileMenu());
    setDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShopNav = (preset, searchStr = '') => {
    dispatch(applyPresetFilter(preset));
    dispatch(closeMobileMenu());
    navigate(`/shop${searchStr}`);
  };

  const handleContactNav = () => {
    dispatch(closeMobileMenu());
    if (location.pathname === '/') {
      const target = document.getElementById('contact');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/#contact');
  };

  const handleBagClick = () => {
    dispatch(closeMobileMenu());
    if (location.pathname === '/') {
      const target = document.getElementById('bag-section');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/cart');
  };

  const runSearchNavigation = (term) => {
    const q = String(term || '').trim();
    if (q) {
      setRecentSearches(pushRecentSearch(q));
    }
    dispatch(applyPresetFilter({ query: q }));
    dispatch(setSearchQuery(q));
    dispatch(closeMobileMenu());
    setDropdownOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    runSearchNavigation(headerQuery);
  };

  const handleQuickTermPick = (term) => {
    setHeaderQuery(term);
    setRecentSearches(pushRecentSearch(term));
    setDropdownOpen(true);
    searchInputRef.current?.focus();
  };

  const handleRemoveRecent = (e, term) => {
    e.stopPropagation();
    setRecentSearches(deleteRecentSearch(term));
  };

  const handleClearRecent = () => {
    setRecentSearches(clearAllRecentSearches());
  };

  const linkClass = (active) =>
    `font-body text-label-lg transition-colors duration-state-change ease-state-change whitespace-nowrap ${
      active
        ? 'font-semibold text-light-primary'
        : 'text-light-on-surface hover:text-light-primary'
    }`;

  const displayList = hasQuery ? searchMatches : suggestedProducts;

  return (
    <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1680px] mx-auto px-3 sm:px-gutter-lg lg:px-page-margin py-3 sm:py-gutter-md flex items-center justify-between gap-2 sm:gap-gutter-lg">
        <div className="flex items-center gap-3 md:gap-6 lg:gap-10 min-w-0">
          <Link
            to="/"
            onClick={handleHomeNav}
            aria-label="SNEAKERX Home"
            className="flex items-center shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <img
              src="/images/sneakerx-logo.png"
              alt="SNEAKERX — Step Into Style"
              className="h-8 min-[375px]:h-10 sm:h-12 w-auto object-contain rounded-none block"
            />
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center md:gap-5 xl:gap-gutter-xl">
            <Link
              to="/"
              onClick={handleHomeNav}
              className={linkClass(isHome)}
            >
              Home
            </Link>
            <button
              type="button"
              onClick={() => handleShopNav({})}
              className={linkClass(isShopAll)}
            >
              Shop
            </button>
            <Link
              to="/limited-edition"
              onClick={() => dispatch(closeMobileMenu())}
              className={linkClass(isLimited)}
            >
              Limited edition
            </Link>
            <button
              type="button"
              onClick={handleContactNav}
              className={linkClass(false)}
            >
              Contact
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-gutter-sm">
          <div
            ref={searchBoxRef}
            className={`hidden lg:block relative transition-[width] duration-150 ease-out ${
              dropdownOpen ? 'lg:w-72 xl:w-80' : 'lg:w-60 xl:w-72'
            }`}
          >
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <label className="w-full relative flex items-center">
                <span className="sr-only">Search footwear</span>
                <span
                  className={`material-symbols-outlined text-title-md absolute left-3 pointer-events-none transition-colors ${
                    dropdownOpen ? 'text-light-primary' : 'text-light-on-surface-variant'
                  }`}
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  ref={searchInputRef}
                  type="search"
                  value={headerQuery}
                  onFocus={() => setDropdownOpen(true)}
                  onClick={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setHeaderQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Search sneakers..."
                  aria-label="Search footwear"
                  aria-expanded={dropdownOpen}
                  aria-controls="nav-search-popover"
                  className={`w-full h-10 text-light-on-surface placeholder:text-light-on-surface-variant border pl-10 pr-8 rounded-none font-body text-body-md transition-all duration-150 focus:outline-none ${
                    dropdownOpen
                      ? 'bg-light-surface-container-lowest border-light-primary ring-1 ring-light-primary shadow-sm'
                      : 'bg-light-surface-container-low border-light-outline-variant'
                  }`}
                />
                {headerQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setHeaderQuery('');
                      setDropdownOpen(true);
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search text"
                    className="absolute right-2 text-light-on-surface-variant hover:text-light-on-surface inline-flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
              </label>
            </form>

            {dropdownOpen && (
              <div
                id="nav-search-popover"
                role="region"
                aria-label="Recent searches and suggestions"
                className="search-pop-enter absolute right-0 top-full mt-1.5 w-[360px] xl:w-[420px] bg-light-surface border border-light-outline-variant shadow-2xl z-50 rounded-none"
              >
                {!hasQuery && (
                  <div className="p-3.5 flex flex-col gap-3.5 border-b border-light-outline-variant">
                    {recentSearches.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              history
                            </span>
                            <span>Recent Searches</span>
                          </span>
                          <button
                            type="button"
                            onClick={handleClearRecent}
                            className="font-label text-[11px] uppercase text-light-primary hover:underline"
                          >
                            Clear
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {recentSearches.map((term) => (
                            <div
                              key={term}
                              className="inline-flex items-center bg-light-surface-container-low border border-light-outline-variant rounded-none"
                            >
                              <button
                                type="button"
                                onClick={() => handleQuickTermPick(term)}
                                className="px-2.5 py-1 font-body text-body-sm text-light-on-surface hover:text-light-primary transition-colors"
                              >
                                {term}
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleRemoveRecent(e, term)}
                                aria-label={`Remove ${term} from recent searches`}
                                className="pr-1.5 pl-0.5 py-1 text-light-on-surface-variant hover:text-light-primary inline-flex items-center"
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
                      <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                        <span className="material-symbols-outlined text-[14px] text-light-primary" aria-hidden="true">
                          trending_up
                        </span>
                        <span>Popular Suggestions</span>
                      </span>

                      <div className="flex flex-wrap gap-1.5">
                        {SUGGESTED_SEARCH_TERMS.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => handleQuickTermPick(term)}
                            className="px-2.5 py-1 bg-light-surface border border-light-outline-variant rounded-none font-label text-[11px] uppercase text-light-on-surface hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="px-3.5 pt-2.5 pb-1 flex items-center justify-between">
                  <span className="font-label text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                    {hasQuery
                      ? `Matching Sneakers (${searchMatches.length})`
                      : 'Suggested Silhouettes'}
                  </span>
                  {hasQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeaderQuery('');
                        searchInputRef.current?.focus();
                      }}
                      className="font-label text-[11px] uppercase text-light-primary hover:underline"
                    >
                      Back to Recent
                    </button>
                  )}
                </div>

                {displayList.length === 0 ? (
                  <p className="px-3.5 py-4 font-body text-body-sm text-light-on-surface-variant">
                    No sneakers found matching &ldquo;{headerQuery.trim()}&rdquo;.
                  </p>
                ) : (
                  <div className="divide-y divide-light-outline-variant max-h-72 overflow-y-auto">
                    {displayList.map((item) => (
                      <Link
                        key={item.id}
                        to={`/product/${item.id}`}
                        onClick={() => {
                          setRecentSearches(pushRecentSearch(headerQuery.trim() || item.name));
                          setDropdownOpen(false);
                        }}
                        className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-light-surface-container-low transition-colors"
                      >
                        <SneakerImage
                          src={getCutoutImage(item)}
                          fallbackSrc={getPrimaryImage(item)}
                          alt={item.name}
                          brand={item.brand}
                          category={item.category}
                          compact
                          className="w-12 h-12 card-ivory-stage border border-light-outline-variant object-contain p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-label text-[10px] uppercase text-light-on-surface-variant truncate">
                            {item.brand} · {item.category}
                          </p>
                          <p className="font-body text-body-md font-semibold text-light-on-surface truncate">
                            {item.name}
                          </p>
                        </div>
                        <span className="font-label text-label-sm font-bold text-light-primary tabular-nums shrink-0">
                          {formatINR(getSellingPrice(item))}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="w-full px-3.5 py-2.5 border-t border-light-outline-variant bg-light-surface-container-low text-left font-label text-label-sm uppercase text-light-primary hover:bg-light-surface-container flex items-center justify-between"
                >
                  <span>
                    {hasQuery
                      ? `Explore all "${headerQuery.trim()}" in Shop`
                      : 'Explore full sneaker catalog'}
                  </span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => dispatch(setSearchOpen(true))}
            aria-label="Open quick search"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 sm:w-10 sm:h-10 bg-light-surface text-light-on-surface border border-light-outline-variant rounded-none hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md sm:text-title-lg" aria-hidden="true">
              search
            </span>
          </button>

          <Link
            to="/wishlist"
            onClick={() => dispatch(closeMobileMenu())}
            aria-label={`Saved items (${wishlistCount})`}
            className="relative inline-flex items-center justify-center w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 sm:w-10 sm:h-10 bg-light-surface text-light-on-surface border border-light-outline-variant rounded-none transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <span className="material-symbols-outlined text-title-md sm:text-title-lg" aria-hidden="true">
              favorite
            </span>
            {wishlistCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-light-primary text-light-on-primary font-label text-[10px] font-bold leading-none flex items-center justify-center tabular-nums"
              >
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to={isAuthenticated ? '/profile' : '/auth'}
            onClick={() => dispatch(closeMobileMenu())}
            aria-label={isAuthenticated ? 'Account and orders' : 'Sign in'}
            className="inline-flex items-center justify-center w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 sm:w-10 sm:h-10 bg-light-surface text-light-on-surface border border-light-outline-variant rounded-none transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <span className="material-symbols-outlined text-title-md sm:text-title-lg" aria-hidden="true">
              person
            </span>
          </Link>

          <button
            type="button"
            onClick={handleBagClick}
            aria-label={`Shopping bag with ${cartCount} items`}
            className="inline-flex items-center gap-1 min-[375px]:gap-1.5 sm:gap-gutter-sm h-8 min-[375px]:h-9 sm:h-10 px-2 min-[375px]:px-2.5 sm:px-gutter-md bg-light-surface text-light-on-surface border border-light-outline-variant rounded-none transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <span className="material-symbols-outlined text-[18px] sm:text-title-md" aria-hidden="true">
              shopping_bag
            </span>
            <span className="hidden min-[400px]:inline font-body text-label-lg">Bag</span>
            <span
              role="status"
              className="inline-flex items-center justify-center text-light-primary font-label text-label-sm font-bold tabular-nums"
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => dispatch(toggleMobileMenu())}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 sm:w-10 sm:h-10 bg-light-surface text-light-on-surface border border-light-outline-variant rounded-none hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md sm:text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      <div
        aria-hidden={!mobileMenuOpen}
        className={`md:hidden grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
          mobileMenuOpen
            ? 'grid-rows-[1fr] opacity-100 border-t border-light-outline-variant'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="max-h-[calc(100svh-68px)] overflow-y-auto bg-light-surface px-4 sm:px-gutter-lg py-gutter-md">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={handleHomeNav}
                className={`py-2.5 ${linkClass(isHome)}`}
              >
                Home
              </Link>
              <button
                type="button"
                onClick={() => handleShopNav({})}
                className={`text-left py-2.5 ${linkClass(isShopAll)}`}
              >
                Shop
              </button>
              <Link
                to="/limited-edition"
                onClick={() => dispatch(closeMobileMenu())}
                className={`text-left py-2.5 ${linkClass(isLimited)}`}
              >
                Limited edition
              </Link>
              <button
                type="button"
                onClick={handleContactNav}
                className={`text-left py-2.5 ${linkClass(false)}`}
              >
                Contact
              </button>

              <div className="pt-3 mt-2 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/wishlist"
                  onClick={() => dispatch(closeMobileMenu())}
                  className="py-1 font-label text-label-sm uppercase text-light-on-surface-variant hover:text-light-primary"
                >
                  Wishlist ({wishlistCount})
                </Link>
                <Link
                  to="/cart"
                  onClick={() => dispatch(closeMobileMenu())}
                  className="py-1 font-label text-label-sm uppercase text-light-on-surface-variant hover:text-light-primary"
                >
                  Bag ({cartCount})
                </Link>
                <Link
                  to={isAuthenticated ? '/profile' : '/auth'}
                  onClick={() => dispatch(closeMobileMenu())}
                  className="py-1 font-label text-label-sm uppercase text-light-on-surface-variant hover:text-light-primary"
                >
                  {isAuthenticated ? 'Account' : 'Sign In'}
                </Link>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
