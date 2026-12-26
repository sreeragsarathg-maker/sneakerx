import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import {
  selectAdmin,
  toggleCustomerStatus,
} from '../../store/slices/adminSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import { formatINR } from '../../utils/formatters.js';

function CustomerAvatar({ name = 'User', avatar, sizeClass = 'w-10 h-10' }) {
  const [failed, setFailed] = useState(false);
  const initials =
    String(name || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'U';

  if (!avatar || failed) {
    return (
      <div
        aria-label={name}
        className={`${sizeClass} border border-[#F3EBDD]/30 bg-[#541C2A]/75 text-[#F3EBDD] font-mono font-bold text-xs inline-flex items-center justify-center shrink-0`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={avatar}
      alt={name}
      onError={() => setFailed(true)}
      className={`${sizeClass} object-cover border border-[#F3EBDD]/20 shrink-0`}
    />
  );
}

export default function AdminCustomersPage() {
  const dispatch = useDispatch();
  const { customers, orders, activities } = useSelector(selectAdmin);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (q) {
        const hay = `${c.name} ${c.email} ${c.city || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const st = c.status || 'active';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });
  }, [customers, search, statusFilter]);

  const handleBlockToggle = async (customer) => {
    const nextAction = customer.status === 'blocked' ? 'Unblocked' : 'Blocked';
    try {
      const updated = await dispatch(toggleCustomerStatus(customer.id)).unwrap();
      if (selectedCustomer?.id === customer.id && updated) {
        setSelectedCustomer(updated);
      }
      dispatch(showToast(`${nextAction} ${customer.name}`));
    } catch {
      dispatch(showToast('Could not update customer status'));
    }
  };

  const customerOrders = selectedCustomer
    ? orders.filter(
        (o) =>
          o.customerId === selectedCustomer.id ||
          o.customerEmail === selectedCustomer.email
      )
    : [];

  const customerEvents = selectedCustomer
    ? activities.filter(
        (a) =>
          a.userId === selectedCustomer.id ||
          a.userEmail === selectedCustomer.email
      )
    : [];

  return (
    <AdminLayout
      title="Customer Management"
      subtitle="Monitor verified sneaker collectors, spending history, account status, and access permissions."
    >
      <div className="flex flex-col gap-6">
        {/* Toolbar */}
        <section className="glass-panel rounded-none p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
              placeholder="Search customer name, email, or city..."
              className="w-full rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] pl-10 pr-4 py-2.5 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
            />
          </div>

          <div className="inline-flex border border-[#F3EBDD]/20 bg-[#140D0F] p-1">
            {['all', 'active', 'blocked'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 font-mono text-xs uppercase transition-colors ${
                  statusFilter === st
                    ? 'bg-[#F3EBDD] text-[#251B1D] font-bold'
                    : 'text-[#D6CBBB]/70 hover:text-[#F3EBDD]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </section>

        {/* Mobile & Tablet Customers Grid (< 1024px) */}
        <section className="lg:hidden">
          {filtered.length === 0 ? (
            <div className="glass-panel rounded-none py-12 px-4 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[30px] text-[#D6CBBB]/45">
                group
              </span>
              <p className="font-title text-sm text-[#F3EBDD]">
                {customers.length === 0
                  ? 'No registered customers yet'
                  : 'No customers match your search or status filter'}
              </p>
              <p className="font-body text-xs text-[#D6CBBB]/65">
                Customers appear automatically after signing in or registering on the storefront.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((c) => {
                const isBlocked = c.status === 'blocked';
                return (
                  <article
                    key={c.id}
                    className="glass-panel rounded-none p-4 flex flex-col gap-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <CustomerAvatar name={c.name} avatar={c.avatar} sizeClass="w-11 h-11" />
                        <div className="min-w-0">
                          <p className="font-title text-sm text-[#F3EBDD] truncate">{c.name}</p>
                          <p className="font-mono text-[11px] text-[#D6CBBB]/65 truncate">
                            {c.email}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] uppercase shrink-0 ${
                          isBlocked
                            ? 'border-[#F6C48C]/45 bg-[#541C2A]/60 text-[#F6C48C]'
                            : 'border-[#F3EBDD]/30 bg-[#F3EBDD]/10 text-[#F3EBDD]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isBlocked ? 'bg-[#F6C48C]' : 'bg-[#4ADE80]'
                          }`}
                        />
                        <span>{isBlocked ? 'Blocked' : 'Active'}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-y border-[#F3EBDD]/10 py-2.5 text-center sm:text-left">
                      <div>
                        <span className="font-mono text-[9px] uppercase text-[#D6CBBB]/55 block">
                          Joined
                        </span>
                        <span className="font-mono text-xs text-[#D6CBBB] truncate block">
                          {c.joinedAt || 'Recent'}
                        </span>
                      </div>
                      <div>
                        <span className="font-mono text-[9px] uppercase text-[#D6CBBB]/55 block">
                          Orders
                        </span>
                        <span className="font-mono text-xs text-[#F3EBDD] tabular-nums block">
                          {c.totalOrders ?? 0}
                        </span>
                      </div>
                      <div>
                        <span className="font-mono text-[9px] uppercase text-[#D6CBBB]/55 block">
                          Spent
                        </span>
                        <span className="font-mono text-xs text-[#F3EBDD] font-bold tabular-nums block">
                          {formatINR(c.totalSpent ?? 0)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="flex-1 inline-flex items-center justify-center gap-1 border border-[#F3EBDD]/20 bg-[#1B1215] px-3 py-2 font-mono text-[11px] uppercase text-[#F3EBDD] hover:border-[#F3EBDD] hover:bg-[#541C2A]/50"
                      >
                        <span className="material-symbols-outlined text-[15px]">person</span>
                        <span>Profile</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBlockToggle(c)}
                        className={`inline-flex items-center justify-center gap-1 border px-3 py-2 font-mono text-[11px] uppercase transition-colors ${
                          isBlocked
                            ? 'border-[#F3EBDD]/35 bg-[#F3EBDD]/10 text-[#F3EBDD] hover:bg-[#F3EBDD]/20'
                            : 'border-[#9E3852]/50 bg-[#541C2A]/45 text-[#F3EBDD] hover:bg-[#541C2A]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]">
                          {isBlocked ? 'lock_open' : 'block'}
                        </span>
                        <span>{isBlocked ? 'Unblock' : 'Block'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Desktop Customers Table (>= 1024px) */}
        <section className="hidden lg:block glass-panel rounded-none overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F3EBDD]/15 bg-[#180E11] font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]/75">
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Registered</th>
                  <th className="py-3.5 px-4">Total Orders</th>
                  <th className="py-3.5 px-4">Total Spending</th>
                  <th className="py-3.5 px-4">Account Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EBDD]/[0.08] font-body text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 px-4 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <span className="material-symbols-outlined text-[30px] text-[#D6CBBB]/45">
                          group
                        </span>
                        <p className="font-title text-sm text-[#F3EBDD]">
                          {customers.length === 0
                            ? 'No registered customers yet'
                            : 'No customers match your search or status filter'}
                        </p>
                        <p className="font-body text-xs text-[#D6CBBB]/65">
                          Customers appear automatically after signing in or registering on the storefront.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((c) => {
                    const isBlocked = c.status === 'blocked';
                    return (
                      <tr
                        key={c.id}
                        className="hover:bg-[#541C2A]/15 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <CustomerAvatar
                              name={c.name}
                              avatar={c.avatar}
                              sizeClass="w-10 h-10"
                            />
                            <div className="min-w-0">
                              <p className="font-title text-[#F3EBDD] truncate">{c.name}</p>
                              <p className="font-mono text-[11px] text-[#D6CBBB]/60 truncate">
                                {c.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-mono text-xs text-[#D6CBBB]">
                          {c.joinedAt || 'Recently'}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-sm text-[#F3EBDD] tabular-nums">
                          {c.totalOrders ?? 0}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-sm text-[#F3EBDD] font-bold tabular-nums">
                          {formatINR(c.totalSpent ?? 0)}
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                              isBlocked
                                ? 'border-[#F6C48C]/45 bg-[#541C2A]/60 text-[#F6C48C]'
                                : 'border-[#F3EBDD]/30 bg-[#F3EBDD]/10 text-[#F3EBDD]'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isBlocked ? 'bg-[#F6C48C]' : 'bg-[#4ADE80]'
                              }`}
                            />
                            <span>{isBlocked ? 'Blocked' : 'Active'}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedCustomer(c)}
                              className="inline-flex items-center gap-1 border border-[#F3EBDD]/20 bg-[#1B1215] px-3 py-1.5 font-mono text-[11px] uppercase text-[#F3EBDD] hover:border-[#F3EBDD] hover:bg-[#541C2A]/50"
                            >
                              <span className="material-symbols-outlined text-[15px]">
                                person
                              </span>
                              <span>View Profile</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleBlockToggle(c)}
                              className={`inline-flex items-center gap-1 border px-3 py-1.5 font-mono text-[11px] uppercase transition-colors ${
                                isBlocked
                                  ? 'border-[#F3EBDD]/35 bg-[#F3EBDD]/10 text-[#F3EBDD] hover:bg-[#F3EBDD]/20'
                                  : 'border-[#9E3852]/50 bg-[#541C2A]/45 text-[#F3EBDD] hover:bg-[#541C2A]'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[15px]">
                                {isBlocked ? 'lock_open' : 'block'}
                              </span>
                              <span>{isBlocked ? 'Unblock' : 'Block'}</span>
                            </button>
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

      {/* Customer Profile Modal */}
      {selectedCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedCustomer.name} Profile`}
          onClick={() => setSelectedCustomer(null)}
          className="fixed inset-0 z-50 bg-[#0D0709]/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel rounded-none max-w-2xl w-full p-6 flex flex-col gap-5 max-h-[88vh] overflow-y-auto border border-[#F3EBDD]/30"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F3EBDD]/15 pb-4">
              <div className="flex items-center gap-4">
                <CustomerAvatar
                  name={selectedCustomer.name}
                  avatar={selectedCustomer.avatar}
                  sizeClass="w-16 h-16 border-[#F3EBDD]/40 text-base"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase tracking-wide">
                      {selectedCustomer.name}
                    </h2>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] uppercase ${
                        selectedCustomer.status === 'blocked'
                          ? 'border-[#F6C48C]/45 bg-[#541C2A]/60 text-[#F6C48C]'
                          : 'border-[#F3EBDD]/35 bg-[#F3EBDD]/10 text-[#F3EBDD]'
                      }`}
                    >
                      {selectedCustomer.status || 'active'}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#D6CBBB]">
                    {selectedCustomer.email}
                    {selectedCustomer.phone ? ` · ${selectedCustomer.phone}` : ''}
                  </p>
                  <p className="font-body text-xs text-[#D6CBBB]/65 mt-0.5">
                    Joined {selectedCustomer.joinedAt || 'Recently'}
                    {selectedCustomer.preferredSize ? ` · Preferred UK ${selectedCustomer.preferredSize}` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer profile"
                className="w-9 h-9 border border-[#F3EBDD]/20 inline-flex items-center justify-center text-[#D6CBBB] hover:text-[#F3EBDD]"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="border border-[#F3EBDD]/15 bg-[#160F11] p-3.5">
                <p className="font-mono text-[10px] uppercase text-[#D6CBBB]/65">
                  Total Orders
                </p>
                <p className="font-headline text-2xl text-[#F3EBDD] mt-1">
                  {selectedCustomer.totalOrders ?? 0}
                </p>
              </div>
              <div className="border border-[#F3EBDD]/15 bg-[#160F11] p-3.5">
                <p className="font-mono text-[10px] uppercase text-[#D6CBBB]/65">
                  Total Spending
                </p>
                <p className="font-headline text-2xl text-[#F3EBDD] mt-1 tabular-nums">
                  {formatINR(selectedCustomer.totalSpent ?? 0)}
                </p>
              </div>
              <div className="border border-[#F3EBDD]/15 bg-[#160F11] p-3.5">
                <p className="font-mono text-[10px] uppercase text-[#D6CBBB]/65">City</p>
                <p className="font-headline text-2xl text-[#F3EBDD] mt-1">
                  {selectedCustomer.city || 'Not set'}
                </p>
              </div>
            </div>

            {selectedCustomer.addresses?.length > 0 && (
              <div>
                <h3 className="font-mono text-xs uppercase text-[#D6CBBB]/80 mb-2">
                  Saved Address
                </h3>
                {selectedCustomer.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="border border-[#F3EBDD]/15 bg-[#181012] p-3 text-sm text-[#F3EBDD]"
                  >
                    <span className="font-mono text-[10px] uppercase text-[#F6C48C] block mb-1">
                      {addr.label}
                    </span>
                    {addr.street}, {addr.city}, {addr.state} {addr.pin}
                  </div>
                ))}
              </div>
            )}

            <div>
              <h3 className="font-mono text-xs uppercase text-[#D6CBBB]/80 mb-2">
                Recent Orders ({customerOrders.length})
              </h3>
              {customerOrders.length === 0 ? (
                <p className="text-xs text-[#D6CBBB]/60">No orders recorded in telemetry.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {customerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="border border-[#F3EBDD]/15 bg-[#160F11] p-3 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-mono text-[#F3EBDD] font-bold">#{ord.id}</span>
                        <span className="text-[#D6CBBB]/65 ml-2">{ord.date}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[#F3EBDD]">
                          {formatINR(ord.total)}
                        </span>
                        <span className="font-mono text-[10px] uppercase text-[#F6C48C]">
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase text-[#D6CBBB]/80 mb-2">
                Recent Activity ({customerEvents.length})
              </h3>
              <div className="flex flex-col gap-1.5">
                {customerEvents.slice(0, 4).map((ev) => (
                  <div
                    key={ev.id}
                    className="border border-[#F3EBDD]/15 bg-[#160F11] px-3 py-2 flex items-center justify-between text-xs text-[#D6CBBB]"
                  >
                    <span>{ev.detail}</span>
                    <span className="font-mono text-[10px] text-[#D6CBBB]/60">
                      {ev.type.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-[#F3EBDD]/15">
              <button
                type="button"
                onClick={() => handleBlockToggle(selectedCustomer)}
                className={`px-5 py-2.5 font-mono text-xs uppercase font-bold tracking-wider transition-colors ${
                  selectedCustomer.status === 'blocked'
                    ? 'bg-[#F3EBDD] text-[#251B1D] hover:bg-white'
                    : 'bg-[#541C2A] border border-[#F3EBDD]/30 text-[#F3EBDD] hover:bg-[#6E293A]'
                }`}
              >
                {selectedCustomer.status === 'blocked'
                  ? 'Unblock Account'
                  : 'Block Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
