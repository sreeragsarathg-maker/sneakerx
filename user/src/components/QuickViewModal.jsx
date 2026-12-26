import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import SneakerImage from './SneakerImage.jsx';
import { ALL_SIZES } from '../data/products.js';
import { selectProductMap } from '../store/slices/catalogSlice.js';
import { addToCart } from '../store/slices/cartSlice.js';
import { closeQuickView, selectUI, showToast } from '../store/slices/uiSlice.js';
import { logUserActivity, selectUser } from '../store/slices/userSlice.js';
import { formatINR } from '../utils/formatters.js';
import {
  getOriginalPrice,
  getPrimaryImage,
  getSellingPrice,
  isSizeAvailable,
} from '../utils/productHelpers.js';

export default function QuickViewModal() {
  const dispatch = useDispatch();
  const { quickViewProductId } = useSelector(selectUI);
  const { profile } = useSelector(selectUser);
  const productMap = useSelector(selectProductMap);
  const product =
    quickViewProductId != null ? productMap[String(quickViewProductId)] : null;

  const [selectedSize, setSelectedSize] = useState(8);

  useEffect(() => {
    if (!product) return;
    const sizes = product.sizes?.length ? product.sizes : ALL_SIZES;
    const defaultSize =
      sizes.find((s) => isSizeAvailable(product, s) && s === 8) ||
      sizes.find((s) => isSizeAvailable(product, s)) ||
      sizes[0];
    setSelectedSize(defaultSize);
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') dispatch(closeQuickView());
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, dispatch]);

  if (!product) return null;

  const sizes = product.sizes?.length ? product.sizes : ALL_SIZES;
  const sellingPrice = getSellingPrice(product);
  const originalPrice = getOriginalPrice(product);

  const handleAddToBag = async () => {
    try {
      await dispatch(
        addToCart({
          productId: product.id,
          size: selectedSize,
          colorway: product.colorways?.[0]?.name || 'Standard',
          quantity: 1,
        })
      ).unwrap();
      dispatch(
        logUserActivity({
          type: 'cart_add',
          userName: profile.name,
          userEmail: profile.email,
          productId: product.id,
          productName: product.name,
          detail: `Added ${product.name} (Size ${selectedSize}) via Quick View`,
        })
      );
      dispatch(showToast(`Added ${product.name} (Size ${selectedSize}) to bag`));
      dispatch(closeQuickView());
    } catch {
      dispatch(showToast('Could not update bag — check JSON Server connection'));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qv-title"
      onClick={() => dispatch(closeQuickView())}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-gutter-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-surface text-on-surface rounded-xl max-w-xl w-full max-h-[92svh] overflow-y-auto border border-outline-variant shadow-xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2">
          <div className="bg-surface-container-low aspect-[4/3] sm:aspect-square">
            <SneakerImage
              src={getPrimaryImage(product)}
              alt={product.name}
              brand={product.brand}
              category={product.category}
              className="w-full h-full object-cover shoe-studio-sync"
            />
          </div>

          <div className="p-4 sm:p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div>
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="min-w-0">
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    {product.brand} · {product.category}
                  </p>
                  <h3 id="qv-title" className="font-headline text-headline-md text-on-surface">
                    {product.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(closeQuickView())}
                  aria-label="Close quick view"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container-low shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <div className="flex items-baseline gap-gutter-sm mt-gutter-xs">
                <p className="font-title text-title-md text-on-surface tabular-nums">
                  {formatINR(sellingPrice)}
                </p>
                {originalPrice > sellingPrice && (
                  <p className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">
                    {formatINR(originalPrice)}
                  </p>
                )}
              </div>
              <p className="font-body text-body-sm text-on-surface-variant mt-gutter-sm">
                {product.description}
              </p>

              <div className="mt-gutter-md">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-gutter-xs">
                  Select Size (UK / IND)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {sizes.map((size) => {
                    const available = isSizeAvailable(product, size);
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={!available}
                        onClick={() => setSelectedSize(size)}
                        className={`rounded min-h-[42px] py-2 font-label text-label-sm tabular-nums transition-colors duration-state-change ${
                          !available
                            ? 'border border-outline-variant bg-surface-container-low text-on-surface-variant opacity-40 line-through cursor-not-allowed'
                            : active
                            ? 'border-2 border-primary bg-primary text-on-primary'
                            : 'border border-outline-variant bg-surface text-on-surface hover:border-primary'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
              <Link
                to={`/product/${product.id}`}
                onClick={() => dispatch(closeQuickView())}
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full bg-primary text-on-primary py-2.5 font-label text-label-md uppercase tracking-wider hover:bg-primary-hover"
              >
                View Full Details
              </Link>
              <button
                type="button"
                onClick={handleAddToBag}
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full border border-primary bg-surface text-on-surface py-2.5 font-label text-label-md uppercase tracking-wider hover:bg-surface-container-low"
              >
                Add to Bag · Size {selectedSize}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
