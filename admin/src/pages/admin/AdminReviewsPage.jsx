import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import SneakerImage from '../../components/SneakerImage.jsx';
import {
  deleteProductReview,
  selectAllProducts,
} from '../../store/slices/catalogSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import { getCutoutImage, getPrimaryImage } from '../../utils/productHelpers.js';

export default function AdminReviewsPage() {
  const dispatch = useDispatch();
  const products = useSelector(selectAllProducts);
  const [minStars, setMinStars] = useState(0);

  const reviews = useMemo(() => {
    const list = [];
    for (const p of products) {
      for (const r of p.reviews || []) {
        list.push({
          ...r,
          productId: p.id,
          productName: p.name,
          productCutout: getCutoutImage(p),
          productFallback: getPrimaryImage(p),
          productBrand: p.brand,
        });
      }
    }
    return list.filter((r) => (r.rating || 5) >= minStars);
  }, [products, minStars]);

  const handleRemoveReview = async (productId, reviewId) => {
    try {
      await dispatch(deleteProductReview({ productId, reviewId })).unwrap();
      dispatch(showToast('Review removed from product'));
    } catch {
      dispatch(showToast('Could not remove review'));
    }
  };

  return (
    <AdminLayout
      title="Collector Reviews"
      subtitle="Moderate verified sneaker reviews persisted across the SNEAKERX product catalog."
    >
      <div className="flex flex-col gap-6">
        <section className="glass-panel rounded-none p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono text-xs uppercase text-[#D6CBBB]">
            Showing {reviews.length} persisted reviews
          </span>
          <div className="flex items-center gap-2">
            {[0, 5, 4].map((stars) => (
              <button
                key={stars}
                type="button"
                onClick={() => setMinStars(stars)}
                className={`border px-3.5 py-1.5 font-mono text-xs uppercase transition-colors ${
                  minStars === stars
                    ? 'border-[#F3EBDD] bg-[#F3EBDD] text-[#251B1D] font-bold'
                    : 'border-[#F3EBDD]/15 bg-[#140D0F] text-[#D6CBBB] hover:border-[#F3EBDD]/40 hover:text-[#F3EBDD]'
                }`}
              >
                {stars === 0 ? 'All Ratings' : `${stars}★+`}
              </button>
            ))}
          </div>
        </section>

        {reviews.length === 0 ? (
          <section className="glass-panel rounded-none p-10 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-[#D6CBBB]/45">
              reviews
            </span>
            <h2 className="font-headline text-2xl uppercase text-[#F3EBDD]">No Reviews Yet</h2>
            <p className="font-body text-sm text-[#D6CBBB]/70 max-w-md">
              Customer sneaker reviews submitted on the storefront will appear here for moderation.
            </p>
          </section>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <article
                key={`${rev.productId}-${rev.id}`}
                className="glass-panel rounded-none p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#251B1D] border border-[#F3EBDD]/15 p-1 flex items-center justify-center shrink-0">
                      <SneakerImage
                        src={rev.productCutout}
                        fallbackSrc={rev.productFallback}
                        alt={rev.productName}
                        brand={rev.productBrand}
                        compact
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="font-title text-sm text-[#F3EBDD]">{rev.productName}</p>
                      <p className="font-mono text-[11px] text-[#D6CBBB]">
                        {rev.author} · {rev.meta}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#F6C48C]">
                    {'★'.repeat(rev.rating || 5)}
                  </span>
                </div>

                <p className="font-body text-sm text-[#F3EBDD]/90">&ldquo;{rev.text}&rdquo;</p>

                <div className="flex justify-end pt-2 border-t border-[#F3EBDD]/10">
                  <button
                    type="button"
                    onClick={() => handleRemoveReview(rev.productId, rev.id)}
                    className="inline-flex items-center gap-1 font-mono text-[11px] uppercase text-[#D6CBBB]/60 hover:text-red-300"
                  >
                    <span className="material-symbols-outlined text-[15px]">delete</span>
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
