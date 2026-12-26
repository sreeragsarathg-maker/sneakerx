import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import SneakerImage from '../../components/SneakerImage.jsx';
import { selectAdmin, updateOrderStatus } from '../../store/slices/adminSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import { formatINR } from '../../utils/formatters.js';

const ORDER_STATUSES = ['CONFIRMED', 'PACKED', 'IN TRANSIT', 'DELIVERED', 'CANCELLED'];

const STATUS_BADGE = {
  CONFIRMED: 'border-[#F3EBDD]/35 bg-[#541C2A]/75 text-[#F3EBDD]',
  PACKED: 'border-[#F6C48C]/45 bg-[#541C2A]/40 text-[#F6C48C]',
  'IN TRANSIT': 'border-[#F3EBDD]/25 bg-[#251B1D] text-[#D6CBBB]',
  DELIVERED: 'border-emerald-400/40 bg-emerald-950/60 text-emerald-300',
  CANCELLED: 'border-red-400/40 bg-red-950/60 text-red-300',
};

export default function AdminOrdersPage() {
  const dispatch = useDispatch();
  const { orders } = useSelector(selectAdmin);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (q) {
        const hay = `${o.id} ${o.customerName || ''} ${o.customerEmail || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const updated = await dispatch(
        updateOrderStatus({ orderId, status: nextStatus })
      ).unwrap();
      if (activeOrder?.id === orderId && updated) setActiveOrder(updated);
      dispatch(showToast(`Order #${orderId} updated to ${nextStatus}`));
    } catch {
      dispatch(showToast('Could not update order status'));
    }
  };

  return (
    <AdminLayout
      title="Order Operations"
      subtitle="Track order pipeline, update fulfillment stages, and inspect customer line items."
    >
      <div className="flex flex-col gap-6">
        <section className="glass-panel rounded-none p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {['ALL', ...ORDER_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`border px-3 py-1.5 font-mono text-[11px] uppercase transition-colors ${
                  statusFilter === st
                    ? 'border-[#F3EBDD] bg-[#F3EBDD] text-[#251B1D] font-bold'
                    : 'border-[#F3EBDD]/15 bg-[#140D0F] text-[#D6CBBB] hover:border-[#F3EBDD]/40 hover:text-[#F3EBDD]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <span className="material-symbols-outlined text-[18px] text-[#D6CBBB]/55 absolute left-3.5 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search #SX order or customer..."
              className="w-full rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] pl-10 pr-4 py-2 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
            />
          </div>
        </section>

        {/* Mobile & Tablet Order Cards (< 1024px) */}
        <section className="lg:hidden">
          {filtered.length === 0 ? (
            <div className="glass-panel rounded-none py-12 px-4 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[30px] text-[#D6CBBB]/45">
                receipt_long
              </span>
              <p className="font-title text-sm text-[#F3EBDD]">
                {orders.length === 0
                  ? 'No customer orders recorded yet'
                  : 'No orders match the active filters'}
              </p>
              <p className="font-body text-xs text-[#D6CBBB]/65">
                Orders placed from the SNEAKERX storefront will stream here in real time.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((order) => (
                <article
                  key={order.id}
                  className="glass-panel rounded-none p-4 flex flex-col gap-3.5"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-[#F3EBDD]/10 pb-3">
                    <div>
                      <p className="font-mono text-xs text-[#F3EBDD] font-bold">#{order.id}</p>
                      <p className="font-mono text-[11px] text-[#D6CBBB]/60">{order.date}</p>
                    </div>
                    <span className="font-headline text-2xl text-[#F3EBDD] tabular-nums">
                      {formatINR(order.total ?? 0)}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="font-title text-sm text-[#F3EBDD] truncate">
                      {order.customerName || 'Guest Customer'}
                    </p>
                    <p className="font-mono text-[11px] text-[#D6CBBB]/65 truncate">
                      {order.customerEmail || 'No email recorded'} · {order.items?.length || 1} pair(s)
                    </p>
                    <p className="font-mono text-[10px] text-[#D6CBBB]/55 uppercase mt-1">
                      {order.paymentMethod || 'Card / UPI'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F3EBDD]/10">
                    <select
                      aria-label={`Order ${order.id} status`}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`min-h-[38px] border px-3 py-1 font-mono text-[11px] uppercase bg-[#160F11] focus:outline-none ${
                        STATUS_BADGE[order.status] || STATUS_BADGE.CONFIRMED
                      }`}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-[#21171A] text-[#F3EBDD]">
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => setActiveOrder(order)}
                      className="min-h-[38px] border border-[#F3EBDD]/20 bg-[#1B1215] px-3.5 py-1.5 font-mono text-[11px] uppercase text-[#F3EBDD] hover:border-[#F3EBDD] hover:bg-[#541C2A]/50"
                    >
                      Inspect
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Desktop Orders Table (>= 1024px) */}
        <section className="hidden lg:block glass-panel rounded-none overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F3EBDD]/15 bg-[#180E11] font-mono text-[11px] uppercase text-[#D6CBBB]/75">
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Items</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Fulfillment Status</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EBDD]/[0.08] text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 px-4 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <span className="material-symbols-outlined text-[30px] text-[#D6CBBB]/45">
                          receipt_long
                        </span>
                        <p className="font-title text-sm text-[#F3EBDD]">
                          {orders.length === 0
                            ? 'No customer orders recorded yet'
                            : 'No orders match the active filters'}
                        </p>
                        <p className="font-body text-xs text-[#D6CBBB]/65">
                          Orders placed from the SNEAKERX storefront will stream here in real time.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((order) => (
                    <tr key={order.id} className="hover:bg-[#541C2A]/15">
                      <td className="py-3.5 px-4">
                        <p className="font-mono text-xs text-[#F3EBDD] font-bold">#{order.id}</p>
                        <p className="font-mono text-[11px] text-[#D6CBBB]/60">{order.date}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-title text-[#F3EBDD]">
                          {order.customerName || 'Guest Customer'}
                        </p>
                        <p className="font-mono text-[11px] text-[#D6CBBB]/60">
                          {order.customerEmail || 'No email recorded'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[#D6CBBB]">
                        {order.items?.length || 1} pair(s)
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#D6CBBB]/80">
                        {order.paymentMethod || 'Card / UPI'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#F3EBDD] tabular-nums">
                        {formatINR(order.total ?? 0)}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Order ${order.id} status`}
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className={`border px-3 py-1 font-mono text-[11px] uppercase bg-[#160F11] focus:outline-none ${
                            STATUS_BADGE[order.status] || STATUS_BADGE.CONFIRMED
                          }`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-[#21171A] text-[#F3EBDD]">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setActiveOrder(order)}
                          className="border border-[#F3EBDD]/20 bg-[#1B1215] px-3 py-1.5 font-mono text-[11px] uppercase text-[#F3EBDD] hover:border-[#F3EBDD] hover:bg-[#541C2A]/50"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {activeOrder && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveOrder(null)}
          className="fixed inset-0 z-50 bg-[#0D0709]/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel rounded-none max-w-lg w-full max-h-[90svh] overflow-y-auto p-5 sm:p-6 flex flex-col gap-4 border border-[#F3EBDD]/30"
          >
            <div className="flex items-center justify-between border-b border-[#F3EBDD]/15 pb-3">
              <div>
                <p className="font-mono text-xs text-[#D6CBBB]">ORDER #{activeOrder.id}</p>
                <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase tracking-wide">
                  {activeOrder.customerName || 'Guest Customer'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="w-8 h-8 border border-[#F3EBDD]/20 inline-flex items-center justify-center text-[#D6CBBB] hover:text-[#F3EBDD]"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {activeOrder.items?.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="border border-[#F3EBDD]/15 bg-[#160F11] p-3 flex items-center gap-3"
                >
                  <div className="w-14 h-14 bg-[#251B1D] border border-[#F3EBDD]/15 p-1 flex items-center justify-center shrink-0">
                    <SneakerImage
                      src={item.image}
                      alt={item.name}
                      brand={item.brand || 'SNEAKERX'}
                      compact
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-title text-sm text-[#F3EBDD] truncate">{item.name}</p>
                    <p className="font-mono text-xs text-[#D6CBBB]/75">
                      Size {item.size} · Qty {item.quantity || 1}
                      {item.colorway ? ` · ${item.colorway}` : ''}
                    </p>
                  </div>
                  <span className="font-mono text-sm text-[#F3EBDD] font-bold">
                    {formatINR((item.price ?? 0) * (item.quantity || 1))}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#F3EBDD]/15">
              <span className="font-mono text-xs uppercase text-[#D6CBBB]">
                {activeOrder.paymentMethod}
              </span>
              <span className="font-headline text-2xl text-[#F3EBDD] tabular-nums">
                Total: {formatINR(activeOrder.total)}
              </span>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
