import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import SneakerImage from '../../components/SneakerImage.jsx';
import { ALL_SIZES } from '../../data/products.js';
import { selectAdmin } from '../../store/slices/adminSlice.js';
import { selectAllProducts, updateProduct } from '../../store/slices/catalogSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import {
  getCutoutImage,
  getPrimaryImage,
  getSizeStock,
  getTotalStock,
} from '../../utils/productHelpers.js';

export default function AdminInventoryPage() {
  const dispatch = useDispatch();
  const products = useSelector(selectAllProducts);
  const { settings } = useSelector(selectAdmin);
  const threshold = settings.lowStockThreshold || 15;

  const [filterMode, setFilterMode] = useState('all');
  const [search, setSearch] = useState('');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .map((p) => {
        const sizes = p.sizes?.length ? p.sizes : ALL_SIZES;
        const sizeEntries = sizes.map((sz) => [String(sz), getSizeStock(p, sz)]);
        const total = getTotalStock(p);
        const hasLow = total > 0 && total <= threshold;
        const hasOut = total === 0 || sizeEntries.some(([, c]) => Number(c) === 0);
        return { product: p, sizeEntries, total, hasLow, hasOut };
      })
      .filter((row) => {
        if (q && !`${row.product.name} ${row.product.brand}`.toLowerCase().includes(q)) {
          return false;
        }
        if (filterMode === 'low') return row.hasLow;
        if (filterMode === 'out') return row.hasOut;
        return true;
      });
  }, [products, search, filterMode, threshold]);

  const handleAdjustSize = async (product, sizeKey, delta) => {
    const sizes = product.sizes?.length ? product.sizes : ALL_SIZES;
    const nextStockBySize = {};
    for (const sz of sizes) {
      nextStockBySize[String(sz)] = getSizeStock(product, sz);
    }
    const current = Number(nextStockBySize[sizeKey] || 0);
    nextStockBySize[sizeKey] = Math.max(0, current + delta);

    const nextTotal = Object.values(nextStockBySize).reduce(
      (sum, c) => sum + Number(c || 0),
      0
    );
    const nextOut = Object.entries(nextStockBySize)
      .filter(([, count]) => Number(count) === 0)
      .map(([sz]) => Number(sz));

    try {
      await dispatch(
        updateProduct({
          id: product.id,
          updates: {
            stock: nextTotal,
            stockBySize: nextStockBySize,
            outOfStockSizes: nextOut,
          },
        })
      ).unwrap();
      dispatch(
        showToast(
          `${product.name} Size ${sizeKey}: ${nextStockBySize[sizeKey]} (Total: ${nextTotal})`
        )
      );
    } catch {
      dispatch(showToast('Could not update stock'));
    }
  };

  return (
    <AdminLayout
      title="Inventory Matrix"
      subtitle={`Per-size stock ledger across ${products.length} shoes (Low-stock alert: ≤ ${threshold} total pairs).`}
    >
      <div className="flex flex-col gap-6">
        <section className="glass-panel rounded-none p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <span className="material-symbols-outlined text-[18px] text-[#D6CBBB]/55 absolute left-3.5 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sneaker inventory..."
              className="w-full rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] pl-10 pr-4 py-2 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
            />
          </div>

          <div className="inline-flex border border-[#F3EBDD]/20 bg-[#140D0F] p-1">
            {[
              { id: 'all', label: `All (${products.length})` },
              { id: 'low', label: 'Low Stock' },
              { id: 'out', label: 'Out of Stock' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFilterMode(m.id)}
                className={`px-3.5 py-1.5 font-mono text-xs uppercase transition-colors ${
                  filterMode === m.id
                    ? 'bg-[#F3EBDD] text-[#251B1D] font-bold'
                    : 'text-[#D6CBBB]/70 hover:text-[#F3EBDD]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-4">
          {rows.slice(0, 30).map(({ product, sizeEntries, total }) => (
            <article
              key={product.id}
              className="glass-panel rounded-none p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="flex items-center gap-3.5 min-w-0 w-full lg:w-auto lg:min-w-[240px]">
                <div className="w-14 h-14 shrink-0 bg-[#251B1D] border border-[#F3EBDD]/15 p-1 flex items-center justify-center">
                  <SneakerImage
                    src={getCutoutImage(product)}
                    fallbackSrc={getPrimaryImage(product)}
                    alt={product.name}
                    brand={product.brand}
                    compact
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-title text-base text-[#F3EBDD]">{product.name}</p>
                    {product.limitedEdition && (
                      <span className="px-1.5 py-0.5 bg-[#541C2A] border border-[#F3EBDD]/30 font-mono text-[9px] uppercase text-[#F3EBDD]">
                        VAULT
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-xs text-[#D6CBBB]/70">
                    {product.brand} · <span className="text-[#F3EBDD] font-bold">{total} total</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 flex-1">
                {sizeEntries.map(([sizeKey, count]) => {
                  const qty = Number(count || 0);
                  const tone =
                    qty === 0
                      ? 'border-red-400/45 bg-red-950/45 text-red-200'
                      : qty <= 3
                      ? 'border-[#F6C48C]/45 bg-[#541C2A]/55 text-[#F6C48C]'
                      : 'border-[#F3EBDD]/15 bg-[#160F11] text-[#F3EBDD]';

                  return (
                    <div
                      key={sizeKey}
                      className={`border px-2.5 py-2 flex items-center gap-2 ${tone}`}
                    >
                      <span className="font-mono text-[11px] uppercase opacity-75">
                        SZ {sizeKey}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustSize(product, sizeKey, -1)}
                        className="w-5 h-5 border border-[#F3EBDD]/15 bg-[#21171A] hover:border-[#F3EBDD] font-mono text-xs"
                        aria-label={`Decrease stock for ${product.name} size ${sizeKey}`}
                      >
                        −
                      </button>
                      <span className="font-mono text-xs font-bold tabular-nums min-w-[18px] text-center">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustSize(product, sizeKey, 1)}
                        className="w-5 h-5 border border-[#F3EBDD]/15 bg-[#21171A] hover:border-[#F3EBDD] font-mono text-xs"
                        aria-label={`Increase stock for ${product.name} size ${sizeKey}`}
                      >
                        +
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
