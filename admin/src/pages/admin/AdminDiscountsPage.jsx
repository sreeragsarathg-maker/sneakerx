import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import {
  createCoupon,
  deleteCoupon,
  selectAdmin,
  toggleCoupon,
} from '../../store/slices/adminSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import { formatINR } from '../../utils/formatters.js';

export default function AdminDiscountsPage() {
  const dispatch = useDispatch();
  const { coupons } = useSelector(selectAdmin);

  const [code, setCode] = useState('');
  const [percent, setPercent] = useState(15);
  const [description, setDescription] = useState('');
  const [minOrderValue, setMinOrderValue] = useState(5000);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    try {
      await dispatch(
        createCoupon({
          code,
          discountRate: Number(percent) / 100,
          description,
          minOrderValue,
        })
      ).unwrap();
      setCode('');
      setDescription('');
      dispatch(showToast(`Promo code ${code.toUpperCase()} published`));
    } catch {
      dispatch(showToast('Could not create promo code'));
    }
  };

  return (
    <AdminLayout
      title="Discount Campaigns"
      subtitle="Create and toggle promotional codes synced live with checkout and shopping bag."
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {coupons.map((c) => {
            const active = c.active !== false;
            return (
              <article
                key={c.id}
                className={`glass-card glass-card-crimson rounded-none p-5 flex flex-col justify-between gap-4 ${
                  active ? '' : 'opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-headline text-2xl tracking-wider text-[#F3EBDD]">
                      {c.code}
                    </span>
                    <p className="font-body text-sm text-[#D6CBBB] mt-1">
                      {c.description}
                    </p>
                  </div>
                  <span className="bg-[#541C2A] border border-[#F3EBDD]/30 px-3 py-1 font-mono text-xs text-[#F3EBDD]">
                    {Math.round((c.discountRate || 0) * 100)}% OFF
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs font-mono text-[#D6CBBB]/70 pt-3 border-t border-[#F3EBDD]/10">
                  <span>Min order: {formatINR(c.minOrderValue || 0)}</span>
                  <span>{c.usageCount || 0} redemptions</span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => dispatch(toggleCoupon(c.id))}
                    className={`border px-3 py-1 font-mono text-[11px] uppercase transition-colors ${
                      active
                        ? 'border-[#F3EBDD]/35 bg-[#F3EBDD]/10 text-[#F3EBDD]'
                        : 'border-[#F3EBDD]/15 bg-[#160F11] text-[#D6CBBB]/60'
                    }`}
                  >
                    {active ? 'Active' : 'Paused'}
                  </button>

                  <button
                    type="button"
                    onClick={() => dispatch(deleteCoupon(c.id))}
                    className="font-mono text-[11px] uppercase text-[#D6CBBB]/55 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <form
          onSubmit={handleCreate}
          className="xl:col-span-4 glass-panel rounded-none p-6 flex flex-col gap-4"
        >
          <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase border-b border-[#F3EBDD]/15 pb-3 tracking-wide">
            Create Promo Code
          </h2>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
              Code
            </span>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="VAULT15"
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-3.5 py-2 font-mono text-sm uppercase text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
                Discount %
              </span>
              <input
                type="number"
                min={1}
                max={75}
                value={percent}
                onChange={(e) => setPercent(e.target.value)}
                className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-3.5 py-2 font-mono text-sm text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
                Min Spend (INR)
              </span>
              <input
                type="number"
                min={0}
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-3.5 py-2 font-mono text-sm text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
              Campaign Note
            </span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="15% Early Access Drop"
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-3.5 py-2 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="rounded-none bg-[#F3EBDD] text-[#251B1D] border border-[#F3EBDD] py-3 font-mono text-xs uppercase font-bold tracking-[0.16em] hover:bg-white transition-colors"
          >
            Publish Coupon
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
