import React, { useEffect, useLayoutEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import { ALL_SIZES } from '../data/products';
import {
  applyPresetFilter,
  fetchProducts,
  resetFilters,
  selectBrandNames,
  selectCatalogError,
  selectCatalogState,
  selectCatalogStatus,
  selectCategoryCounts,
  selectCategoryNames,
  selectFilteredProducts,
  selectShopPage,
  setPriceRange,
  setSearchQuery,
  setSortBy,
  toggleBrand,
  toggleCategory,
  toggleSize,
} from '../store/slices/catalogSlice.js';

const PRICE_OPTIONS = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-6k', label: 'Under ₹6,000' },
  { id: '6k-12k', label: '₹6,000 – ₹12,000' },
  { id: 'above-12k', label: 'Above ₹12,000' },
];

export default function ShopCatalogPage() {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const catalog = useSelector(selectCatalogState);
  const status = useSelector(selectCatalogStatus);
  const error = useSelector(selectCatalogError);
  const filteredProducts = useSelector(selectFilteredProducts);
  const requestedPage = Number(params.get('page'));
  const pageNumber = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const { page, totalPages, start, visibleProducts } = useSelector(
    (state) => selectShopPage(state, pageNumber)
  );
  const categoryNames = useSelector(selectCategoryNames);
  const brandNames = useSelector(selectBrandNames);
  const categoryCounts = useSelector(selectCategoryCounts);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const gender = params.get('gender');
  const category = params.get('category');
  const collection = params.get('collection');
  const q = params.get('q');

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pageNumber]);

  useEffect(() => {
    if (collection === 'limited') {
      navigate('/limited-edition', { replace: true });
      return;
    }

    if (gender || category || collection || q) {
      dispatch(
        applyPresetFilter({
          gender: gender || 'all',
          category: category || null,
          collection: collection || 'all',
          query: q || '',
        })
      );
    }
  }, [gender, category, collection, q, dispatch, navigate]);

  const changePage = (nextPage) => {
    if (nextPage === page) return;
    const next = new URLSearchParams(params);
    if (nextPage === 1) next.delete('page');
    else next.set('page', String(nextPage));
    setParams(next);
  };

  const updateFilter = (action) => {
    dispatch(action);
    const next = new URLSearchParams(params);
    next.delete('page');
    if (setSearchQuery.match(action)) next.delete('q');
    if (toggleCategory.match(action)) next.delete('category');
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
  };

  const handleReset = () => {
    dispatch(resetFilters());
    setParams({}, { replace: true });
  };

  const activeHeading = (() => {
    if (catalog.selectedCollection === 'limited') return 'LIMITED EDITION CAPSULE';
    if (catalog.selectedCollection === 'featured') return 'FEATURED COLLECTION';
    if (catalog.selectedCollection === 'new') return 'NEW ARRIVALS';
    if (catalog.selectedCategories.length === 1) {
      return `${catalog.selectedCategories[0]} FOOTWEAR`.toUpperCase();
    }
    return 'EXPLORE THE COLLECTION';
  })();

  return (
    <Layout>
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-gutter-md md:px-gutter-xl py-section-sm">
        {/* Page Header + Sort Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-lg border-b border-outline-variant">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-accent-light">
              ALL FOOTWEAR ({filteredProducts.length} STYLES)
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase tracking-tight mt-1">
              {activeHeading}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-gutter-sm w-full md:w-auto justify-between sm:justify-start">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant px-gutter-md py-2 font-label text-label-md uppercase min-h-[40px]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                tune
              </span>
              <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
            </button>

            <label className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface-variant hidden sm:inline">
                Sort by:
              </span>
              <select
                aria-label="Sort products"
                value={catalog.sortBy}
                onChange={(e) => updateFilter(setSortBy(e.target.value))}
                className="rounded-full border border-outline-variant bg-surface px-gutter-md py-2 font-label text-label-md text-on-surface min-h-[40px] focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
          </div>
        </div>

        {/* Active Search Query Banner */}
        {catalog.searchQuery && (
          <div className="mt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm rounded-md bg-surface-container-low border border-outline-variant px-gutter-md py-gutter-sm">
            <span className="font-body text-body-sm text-on-surface-variant">
              Filtering by search:{' '}
              <strong className="text-on-surface">&ldquo;{catalog.searchQuery}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={() => updateFilter(setSearchQuery(''))}
              className="font-label text-label-sm uppercase text-accent-light hover:underline"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Sidebar Filters + 4-Column Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl pt-gutter-xl items-start">
          <aside
            className={`${
              mobileFiltersOpen ? 'block' : 'hidden'
            } lg:block lg:col-span-3 flex flex-col gap-gutter-lg bg-surface border border-outline-variant rounded-md p-gutter-lg`}
          >
            <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
              <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                Filters
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="font-label text-label-sm uppercase text-accent-light hover:underline"
              >
                Reset
              </button>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md uppercase text-on-surface">
                Category
              </h3>
              <label className="flex items-center gap-gutter-sm font-body text-body-md text-on-surface-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={catalog.selectedCategories.length === 0}
                  onChange={() => updateFilter(toggleCategory('all'))}
                  className="rounded border-outline text-primary focus:ring-primary"
                />
                <span>All Sneakers ({categoryCounts.all || 0})</span>
              </label>
              {categoryNames.map((catName) => (
                <label
                  key={catName}
                  className="flex items-center gap-gutter-sm font-body text-body-md text-on-surface-variant cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={catalog.selectedCategories.includes(catName)}
                    onChange={() => updateFilter(toggleCategory(catName))}
                    className="rounded border-outline text-primary focus:ring-primary"
                  />
                  <span>
                    {catName} ({categoryCounts[catName] || 0})
                  </span>
                </label>
              ))}
            </div>

            {/* Brand */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline-variant">
              <h3 className="font-label text-label-md uppercase text-on-surface">
                Brand ({brandNames.length})
              </h3>
              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                {brandNames.map((brand) => (
                  <label
                    key={brand}
                    className="flex items-center gap-gutter-sm font-body text-body-md text-on-surface-variant cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={catalog.selectedBrands.includes(brand)}
                      onChange={() => updateFilter(toggleBrand(brand))}
                      className="rounded border-outline text-primary focus:ring-primary"
                    />
                    <span>{brand}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* UK/IND Size */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline-variant">
              <h3 className="font-label text-label-md uppercase text-on-surface">
                Size (UK / IND)
              </h3>
              <div className="grid grid-cols-3 gap-gutter-xs">
                {ALL_SIZES.map((size) => {
                  const active = catalog.selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => updateFilter(toggleSize(size))}
                      className={`rounded min-h-[40px] py-1.5 font-label text-label-sm tabular-nums transition-colors duration-state-change ${
                        active
                          ? 'border border-primary bg-primary text-on-primary'
                          : 'border border-outline-variant hover:border-primary text-on-surface'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline-variant">
              <h3 className="font-label text-label-md uppercase text-on-surface">
                Price (INR)
              </h3>
              {PRICE_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center gap-gutter-sm font-body text-body-md text-on-surface-variant cursor-pointer"
                >
                  <input
                    type="radio"
                    name="price"
                    checked={catalog.priceRange === opt.id}
                    onChange={() => updateFilter(setPriceRange(opt.id))}
                    className="border-outline text-primary focus:ring-primary"
                  />
                  <span className="tabular-nums">{opt.label}</span>
                </label>
              ))}
            </div>
          </aside>

          {/* Responsive Product Grid: 2 cols Mobile, 3 cols Tablet, 4 cols Desktop */}
          <div className="lg:col-span-9 flex flex-col gap-gutter-xl">
            {status === 'loading' && catalog.items.length === 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-gutter-lg">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-64 sm:h-80 rounded-md bg-surface-container-low border border-outline-variant animate-pulse"
                  />
                ))}
              </div>
            ) : status === 'failed' && catalog.items.length === 0 ? (
              <div className="rounded-xl border border-error/50 bg-surface-container-low p-section-sm text-center flex flex-col items-center gap-gutter-md">
                <span className="material-symbols-outlined text-[40px] text-error" aria-hidden="true">
                  cloud_off
                </span>
                <h2 className="font-headline text-headline-md text-on-surface uppercase">
                  JSON Server Offline
                </h2>
                <p className="font-body text-body-md text-on-surface-variant max-w-md">
                  {error || 'Start the shoe database server with "npm run server".'}
                </p>
                <button
                  type="button"
                  onClick={() => dispatch(fetchProducts())}
                  className="rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase tracking-wider hover:bg-primary-hover"
                >
                  Retry Connection
                </button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="rounded-xl border border-outline-variant bg-surface-container-low p-section-sm text-center flex flex-col items-center gap-gutter-md">
                <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
                  inventory_2
                </span>
                <h2 className="font-headline text-headline-md text-on-surface uppercase">
                  No matching silhouettes
                </h2>
                <p className="font-body text-body-md text-on-surface-variant max-w-md">
                  Try widening your size, brand, or price filters to explore more SNEAKERX styles.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase tracking-wider hover:bg-primary-hover"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-gutter-lg items-stretch">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    showReviewCount={false}
                  />
                ))}
              </div>
            )}

            {filteredProducts.length > 0 && (
              <div className="flex flex-col items-center gap-gutter-md pt-gutter-md">
                <p role="status" className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Showing {start + 1}–{start + visibleProducts.length} of {filteredProducts.length} styles
                </p>
                {totalPages > 1 && (
                  <nav aria-label="Shop pages" className="flex flex-wrap items-center justify-center gap-2 font-label text-label-md">
                    <button
                      type="button"
                      disabled={page === 1}
                      onClick={() => changePage(page - 1)}
                      className="h-10 px-2 hover:underline disabled:opacity-40 disabled:no-underline"
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                      <button
                        key={number}
                        type="button"
                        aria-label={`Page ${number}`}
                        aria-current={page === number ? 'page' : undefined}
                        onClick={() => changePage(number)}
                        className={`h-10 min-w-10 rounded-full border transition-colors ${
                          page === number
                            ? 'bg-primary text-on-primary border-primary'
                            : 'border-outline-variant hover:border-primary'
                        }`}
                      >
                        {number}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={page === totalPages}
                      onClick={() => changePage(page + 1)}
                      className="h-10 px-2 hover:underline disabled:opacity-40 disabled:no-underline"
                    >
                      Next
                    </button>
                  </nav>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </Layout>
  );
}
