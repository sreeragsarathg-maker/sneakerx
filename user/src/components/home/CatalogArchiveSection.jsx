import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import ShopPagination from '../ShopPagination.jsx';
import { paginateProducts } from '../../utils/paginateProducts.js';
import EditorialSneakerCard from './EditorialSneakerCard.jsx';
import { applyPresetFilter, fetchProducts } from '../../store/slices/catalogSlice.js';
import { openQuickView } from '../../store/slices/uiSlice.js';
import { getSellingPrice } from '../../utils/productHelpers.js';

/** Interactive homepage catalog archive with Stitch category filters, sorting, and live bag actions. */
export default function CatalogArchiveSection({
  products = [],
  categoryNames = [],
  status = 'idle',
  error = null,
  wishlistIds = [],
  addedProductId = null,
  onAddToBag,
  onToggleWishlist,
}) {
  const dispatch = useDispatch();
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('featured');
  const [requestedPage, setPage] = useState(1);
  const archiveRef = useRef(null);

  const catalogFiltered = useMemo(() => {
    const base =
      selectedCategory === 'ALL'
        ? products
        : products.filter((p) => p.category === selectedCategory);

    const sorted = [...base];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => getSellingPrice(a) - getSellingPrice(b));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => getSellingPrice(b) - getSellingPrice(a));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(b.id) - Number(a.id));
    } else {
      sorted.sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          Number(a.id) - Number(b.id)
      );
    }
    return sorted;
  }, [products, selectedCategory, sortBy]);

  const { page, totalPages, start, visibleProducts } = paginateProducts(catalogFiltered, requestedPage);

  const changePage = (number) => {
    if (number === page) return;
    setPage(number);
    archiveRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  return (
    <section ref={archiveRef} id="catalog-archive" className="scroll-mt-24 border-b border-light-outline-variant">
      <div className="relative z-10 max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin py-section-sm sm:py-section">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md mb-gutter-lg">
          <div>
            <span className="font-label text-label-sm tracking-[0.5px] text-light-primary uppercase">
              LIVE CATALOG ARCHIVE ({catalogFiltered.length} PAIRS)
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface uppercase mt-1">
              COMPLETE FOOTWEAR ROTATION
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-3">
            <div className="flex flex-wrap gap-2">
              {['ALL', ...categoryNames].map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 border font-label text-label-sm uppercase rounded-none transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-2 shrink-0">
              <span className="sr-only">Sort catalog</span>
              <select
                aria-label="Sort sneakers"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="h-9 bg-light-surface text-light-on-surface border border-light-outline-variant px-3 pr-8 rounded-none font-label text-label-sm uppercase focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest Drops</option>
              </select>
            </label>
          </div>
        </div>

        {status === 'failed' ? (
          <div className="border border-light-outline-variant bg-light-surface-container-low p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <p className="font-body text-body-md text-light-on-surface">
              {error || 'Unable to load sneakers from JSON Server.'}
            </p>
            <button
              type="button"
              onClick={() => dispatch(fetchProducts())}
              className="bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm font-body text-label-lg rounded-none hover:bg-light-primary-container"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-gutter-lg items-stretch">
              {visibleProducts.map((product) => (
                <EditorialSneakerCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(String(product.id))}
                  isAdded={addedProductId === product.id}
                  onAddToBag={onAddToBag}
                  onToggleWishlist={onToggleWishlist}
                  onQuickView={(id) => dispatch(openQuickView(id))}
                  showDiscount
                  className="h-full"
                />
              ))}
            </div>

            <div className="mt-8 flex flex-col items-center gap-4">
              <span role="status" className="font-label text-label-sm text-light-on-surface-variant uppercase tabular-nums">
                Showing {visibleProducts.length ? start + 1 : 0}&ndash;{start + visibleProducts.length} of {catalogFiltered.length} sneakers
              </span>
              <ShopPagination page={page} totalPages={totalPages} changePage={changePage} />
              <Link
                to="/shop"
                onClick={() => dispatch(applyPresetFilter({}))}
                className="font-label text-label-md font-bold uppercase tracking-wider text-light-primary hover:underline"
              >
                Open Filter View &rarr;
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
