import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from '../components/Layout';
import SneakerImage from '../components/SneakerImage.jsx';
import { ALL_SIZES } from '../data/products';
import {
  fetchProductById,
  selectActiveProducts,
  selectCatalogStatus,
  selectProductMap,
  submitProductReview,
} from '../store/slices/catalogSlice.js';
import { addToCart } from '../store/slices/cartSlice.js';
import { selectWishlistIds, toggleWishlistItem } from '../store/slices/wishlistSlice.js';
import { logUserActivity, selectUser } from '../store/slices/userSlice.js';
import { showToast } from '../store/slices/uiSlice.js';
import { formatINR } from '../utils/formatters.js';
import {
  getDiscountPercent,
  getGalleryImages,
  getOriginalPrice,
  getPrimaryImage,
  getSellingPrice,
  getSizeStock,
  getTotalStock,
  isSizeAvailable,
} from '../utils/productHelpers.js';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const targetId = id || '1';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const swipeStartXRef = useRef(null);

  const products = useSelector(selectActiveProducts);
  const productMap = useSelector(selectProductMap);
  const status = useSelector(selectCatalogStatus);
  const wishlistIds = useSelector(selectWishlistIds);
  const { profile } = useSelector(selectUser);

  const product = productMap[String(targetId)] || products[0] || null;

  const [mainImage, setMainImage] = useState('');
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(8);
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState(profile.name || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  useEffect(() => {
    if (!productMap[String(targetId)]) {
      dispatch(fetchProductById(targetId));
    }
  }, [targetId, productMap, dispatch]);

  useEffect(() => {
    if (!product) return;
    const gallery = getGalleryImages(product);
    setMainImage(gallery[0] || '');
    setSelectedColorIndex(0);
    const sizes = product.sizes?.length ? product.sizes : ALL_SIZES;
    const defaultSize =
      sizes.find((s) => isSizeAvailable(product, s) && s === 8) ||
      sizes.find((s) => isSizeAvailable(product, s)) ||
      sizes[0];
    setSelectedSize(defaultSize);
    setQuantity(1);
    window.scrollTo(0, 0);
    dispatch(
      logUserActivity({
        type: 'view',
        userName: profile.name,
        userEmail: profile.email,
        productId: product.id,
        productName: product.name,
        detail: `Viewed ${product.name} (${product.brand})`,
      })
    );
  }, [product?.id]);

  if (!product) {
    return (
      <Layout>
        <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-gutter-md md:px-gutter-xl py-section-lg text-center">
          {status === 'loading' ? (
            <p className="font-body text-body-lg text-on-surface-variant">
              Loading sneaker details from backend...
            </p>
          ) : (
            <div className="flex flex-col items-center gap-gutter-md">
              <h1 className="font-headline text-headline-md uppercase">
                Sneaker not found
              </h1>
              <Link
                to="/shop"
                className="rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase"
              >
                Back to Shop
              </Link>
            </div>
          )}
        </main>
      </Layout>
    );
  }

  const gallery = getGalleryImages(product);
  const sizes = product.sizes?.length ? product.sizes : ALL_SIZES;
  const sellingPrice = getSellingPrice(product);
  const originalPrice = getOriginalPrice(product);
  const discountPct = getDiscountPercent(product);
  const totalStock = getTotalStock(product);
  const sizeStockCount = getSizeStock(product, selectedSize);
  const isWishlisted = wishlistIds.includes(String(product.id));
  const colorways = product.colorways?.length
    ? product.colorways
    : [{ name: 'Standard Studio Edition', swatchClass: 'bg-primary' }];
  const activeColorway = colorways[selectedColorIndex]?.name || 'Standard';

  const relatedProducts = products
    .filter(
      (p) => String(p.id) !== String(product.id) && p.category === product.category
    )
    .concat(products.filter((p) => String(p.id) !== String(product.id)))
    .slice(0, 4);

  const currentGalleryIdx = Math.max(
    0,
    gallery.findIndex((src) => src === (mainImage || gallery[0]))
  );

  const stepGallery = (delta) => {
    if (gallery.length <= 1) return;
    const nextIdx = (currentGalleryIdx + delta + gallery.length) % gallery.length;
    setMainImage(gallery[nextIdx]);
  };

  const handleGalleryTouchStart = (e) => {
    swipeStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleGalleryTouchEnd = (e) => {
    if (swipeStartXRef.current == null || gallery.length <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX ?? swipeStartXRef.current;
    const diff = endX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(diff) > 36) {
      stepGallery(diff < 0 ? 1 : -1);
    }
  };

  const handleAddToCart = async () => {
    try {
      await dispatch(
        addToCart({
          productId: product.id,
          size: selectedSize,
          colorway: activeColorway,
          quantity,
        })
      ).unwrap();
      dispatch(
        logUserActivity({
          type: 'cart_add',
          userName: profile.name,
          userEmail: profile.email,
          productId: product.id,
          productName: product.name,
          detail: `Added ${quantity} × ${product.name} (Size ${selectedSize}) to bag`,
        })
      );
      dispatch(
        showToast(
          `Added ${quantity} × ${product.name} (Size ${selectedSize}) to bag`
        )
      );
    } catch {
      dispatch(showToast('Could not add to bag — check JSON Server'));
    }
  };

  const handleBuyNow = async () => {
    if (totalStock <= 0) return;
    try {
      await dispatch(
        addToCart({
          productId: product.id,
          size: selectedSize,
          colorway: activeColorway,
          quantity,
        })
      ).unwrap();
      dispatch(
        logUserActivity({
          type: 'cart_add',
          userName: profile.name,
          userEmail: profile.email,
          productId: product.id,
          productName: product.name,
          detail: `Buy Now ${quantity} × ${product.name} (Size ${selectedSize})`,
        })
      );
      navigate('/checkout');
    } catch {
      dispatch(showToast('Could not start checkout — check JSON Server'));
    }
  };

  const handleToggleWishlist = async () => {
    try {
      await dispatch(
        toggleWishlistItem({
          productId: product.id,
          size: selectedSize,
          colorway: activeColorway,
        })
      ).unwrap();
      dispatch(
        logUserActivity({
          type: isWishlisted ? 'wishlist_remove' : 'wishlist_add',
          userName: profile.name,
          userEmail: profile.email,
          productId: product.id,
          productName: product.name,
          detail: isWishlisted
            ? `Removed ${product.name} from wishlist`
            : `Saved ${product.name} to wishlist`,
        })
      );
      dispatch(
        showToast(
          isWishlisted
            ? `Removed ${product.name} from wishlist`
            : `Saved ${product.name} to wishlist`
        )
      );
    } catch {
      dispatch(showToast('Could not update wishlist'));
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewText.trim()) return;
    try {
      await dispatch(
        submitProductReview({
          productId: product.id,
          author: reviewAuthor,
          size: selectedSize,
          rating: reviewRating,
          text: reviewText,
        })
      ).unwrap();
      setReviewText('');
      setReviewOpen(false);
      dispatch(showToast('Review saved to shoe database'));
    } catch {
      dispatch(showToast('Unable to save review'));
    }
  };

  return (
    <Layout>
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-gutter-md md:px-gutter-xl py-section-sm">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-gutter-xs gap-y-1 font-label text-label-sm uppercase text-on-surface-variant mb-gutter-lg"
        >
          <Link to="/" className="hover:text-on-surface">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-on-surface">
            Shop
          </Link>
          <span>/</span>
          <span className="text-on-surface truncate max-w-[200px] sm:max-w-none">{product.name}</span>
        </nav>

        {/* Product Detail Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Swipe-Friendly Image Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <div
              onTouchStart={handleGalleryTouchStart}
              onTouchEnd={handleGalleryTouchEnd}
              className="relative rounded-xl bg-surface-container-low overflow-hidden aspect-square border border-outline-variant touch-pan-y select-none"
            >
              <SneakerImage
                src={mainImage || getPrimaryImage(product)}
                alt={product.name}
                brand={product.brand}
                category={product.category}
                className="w-full h-full object-cover shoe-studio-sync"
              />
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepGallery(-1)}
                    aria-label="Previous angle"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface/90 border border-outline-variant inline-flex items-center justify-center hover:border-primary"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      chevron_left
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepGallery(1)}
                    aria-label="Next angle"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface/90 border border-outline-variant inline-flex items-center justify-center hover:border-primary"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                  <div className="sm:hidden absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5">
                    {gallery.map((gSrc, i) => (
                      <button
                        key={`${gSrc}-dot-${i}`}
                        type="button"
                        aria-label={`View image ${i + 1}`}
                        onClick={() => setMainImage(gSrc)}
                        className={`h-2 rounded-full transition-all ${
                          i === currentGalleryIdx ? 'w-5 bg-primary' : 'w-2 bg-outline-variant'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex sm:grid sm:grid-cols-4 gap-3 overflow-x-auto pb-1 snap-x">
                {gallery.map((imgSrc, idx) => {
                  const isSelected = (mainImage || gallery[0]) === imgSrc;
                  return (
                    <button
                      key={`${imgSrc}-${idx}`}
                      type="button"
                      onClick={() => setMainImage(imgSrc)}
                      className={`w-20 sm:w-auto shrink-0 snap-start rounded-md bg-surface-container-low overflow-hidden aspect-square ${
                        isSelected
                          ? 'border-2 border-primary'
                          : 'border border-outline-variant hover:border-primary'
                      }`}
                    >
                      <SneakerImage
                        src={imgSrc}
                        alt={`${product.name} angle ${idx + 1}`}
                        brand={product.brand}
                        compact
                        className="w-full h-full object-cover shoe-studio-sync"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Purchase Panel */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-lg">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md uppercase tracking-widest text-accent-light">
                  {product.brand} · {product.category}
                </span>
                <div className="flex items-center gap-1 font-body text-body-sm text-on-surface tabular-nums">
                  <span
                    className="material-symbols-outlined text-[18px] text-accent-light"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    star
                  </span>
                  <span>
                    {(product.rating ?? 4.8).toFixed(1)} ({product.reviewCount ?? 24} reviews)
                  </span>
                </div>
              </div>
              <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-on-surface uppercase">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-baseline gap-gutter-sm mt-gutter-xs">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {formatINR(sellingPrice)}
                </span>
                {originalPrice > sellingPrice && (
                  <>
                    <span className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">
                      {formatINR(originalPrice)}
                    </span>
                    <span className="rounded-sm bg-accent text-on-accent px-2 py-0.5 font-label text-label-sm uppercase">
                      {discountPct}% OFF
                    </span>
                  </>
                )}
                <span className="font-body text-body-sm text-on-surface-variant">
                  incl. all taxes
                </span>
              </div>
            </div>

            {/* Color Selection */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md uppercase text-on-surface">
                Edition: <strong>{activeColorway}</strong>
              </span>
              <div className="flex items-center gap-gutter-sm">
                {colorways.map((cw, idx) => (
                  <button
                    key={cw.name}
                    type="button"
                    aria-label={cw.name}
                    onClick={() => setSelectedColorIndex(idx)}
                    className={`w-9 h-9 rounded-full ${cw.swatchClass} ${
                      selectedColorIndex === idx
                        ? 'ring-2 ring-offset-2 ring-offset-surface ring-accent'
                        : 'hover:ring-2 hover:ring-offset-2 hover:ring-offset-surface hover:ring-primary'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* UK/IND Size Selector (6–11) */}
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-label text-label-md uppercase text-on-surface">
                    Select Size (UK / IND)
                  </span>
                  {sizeStockCount > 0 && (
                    <span className="font-label text-label-sm text-success">
                      {totalStock} pairs in stock
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="font-label text-label-sm uppercase text-on-surface-variant underline hover:text-on-surface"
                >
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-3 gap-gutter-sm">
                {sizes.map((size) => {
                  const available = isSizeAvailable(product, size);
                  const active = selectedSize === size && available;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      onClick={() => setSelectedSize(size)}
                      className={`rounded min-h-[44px] py-2.5 font-label text-label-md tabular-nums ${
                        !available
                          ? 'border border-outline-variant bg-surface-container-low text-on-surface-variant opacity-40 line-through cursor-not-allowed'
                          : active
                          ? 'border-2 border-primary bg-primary text-on-primary'
                          : 'border border-outline-variant bg-surface hover:border-primary'
                      }`}
                    >
                      Size {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + CTAs */}
            <div className="flex flex-col gap-gutter-md pt-gutter-xs">
              <div className="flex items-center gap-gutter-md">
                <span className="font-label text-label-md uppercase text-on-surface">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-11 inline-flex items-center justify-center hover:bg-surface-container-low rounded-l-full"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      remove
                    </span>
                  </button>
                  <span className="w-10 text-center font-label text-label-lg tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-11 h-11 inline-flex items-center justify-center hover:bg-surface-container-low rounded-r-full"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      add
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-gutter-sm">
                  <button
                    type="button"
                    disabled={totalStock <= 0}
                    onClick={handleAddToCart}
                    className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary text-on-primary px-gutter-xl py-3 font-label text-label-lg uppercase tracking-wider hover:bg-primary-hover transition-colors duration-state-change disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      shopping_bag
                    </span>
                    <span>{totalStock > 0 ? 'ADD TO CART' : 'OUT OF STOCK'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={totalStock <= 0}
                    onClick={handleBuyNow}
                    className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-gutter-sm rounded-full border-2 border-primary bg-surface-container-low text-primary px-gutter-xl py-3 font-label text-label-lg uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-colors duration-state-change disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      bolt
                    </span>
                    <span>BUY NOW</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  className={`w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm rounded-full border px-gutter-xl py-2.5 font-label text-label-md uppercase tracking-wider transition-colors duration-state-change ${
                    isWishlisted
                      ? 'border-accent bg-accent-soft text-accent-light'
                      : 'border-outline-variant bg-surface text-on-surface hover:border-primary hover:bg-surface-container-low'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}
                    aria-hidden="true"
                  >
                    favorite
                  </span>
                  <span>{isWishlisted ? 'SAVED IN WISHLIST' : 'ADD TO WISHLIST'}</span>
                </button>
              </div>
            </div>

            {/* Description & Specifications */}
            <div className="flex flex-col gap-gutter-md pt-gutter-lg border-t border-outline-variant">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface uppercase mb-gutter-xs">
                  Description
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {product.description}
                </p>
              </div>
              <div className="rounded-md bg-surface-container-low p-gutter-md grid grid-cols-2 gap-gutter-sm">
                <div>
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    Brand
                  </p>
                  <p className="font-body text-body-sm text-on-surface">{product.brand}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    Category
                  </p>
                  <p className="font-body text-body-sm text-on-surface">{product.category}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    SKU
                  </p>
                  <p className="font-mono text-mono-sm text-on-surface">
                    {product.specs?.sku || `SX-${String(product.id).padStart(3, '0')}`}
                  </p>
                </div>
                <div>
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    Available Stock
                  </p>
                  <p className="font-body text-body-sm text-on-surface tabular-nums">
                    {totalStock} pairs
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="mt-section-lg pt-section-sm border-t border-outline-variant">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-lg">
            <h2 className="font-headline text-headline-md text-on-surface uppercase">
              Customer Reviews ({product.reviewCount ?? product.reviews?.length ?? 2})
            </h2>
            <button
              type="button"
              onClick={() => setReviewOpen((prev) => !prev)}
              className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm uppercase hover:border-primary"
            >
              {reviewOpen ? 'Close Form' : 'Write a Review'}
            </button>
          </div>

          {reviewOpen && (
            <form
              onSubmit={handleReviewSubmit}
              className="mb-gutter-lg rounded-md border border-outline-variant bg-surface-container-low p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
            >
              <input
                type="text"
                required
                placeholder="Your Name"
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm"
              />
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                aria-label="Rating"
                className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm"
              >
                <option value={5}>5 Stars — Exceptional</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Solid</option>
              </select>
              <textarea
                required
                rows={3}
                placeholder="Share fit, comfort, and material impressions..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="sm:col-span-2 rounded border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm"
              />
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="rounded-full bg-primary text-on-primary px-gutter-xl py-gutter-sm font-label text-label-md uppercase hover:bg-primary-hover"
                >
                  Submit Review
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            {(product.reviews?.length > 0
              ? product.reviews
              : [
                  {
                    id: 'default-rev-1',
                    author: 'Siddharth Rao',
                    meta: 'Verified Buyer · Size 9',
                    text: `True to size on ${product.name}. Cushioning and build quality feel crisp right out of the box.`,
                  },
                  {
                    id: 'default-rev-2',
                    author: 'Meera Deshmukh',
                    meta: 'Verified Buyer · Size 7',
                    text: 'Zero break-in time. Great daily wear across Mumbai streets.',
                  },
                ]
            ).map((rev) => (
              <article
                key={rev.id}
                className="rounded-md border border-outline-variant p-gutter-lg"
              >
                <div className="flex items-center justify-between mb-gutter-sm">
                  <span className="font-title text-title-md text-on-surface">
                    {rev.author}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {rev.meta}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">
                  &ldquo;{rev.text}&rdquo;
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-section-lg pt-section-sm border-t border-outline-variant">
          <h2 className="font-headline text-headline-md text-on-surface uppercase mb-gutter-lg">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-gutter-lg">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                to={`/product/${rel.id}`}
                className="group rounded-md border border-outline-variant overflow-hidden bg-surface min-w-0"
              >
                <div className="aspect-square bg-surface-container-low overflow-hidden">
                  <SneakerImage
                    src={getPrimaryImage(rel)}
                    alt={rel.name}
                    brand={rel.brand}
                    category={rel.category}
                    className="w-full h-full object-cover shoe-studio-sync transition-transform duration-card-hover group-hover:scale-105"
                  />
                </div>
                <div className="p-2.5 sm:p-gutter-md flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-gutter-sm min-w-0">
                  <span className="font-title text-xs sm:text-title-md text-on-surface truncate">
                    {rel.name}
                  </span>
                  <span className="font-title text-xs sm:text-title-md text-on-surface tabular-nums shrink-0">
                    {formatINR(getSellingPrice(rel))}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Size Conversion Guide"
          onClick={() => setSizeGuideOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-gutter-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90svh] overflow-y-auto rounded-xl bg-surface border border-outline-variant p-4 sm:p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-sm uppercase text-on-surface">
                UK / EU / CM Size Guide
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-surface-container-low"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <table className="w-full text-left font-body text-body-sm tabular-nums">
              <thead>
                <tr className="border-b border-outline-variant text-on-surface-variant font-label uppercase text-label-sm">
                  <th className="py-2">UK / IND</th>
                  <th className="py-2">EU</th>
                  <th className="py-2">Foot Length (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {[
                  [6, '40', '25.0'],
                  [7, '41', '26.0'],
                  [8, '42', '27.0'],
                  [9, '43', '27.5'],
                  [10, '44', '28.5'],
                  [11, '45', '29.5'],
                ].map(([uk, eu, cm]) => (
                  <tr key={uk}>
                    <td className="py-2 font-title">Size {uk}</td>
                    <td className="py-2 text-on-surface-variant">EU {eu}</td>
                    <td className="py-2 text-on-surface-variant">{cm} cm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
}
