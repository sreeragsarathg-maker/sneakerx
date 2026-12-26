import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import SneakerImage from '../../components/SneakerImage.jsx';
import {
  deleteProduct,
  selectAllProducts,
  selectBrandNames,
  selectCategoryNames,
  selectLimitedEditionProducts,
  updateProduct,
} from '../../store/slices/catalogSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import { formatINR } from '../../utils/formatters.js';
import {
  getCutoutImage,
  getDiscountPercent,
  getOriginalPrice,
  getPrimaryImage,
  getSellingPrice,
  getTotalStock,
  isSizeAvailable,
} from '../../utils/productHelpers.js';

export default function AdminProductsPage() {
  const dispatch = useDispatch();
  const products = useSelector(selectAllProducts);
  const vaultProducts = useSelector(selectLimitedEditionProducts);
  const categoryNames = useSelector(selectCategoryNames);
  const brandNames = useSelector(selectBrandNames);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const vaultIds = useMemo(
    () => new Set(vaultProducts.map((p) => String(p.id))),
    [vaultProducts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (brandFilter !== 'all' && p.brand !== brandFilter) return false;
      if (collectionFilter === 'vault' && !vaultIds.has(String(p.id))) return false;
      if (collectionFilter === 'featured' && !p.featured) return false;
      const st = p.status || 'active';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });
  }, [products, search, categoryFilter, brandFilter, collectionFilter, statusFilter, vaultIds]);

  const handleToggleStatus = async (product) => {
    const nextStatus = product.status === 'inactive' ? 'active' : 'inactive';
    try {
      await dispatch(
        updateProduct({ id: product.id, updates: { status: nextStatus } })
      ).unwrap();
      dispatch(showToast(`${product.name} marked ${nextStatus.toUpperCase()}`));
    } catch {
      dispatch(showToast('Failed to update product status'));
    }
  };

  const handleToggleVault = async (product) => {
    const nextVault = !Boolean(product.limitedEdition);
    try {
      await dispatch(
        updateProduct({ id: product.id, updates: { limitedEdition: nextVault } })
      ).unwrap();
      dispatch(
        showToast(
          nextVault
            ? `${product.name} added to Limited Vault`
            : `${product.name} removed from Limited Vault`
        )
      );
    } catch {
      dispatch(showToast('Failed to update Limited Vault status'));
    }
  };

  const handleDelete = async (product) => {
    try {
      await dispatch(deleteProduct(product.id)).unwrap();
      setConfirmDeleteId(null);
      dispatch(showToast(`Deleted ${product.name} from catalog`));
    } catch {
      dispatch(showToast('Failed to delete product'));
    }
  };

  return (
    <AdminLayout
      title="Product Management"
      subtitle={`Managing ${products.length} footwear listings across ${brandNames.length} brands · ${vaultProducts.length} curated in Limited Vault.`}
    >
      <div className="flex flex-col gap-6">
        {/* Search & Filters Toolbar */}
        <section className="glass-panel rounded-none p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <span
              className="material-symbols-outlined text-[18px] text-[#D6CBBB]/55 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shoe name, brand, or ID..."
              className="w-full rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] pl-10 pr-4 py-2.5 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex border border-[#F3EBDD]/20 bg-[#140D0F] p-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'vault', label: `Vault (${vaultProducts.length})` },
                { id: 'featured', label: 'Featured' },
              ].map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setCollectionFilter(col.id)}
                  className={`px-3 py-1 font-mono text-[11px] uppercase transition-colors ${
                    collectionFilter === col.id
                      ? 'bg-[#541C2A] text-[#F3EBDD] font-bold border border-[#F3EBDD]/30'
                      : 'text-[#D6CBBB]/70 hover:text-[#F3EBDD]'
                  }`}
                >
                  {col.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-3 py-2 font-mono text-xs uppercase text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categoryNames.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by brand"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-3 py-2 font-mono text-xs uppercase text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
            >
              <option value="all">All Brands</option>
              {brandNames.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <div className="inline-flex border border-[#F3EBDD]/20 bg-[#140D0F] p-1">
              {['all', 'active', 'inactive'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 font-mono text-[11px] uppercase transition-colors ${
                    statusFilter === st
                      ? 'bg-[#F3EBDD] text-[#251B1D] font-bold'
                      : 'text-[#D6CBBB]/70 hover:text-[#F3EBDD]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <Link
              to="/products/new"
              className="inline-flex items-center gap-1.5 bg-[#F3EBDD] text-[#251B1D] border border-[#F3EBDD] px-4 py-2 font-mono text-xs uppercase font-bold tracking-wider hover:bg-white transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                add
              </span>
              <span>Add Product</span>
            </Link>
          </div>
        </section>

        {/* Mobile & Tablet Card Grid (< 1024px) */}
        <section className="lg:hidden">
          {filtered.length === 0 ? (
            <div className="glass-panel rounded-none py-12 px-4 text-center text-[#D6CBBB]/70">
              No products match the current search or filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((product) => {
                const totalStock = getTotalStock(product);
                const availableSizes = (product.sizes || []).filter((s) =>
                  isSizeAvailable(product, s)
                );
                const originalPrice = getOriginalPrice(product);
                const sellingPrice = getSellingPrice(product);
                const discountPct = getDiscountPercent(product);
                const isActive = product.status !== 'inactive';
                const isVault = Boolean(product.limitedEdition);

                return (
                  <article
                    key={product.id}
                    className="glass-panel rounded-none p-4 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 shrink-0 bg-[#251B1D] border border-[#F3EBDD]/15 p-1 flex items-center justify-center">
                        <SneakerImage
                          src={getCutoutImage(product)}
                          fallbackSrc={getPrimaryImage(product)}
                          alt={product.name}
                          brand={product.brand}
                          compact
                          className="w-full h-full object-contain"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="border border-[#F3EBDD]/15 bg-[#180E11] px-2 py-0.5 font-mono text-[10px] text-[#D6CBBB]">
                            {product.category}
                          </span>
                          {product.featured && (
                            <span className="px-1.5 py-0.5 bg-[#251B1D] border border-[#F3EBDD]/25 font-mono text-[9px] uppercase text-[#F3EBDD]">
                              FEATURED
                            </span>
                          )}
                          {isVault && (
                            <span className="px-1.5 py-0.5 bg-[#541C2A] border border-[#F3EBDD]/40 font-mono text-[9px] uppercase text-[#F3EBDD]">
                              VAULT
                            </span>
                          )}
                        </div>
                        <p className="font-title text-base text-[#F3EBDD] truncate">
                          {product.name}
                        </p>
                        <p className="font-mono text-[11px] text-[#D6CBBB]/65">
                          {product.brand} · #{product.id}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 border-y border-[#F3EBDD]/10 py-3">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-[#D6CBBB]/60 block">
                          Price
                        </span>
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="font-mono text-sm font-bold text-[#F3EBDD] tabular-nums">
                            {formatINR(sellingPrice)}
                          </span>
                          {originalPrice > sellingPrice && (
                            <span className="font-mono text-[11px] text-[#D6CBBB]/50 line-through tabular-nums">
                              {formatINR(originalPrice)}
                            </span>
                          )}
                          {discountPct > 0 && (
                            <span className="bg-[#541C2A] border border-[#F3EBDD]/30 px-1.5 py-0.5 font-mono text-[9px] text-[#F3EBDD]">
                              -{discountPct}%
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase text-[#D6CBBB]/60 block">
                          Stock &amp; Sizes
                        </span>
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums block ${
                            totalStock <= 15 ? 'text-[#F6C48C]' : 'text-[#F3EBDD]'
                          }`}
                        >
                          {totalStock} pairs · {availableSizes.join(', ') || 'None'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleVault(product)}
                          className={`px-2.5 py-1.5 border font-mono text-[10px] uppercase transition-colors ${
                            isVault
                              ? 'bg-[#541C2A] border-[#F3EBDD]/50 text-[#F3EBDD]'
                              : 'bg-[#160F11] border-[#F3EBDD]/15 text-[#D6CBBB]/75 hover:border-[#F3EBDD]/45 hover:text-[#F3EBDD]'
                          }`}
                        >
                          {isVault ? 'VAULT ✓' : '+ VAULT'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(product)}
                          className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] uppercase transition-colors ${
                            isActive
                              ? 'border-[#F3EBDD]/30 bg-[#F3EBDD]/10 text-[#F3EBDD]'
                              : 'border-[#F3EBDD]/10 bg-[#140D0F] text-[#D6CBBB]/45'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-[#4ADE80]' : 'bg-[#D6CBBB]/35'
                            }`}
                          />
                          <span>{isActive ? 'Active' : 'Inactive'}</span>
                        </button>
                      </div>

                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/products/edit/${product.id}`}
                          aria-label={`Edit ${product.name}`}
                          className="inline-flex items-center gap-1 border border-[#F3EBDD]/20 bg-[#1B1215] px-2.5 py-1.5 font-mono text-[11px] uppercase text-[#F3EBDD] hover:border-[#F3EBDD] hover:bg-[#541C2A]/50"
                        >
                          <span className="material-symbols-outlined text-[15px]">edit</span>
                          <span>Edit</span>
                        </Link>
                        {confirmDeleteId === product.id ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            className="inline-flex items-center gap-1 border border-red-400/60 bg-red-950/60 px-2.5 py-1.5 font-mono text-[11px] uppercase text-red-200 hover:bg-red-900/70"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="inline-flex items-center gap-1 border border-[#F3EBDD]/15 bg-[#1B1215] px-2.5 py-1.5 font-mono text-[11px] uppercase text-[#D6CBBB]/70 hover:border-red-400/50 hover:text-red-300"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Desktop Product Table (>= 1024px) */}
        <section className="hidden lg:block glass-panel rounded-none overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F3EBDD]/15 bg-[#180E11] font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]/75">
                  <th className="py-3.5 px-4">Sneaker</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Discount Price</th>
                  <th className="py-3.5 px-4">Available Sizes</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Vault &amp; Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EBDD]/[0.08] font-body text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[#D6CBBB]/70">
                      No products match the current search or filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((product) => {
                    const totalStock = getTotalStock(product);
                    const availableSizes = (product.sizes || []).filter((s) =>
                      isSizeAvailable(product, s)
                    );
                    const originalPrice = getOriginalPrice(product);
                    const sellingPrice = getSellingPrice(product);
                    const discountPct = getDiscountPercent(product);
                    const isActive = product.status !== 'inactive';
                    const isVault = Boolean(product.limitedEdition);

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-[#541C2A]/15 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3 min-w-[240px]">
                            <div className="w-12 h-12 shrink-0 bg-[#251B1D] border border-[#F3EBDD]/15 p-1 flex items-center justify-center relative overflow-hidden">
                              <SneakerImage
                                src={getCutoutImage(product)}
                                fallbackSrc={getPrimaryImage(product)}
                                alt={product.name}
                                brand={product.brand}
                                compact
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-title text-[#F3EBDD] truncate">
                                  {product.name}
                                </p>
                                {product.featured && (
                                  <span className="px-1.5 py-0.5 bg-[#251B1D] border border-[#F3EBDD]/25 font-mono text-[9px] uppercase text-[#F3EBDD]">
                                    FEATURED
                                  </span>
                                )}
                                {isVault && (
                                  <span className="px-1.5 py-0.5 bg-[#541C2A] border border-[#F3EBDD]/40 font-mono text-[9px] uppercase text-[#F3EBDD]">
                                    VAULT
                                  </span>
                                )}
                              </div>
                              <p className="font-mono text-[11px] text-[#D6CBBB]/65">
                                {product.brand} · #{product.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="border border-[#F3EBDD]/15 bg-[#180E11] px-2.5 py-1 font-mono text-xs text-[#D6CBBB]">
                            {product.category}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 font-mono text-xs text-[#D6CBBB]/55 line-through tabular-nums">
                          {formatINR(originalPrice)}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-semibold text-[#F3EBDD] tabular-nums">
                              {formatINR(sellingPrice)}
                            </span>
                            {discountPct > 0 && (
                              <span className="bg-[#541C2A] border border-[#F3EBDD]/30 px-2 py-0.5 font-mono text-[10px] text-[#F3EBDD]">
                                -{discountPct}%
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1 max-w-[190px]">
                            {availableSizes.map((sz) => (
                              <span
                                key={sz}
                                className="border border-[#F3EBDD]/15 bg-[#160F11] px-1.5 py-0.5 font-mono text-[10px] text-[#D6CBBB]"
                              >
                                {sz}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums ${
                              totalStock <= 15 ? 'text-[#F6C48C]' : 'text-[#F3EBDD]'
                            }`}
                          >
                            {totalStock} pairs
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleVault(product)}
                              title={isVault ? 'Remove from Limited Vault' : 'Add to Limited Vault'}
                              className={`px-2.5 py-1 border font-mono text-[10px] uppercase transition-colors ${
                                isVault
                                  ? 'bg-[#541C2A] border-[#F3EBDD]/50 text-[#F3EBDD]'
                                  : 'bg-[#160F11] border-[#F3EBDD]/15 text-[#D6CBBB]/65 hover:border-[#F3EBDD]/45 hover:text-[#F3EBDD]'
                              }`}
                            >
                              {isVault ? 'VAULT ✓' : '+ VAULT'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleStatus(product)}
                              aria-label={`Toggle status for ${product.name}`}
                              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase transition-colors ${
                                isActive
                                  ? 'border-[#F3EBDD]/30 bg-[#F3EBDD]/10 text-[#F3EBDD]'
                                  : 'border-[#F3EBDD]/10 bg-[#140D0F] text-[#D6CBBB]/45'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isActive ? 'bg-[#4ADE80]' : 'bg-[#D6CBBB]/35'
                                }`}
                              />
                              <span>{isActive ? 'Active' : 'Inactive'}</span>
                            </button>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <Link
                              to={`/products/edit/${product.id}`}
                              aria-label={`Edit ${product.name}`}
                              className="inline-flex items-center gap-1 border border-[#F3EBDD]/20 bg-[#1B1215] px-2.5 py-1.5 font-mono text-[11px] uppercase text-[#F3EBDD] hover:border-[#F3EBDD] hover:bg-[#541C2A]/50 transition-colors"
                            >
                              <span className="material-symbols-outlined text-[15px]">
                                edit
                              </span>
                              <span>Edit</span>
                            </Link>

                            {confirmDeleteId === product.id ? (
                              <button
                                type="button"
                                onClick={() => handleDelete(product)}
                                className="inline-flex items-center gap-1 border border-red-400/60 bg-red-950/60 px-2.5 py-1.5 font-mono text-[11px] uppercase text-red-200 hover:bg-red-900/70"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product.id)}
                                aria-label={`Delete ${product.name}`}
                                className="inline-flex items-center gap-1 border border-[#F3EBDD]/15 bg-[#1B1215] px-2.5 py-1.5 font-mono text-[11px] uppercase text-[#D6CBBB]/70 hover:border-red-400/50 hover:text-red-300"
                              >
                                <span className="material-symbols-outlined text-[15px]">
                                  delete
                                </span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
