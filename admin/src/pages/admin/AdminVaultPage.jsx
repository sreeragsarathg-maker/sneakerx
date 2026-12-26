import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import SneakerImage from '../../components/SneakerImage.jsx';
import {
  selectAllProducts,
  selectLimitedEditionProducts,
  updateProduct,
} from '../../store/slices/catalogSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import { formatINR } from '../../utils/formatters.js';
import {
  getCutoutImage,
  getOriginalPrice,
  getPrimaryImage,
  getSellingPrice,
  getTotalStock,
} from '../../utils/productHelpers.js';

const RAW_USER_URL = String(import.meta.env.VITE_USER_URL || '')
  .trim()
  .replace(/\/+$/, '');
const USER_URL = RAW_USER_URL || (import.meta.env.DEV ? 'http://localhost:5173' : '');
const VAULT_CAP = 50;

/** Dedicated Admin Limited Edition Vault curation room matching storefront Dark Vault aesthetic. */
export default function AdminVaultPage() {
  const dispatch = useDispatch();
  const products = useSelector(selectAllProducts);
  const vaultProducts = useSelector(selectLimitedEditionProducts);

  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);

  const totalVaultUnits = useMemo(
    () => vaultProducts.reduce((sum, p) => sum + getTotalStock(p), 0),
    [vaultProducts]
  );

  const totalVaultValue = useMemo(
    () =>
      vaultProducts.reduce(
        (sum, p) => sum + getTotalStock(p) * getSellingPrice(p),
        0
      ),
    [vaultProducts]
  );

  const promotable = useMemo(() => {
    const vaultIds = new Set(vaultProducts.map((p) => String(p.id)));
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => !vaultIds.has(String(p.id)))
      .filter((p) => {
        if (!q) return true;
        return `${p.name} ${p.brand} ${p.category} ${p.id}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 12);
  }, [products, vaultProducts, search]);

  const handleToggleVault = async (product, nextState) => {
    setBusyId(product.id);
    try {
      await dispatch(
        updateProduct({
          id: product.id,
          updates: { limitedEdition: nextState },
        })
      ).unwrap();
      dispatch(
        showToast(
          nextState
            ? `${product.name} added to Limited Vault`
            : `${product.name} removed from Limited Vault`
        )
      );
    } catch {
      dispatch(showToast('Could not update Limited Edition status'));
    } finally {
      setBusyId(null);
    }
  };

  const handleStockBump = async (product, delta) => {
    const nextStock = Math.max(0, getTotalStock(product) + delta);
    setBusyId(product.id);
    try {
      await dispatch(
        updateProduct({
          id: product.id,
          updates: { stock: nextStock },
        })
      ).unwrap();
      dispatch(showToast(`${product.name} allocation set to ${nextStock} pairs`));
    } catch {
      dispatch(showToast('Could not adjust vault allocation'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminLayout
      title="Limited Edition Vault"
      subtitle="Curate the exact sneaker lineup rendered exclusively on the Storefront Dark Vault Lounge."
    >
      <div className="flex flex-col gap-6">
        {/* Vault Telemetry Strip */}
        <section className="glass-panel rounded-none p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative overflow-hidden">
          <div className="vault-crimson-glow absolute inset-0 pointer-events-none opacity-65" aria-hidden="true" />
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-5 flex-1">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6CBBB]">
                CURATED VAULT SILHOUETTES
              </span>
              <p className="font-headline text-3xl text-[#F3EBDD] tabular-nums mt-1">
                {String(vaultProducts.length).padStart(2, '0')} PAIRS ACTIVE
              </p>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6CBBB]">
                VAULT ALLOCATION STOCK
              </span>
              <p className="font-headline text-3xl text-[#F3EBDD] tabular-nums mt-1">
                {totalVaultUnits} UNITS
              </p>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6CBBB]">
                VAULT INVENTORY VALUE
              </span>
              <p className="font-headline text-3xl text-[#F6C48C] tabular-nums mt-1">
                {formatINR(totalVaultValue)}
              </p>
            </div>
          </div>

          {USER_URL ? (
            <a
              href={`${USER_URL}/limited-edition`}
              target="_blank"
              rel="noreferrer"
              className="relative z-10 inline-flex items-center justify-center gap-2 bg-[#F3EBDD] text-[#251B1D] border border-[#F3EBDD] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] hover:bg-white transition-colors shrink-0"
            >
              <span>Preview Live Vault</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                open_in_new
              </span>
            </a>
          ) : null}
        </section>

        {/* Active Vault Drops Grid */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-[#F3EBDD]/15 pb-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D6CBBB]">
                LIVE ON STOREFRONT /LIMITED-EDITION
              </span>
              <h2 className="font-headline text-2xl uppercase text-[#F3EBDD] mt-0.5 tracking-wide">
                Curated Collector Lineup ({vaultProducts.length})
              </h2>
            </div>
          </div>

          {vaultProducts.length === 0 ? (
            <div className="glass-panel rounded-none p-10 text-center flex flex-col items-center gap-3">
              <p className="font-headline text-2xl uppercase text-[#F3EBDD]">
                No Limited Edition Sneakers Selected
              </p>
              <p className="font-body text-sm text-[#D6CBBB] max-w-md">
                Promote any sneaker from the catalog drawer below to feature it inside the exclusive Vault Lounge.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {vaultProducts.map((product, idx) => {
                const edNum = String(idx + 1).padStart(2, '0');
                const stock = getTotalStock(product);
                const fill = Math.max(8, Math.min(100, Math.round((stock / VAULT_CAP) * 100)));
                const sell = getSellingPrice(product);
                const mrp = getOriginalPrice(product);

                return (
                  <article
                    key={product.id}
                    className="glass-card glass-card-crimson rounded-none flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="flex items-center justify-between px-4 py-3 border-b border-[#F3EBDD]/10 bg-[#180E11]">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#F3EBDD]">
                          VAULT-{edNum} · ID #{product.id}
                        </span>
                        <span
                          className={`px-2 py-0.5 border font-mono text-[10px] uppercase tracking-wider ${
                            stock <= 20
                              ? 'bg-[#541C2A] border-[#F6C48C]/45 text-[#F6C48C]'
                              : 'bg-[#160F11] border-[#F3EBDD]/20 text-[#D6CBBB]'
                          }`}
                        >
                          {stock} IN VAULT
                        </span>
                      </div>

                      <div className="relative aspect-[16/10] bg-gradient-to-b from-[#2B151B] via-[#1B1215] to-[#160F11] border-b border-[#F3EBDD]/10 p-5 flex items-center justify-center overflow-hidden">
                        <div className="vault-crimson-glow absolute inset-0 pointer-events-none" />
                        <span
                          aria-hidden="true"
                          className="font-headline text-[110px] leading-none text-[#F3EBDD]/[0.05] select-none pointer-events-none absolute"
                        >
                          {edNum}
                        </span>
                        <SneakerImage
                          src={getCutoutImage(product)}
                          fallbackSrc={getPrimaryImage(product)}
                          alt={product.name}
                          brand={product.brand}
                          category={product.category}
                          className="relative z-10 w-full h-full object-contain vault-shoe-shadow"
                        />
                      </div>
                    </div>

                    <div className="p-5 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D6CBBB]">
                            {product.brand} · {product.category}
                          </p>
                          <h3 className="font-headline text-2xl uppercase text-[#F3EBDD] truncate mt-0.5">
                            {product.name}
                          </h3>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-headline text-2xl text-[#F3EBDD] tabular-nums block">
                            {formatINR(sell)}
                          </span>
                          {mrp > sell && (
                            <span className="font-mono text-xs text-[#D6CBBB]/50 line-through tabular-nums">
                              {formatINR(mrp)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Scarcity Progress Bar */}
                      <div className="h-1 w-full bg-[#F3EBDD]/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#541C2A] to-[#F3EBDD]"
                          style={{ width: `${fill}%` }}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F3EBDD]/10">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === product.id}
                            onClick={() => handleStockBump(product, -5)}
                            className="px-2.5 py-1.5 border border-[#F3EBDD]/20 bg-[#160F11] font-mono text-[11px] text-[#F3EBDD] hover:border-[#F3EBDD] disabled:opacity-45"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            disabled={busyId === product.id}
                            onClick={() => handleStockBump(product, 5)}
                            className="px-2.5 py-1.5 border border-[#F3EBDD]/20 bg-[#160F11] font-mono text-[11px] text-[#F3EBDD] hover:border-[#F3EBDD] disabled:opacity-45"
                          >
                            +5
                          </button>
                          <Link
                            to={`/products/edit/${product.id}`}
                            className="px-2.5 py-1.5 border border-[#F3EBDD]/20 bg-[#160F11] font-mono text-[11px] uppercase text-[#D6CBBB] hover:text-[#F3EBDD] hover:border-[#F3EBDD]"
                          >
                            Edit
                          </Link>
                        </div>

                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => handleToggleVault(product, false)}
                          className="px-3 py-1.5 border border-[#9E3852]/55 bg-[#541C2A]/45 font-mono text-[10px] uppercase tracking-wider text-[#F3EBDD] hover:bg-[#541C2A] transition-colors disabled:opacity-45"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Promote Existing Catalog Shoes to Vault */}
        <section className="glass-panel rounded-none p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F3EBDD]/15 pb-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D6CBBB]">
                CURATE VAULT ACCESS
              </span>
              <h2 className="font-headline text-2xl uppercase text-[#F3EBDD] mt-0.5 tracking-wide">
                Add Sneakers to Limited Edition Vault
              </h2>
            </div>

            <div className="relative w-full sm:w-80">
              <span
                className="material-symbols-outlined text-[18px] text-[#D6CBBB]/60 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any sneaker to add..."
                className="w-full rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] pl-10 pr-4 py-2 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {promotable.map((shoe) => (
              <div
                key={shoe.id}
                className="border border-[#F3EBDD]/15 bg-[#191114]/90 p-3 flex items-center gap-3 hover:border-[#F3EBDD]/45 transition-colors"
              >
                <div className="w-14 h-12 shrink-0 bg-[#251B1D] border border-[#F3EBDD]/10 p-1 flex items-center justify-center">
                  <SneakerImage
                    src={getCutoutImage(shoe)}
                    fallbackSrc={getPrimaryImage(shoe)}
                    alt={shoe.name}
                    brand={shoe.brand}
                    compact
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-title text-xs text-[#F3EBDD] truncate">
                    {shoe.name}
                  </p>
                  <p className="font-mono text-[10px] text-[#D6CBBB]/70 truncate">
                    {shoe.brand} · {formatINR(getSellingPrice(shoe))}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === shoe.id}
                  onClick={() => handleToggleVault(shoe, true)}
                  className="px-2.5 py-1.5 bg-[#F3EBDD] text-[#251B1D] font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-white transition-colors shrink-0 disabled:opacity-45"
                >
                  + Vault
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
