import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { saveAdminSettings, selectAdmin } from '../../store/slices/adminSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';

export default function AdminSettingsPage() {
  const dispatch = useDispatch();
  const { settings } = useSelector(selectAdmin);
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await dispatch(saveAdminSettings(form)).unwrap();
      dispatch(showToast('Settings saved to db.json'));
    } catch {
      dispatch(showToast('Could not save settings'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Platform Settings"
      subtitle="Configure store thresholds, tax rules, and administrator credentials."
    >
      <form
        onSubmit={handleSave}
        className="max-w-3xl glass-panel rounded-none p-6 flex flex-col gap-5"
      >
        <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase border-b border-[#F3EBDD]/15 pb-3 tracking-wide">
          Store &amp; Vault Configuration
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
              Brand Name
            </span>
            <input
              type="text"
              value={form.brandName || ''}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
              Support Email
            </span>
            <input
              type="email"
              value={form.supportEmail || ''}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
              Low-Stock Alert Threshold (Pairs)
            </span>
            <input
              type="number"
              min={1}
              max={20}
              value={form.lowStockThreshold ?? 3}
              onChange={(e) =>
                setForm({ ...form, lowStockThreshold: Number(e.target.value) })
              }
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 font-mono text-sm text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
              Free Shipping Threshold (INR)
            </span>
            <input
              type="number"
              min={0}
              value={form.freeShippingThreshold ?? 5000}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) })
              }
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 font-mono text-sm text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
              Admin Name
            </span>
            <input
              type="text"
              value={form.adminName || ''}
              onChange={(e) => setForm({ ...form, adminName: e.target.value })}
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
              Admin Role
            </span>
            <input
              type="text"
              value={form.adminRole || ''}
              onChange={(e) => setForm({ ...form, adminRole: e.target.value })}
              className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 text-sm text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
            />
          </label>
        </div>

        <div className="flex justify-end pt-3 border-t border-[#F3EBDD]/15">
          <button
            type="submit"
            disabled={saving}
            className="rounded-none bg-[#F3EBDD] text-[#251B1D] border border-[#F3EBDD] px-6 py-2.5 font-mono text-xs uppercase font-bold tracking-[0.16em] hover:bg-white transition-colors"
          >
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}
