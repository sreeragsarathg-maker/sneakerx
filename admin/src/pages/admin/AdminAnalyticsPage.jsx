import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import SalesChart from '../../components/admin/SalesChart.jsx';
import { selectAdmin } from '../../store/slices/adminSlice.js';
import {
  selectAllProducts,
  selectLimitedEditionProducts,
} from '../../store/slices/catalogSlice.js';
import { formatINR } from '../../utils/formatters.js';
import { getSellingPrice, getTotalStock } from '../../utils/productHelpers.js';

export default function AdminAnalyticsPage() {
  const products = useSelector(selectAllProducts);
  const vaultProducts = useSelector(selectLimitedEditionProducts);
  const { activities, orders } = useSelector(selectAdmin);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    for (const p of products) {
      const cat = p.category || 'Other';
      if (!map[cat]) map[cat] = { category: cat, catalogValue: 0, stock: 0, styles: 0 };
      const st = getTotalStock(p);
      map[cat].catalogValue += st * getSellingPrice(p);
      map[cat].stock += st;
      map[cat].styles += 1;
    }
    const list = Object.values(map).sort((a, b) => b.styles - a.styles);
    const maxStyles = Math.max(1, ...list.map((i) => i.styles));
    return list.map((i) => ({ ...i, share: Math.round((i.styles / maxStyles) * 100) }));
  }, [products]);

  const brandBreakdown = useMemo(() => {
    const map = {};
    for (const p of products) {
      const br = p.brand || 'SNEAKERX';
      if (!map[br]) map[br] = { brand: br, catalogValue: 0, stock: 0, styles: 0 };
      const st = getTotalStock(p);
      map[br].catalogValue += st * getSellingPrice(p);
      map[br].stock += st;
      map[br].styles += 1;
    }
    const list = Object.values(map).sort((a, b) => b.styles - a.styles);
    const maxStyles = Math.max(1, ...list.map((i) => i.styles));
    return list.map((i) => ({ ...i, share: Math.round((i.styles / maxStyles) * 100) }));
  }, [products]);

  const viewsCount = activities.filter((a) => a.type === 'view').length;
  const cartCount = activities.filter((a) => a.type === 'cart_add').length;
  const wishlistCount = activities.filter((a) => a.type === 'wishlist_add').length;

  return (
    <AdminLayout
      title="Commerce Analytics"
      subtitle="Category depth, 14-brand inventory valuation, Vault allocation metrics, and live conversion funnel."
    >
      <div className="flex flex-col gap-6">
        <SalesChart />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="glass-panel rounded-none p-6 flex flex-col gap-4">
            <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase border-b border-[#F3EBDD]/15 pb-3 tracking-wide">
              Category Stock &amp; Valuation
            </h2>
            <div className="flex flex-col gap-4">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-title text-[#F3EBDD]">
                      {item.category}{' '}
                      <span className="font-mono text-xs text-[#D6CBBB]/60">
                        ({item.styles} styles · {item.stock} pairs)
                      </span>
                    </span>
                    <span className="font-mono text-[#F3EBDD] font-bold tabular-nums">
                      {formatINR(item.catalogValue)}
                    </span>
                  </div>
                  <div className="h-2 bg-[#F3EBDD]/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#541C2A] via-[#9E3852] to-[#F3EBDD]"
                      style={{ width: `${item.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-panel rounded-none p-6 flex flex-col gap-4">
            <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase border-b border-[#F3EBDD]/15 pb-3 tracking-wide">
              Brand Portfolio ({brandBreakdown.length} Brands)
            </h2>
            <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-2">
              {brandBreakdown.map((item) => (
                <div key={item.brand} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-title text-[#F3EBDD]">
                      {item.brand}{' '}
                      <span className="font-mono text-xs text-[#D6CBBB]/60">
                        ({item.styles} styles · {item.stock} pairs)
                      </span>
                    </span>
                    <span className="font-mono text-[#F6C48C] tabular-nums">
                      {formatINR(item.catalogValue)}
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#F3EBDD]/10 overflow-hidden">
                    <div
                      className="h-full bg-[#9E3852]"
                      style={{ width: `${item.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="glass-panel rounded-none p-6">
          <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase mb-4 tracking-wide">
            Live Funnel &amp; Vault Telemetry
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Product Views', val: viewsCount, color: 'text-[#D6CBBB]' },
              { label: 'Wishlist Saves', val: wishlistCount, color: 'text-[#F3EBDD]' },
              { label: 'Add-to-Cart Actions', val: cartCount, color: 'text-[#F6C48C]' },
              { label: 'Limited Vault Drops', val: vaultProducts.length, color: 'text-[#F3EBDD]' },
              { label: 'Orders Placed', val: orders.length, color: 'text-[#4ADE80]' },
            ].map((step) => (
              <div
                key={step.label}
                className="border border-[#F3EBDD]/15 bg-[#160F11] p-4"
              >
                <p className="font-mono text-[10px] uppercase text-[#D6CBBB]/70">
                  {step.label}
                </p>
                <p className={`font-headline text-3xl mt-1 tabular-nums ${step.color}`}>
                  {step.val}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
