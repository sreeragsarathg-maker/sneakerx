import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { api, getAdminToken, setAdminToken } from '../../api/client.js';
import { getSellingPrice, getTotalStock } from '../../utils/productHelpers.js';

export const fetchAdminData = createAsyncThunk(
  'admin/fetchAdminData',
  async () => {
    const token = getAdminToken();
    if (!token) {
      const settings = await api.get('/settings').catch(() => null);
      return { unauthenticated: true, settings };
    }
    const [admins, customers, orders, activities, coupons, settings] =
      await Promise.all([
        api.get('/admins').catch(() => []),
        api.get('/users'),
        api.get('/orders?_sort=createdAt&_order=desc'),
        api.get('/activities?_sort=timestamp&_order=desc'),
        api.get('/coupons'),
        api.get('/settings').catch(() => null),
      ]);
    return {
      unauthenticated: false,
      admins,
      customers,
      orders,
      activities,
      coupons,
      settings,
    };
  }
);

export const authenticateAdmin = createAsyncThunk(
  'admin/authenticateAdmin',
  async ({ email, password }, { dispatch }) => {
    const enteredEmail = String(email || '').trim().toLowerCase();
    const res = await api.post('/auth/admin/login', {
      email: enteredEmail,
      password,
    });
    if (!res?.token || !res?.admin) {
      throw new Error('Authentication failed.');
    }
    setAdminToken(res.token);
    dispatch(fetchAdminData());
    return res.admin;
  }
);

export const toggleCustomerStatus = createAsyncThunk(
  'admin/toggleCustomerStatus',
  async (customerId, { getState }) => {
    const customer = getState().admin.customers.find(
      (c) => String(c.id) === String(customerId)
    );
    if (!customer) return null;
    const nextStatus = customer.status === 'blocked' ? 'active' : 'blocked';
    return api.patch(`/users/${customerId}`, { status: nextStatus });
  }
);

const ORDER_STATUS_META = {
  CONFIRMED: { step: 1, statusTone: 'primary' },
  PACKED: { step: 2, statusTone: 'accent' },
  'IN TRANSIT': { step: 3, statusTone: 'accent' },
  DELIVERED: { step: 4, statusTone: 'success' },
  CANCELLED: { step: 0, statusTone: 'error' },
};

export const updateOrderStatus = createAsyncThunk(
  'admin/updateOrderStatus',
  async ({ orderId, status }) => {
    const meta = ORDER_STATUS_META[status] || { step: 1, statusTone: 'primary' };
    return api.patch(`/orders/${orderId}`, {
      status,
      step: meta.step,
      statusTone: meta.statusTone,
    });
  }
);

export const createCoupon = createAsyncThunk(
  'admin/createCoupon',
  async ({ code, discountRate, description, minOrderValue }) => {
    const normalized = code.trim().toUpperCase();
    return api.post('/coupons', {
      id: normalized,
      code: normalized,
      discountRate: Number(discountRate),
      description: description.trim() || `${Math.round(discountRate * 100)}% Off`,
      minOrderValue: Number(minOrderValue) || 0,
      active: true,
      usageCount: 0,
    });
  }
);

export const toggleCoupon = createAsyncThunk(
  'admin/toggleCoupon',
  async (couponId, { getState }) => {
    const coupon = getState().admin.coupons.find((c) => c.id === couponId);
    if (!coupon) return null;
    return api.patch(`/coupons/${couponId}`, { active: !coupon.active });
  }
);

export const deleteCoupon = createAsyncThunk(
  'admin/deleteCoupon',
  async (couponId) => {
    await api.delete(`/coupons/${couponId}`);
    return couponId;
  }
);

export const saveAdminSettings = createAsyncThunk(
  'admin/saveAdminSettings',
  async (updates, { getState }) => {
    const saved = await api.patch('/settings', updates);
    const activeAdmin = getState().admin.admins?.[0];
    if (activeAdmin?.id && (updates.adminName || updates.adminRole || updates.adminEmail)) {
      await api
        .patch(`/admins/${activeAdmin.id}`, {
          ...(updates.adminName ? { name: updates.adminName } : {}),
          ...(updates.adminRole ? { role: updates.adminRole } : {}),
          ...(updates.adminEmail ? { email: updates.adminEmail } : {}),
        })
        .catch(() => null);
    }
    return saved;
  }
);

const ADMIN_SESSION_KEY = 'sneakerx_admin_auth';

function readStoredAdminAuth() {
  return Boolean(getAdminToken());
}

function writeStoredAdminAuth(isAuthed) {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (!isAuthed) {
      setAdminToken(null);
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

const initialState = {
  admins: [],
  currentAdmin: null,
  customers: [],
  orders: [],
  activities: [],
  coupons: [],
  settings: {
    id: 'store-config',
    brandName: 'SNEAKERX',
    tagline: 'STEP INTO YOUR STYLE',
    supportEmail: 'concierge@sneakerx.in',
    lowStockThreshold: 15,
    freeShippingThreshold: 5000,
    gstRate: 18,
    autoPublishDrops: true,
    adminName: 'Administrator',
    adminRole: 'Administrator',
    adminEmail: 'admin@sneakerx.in',
  },
  adminAuthenticated: readStoredAdminAuth(),
  status: 'idle',
  error: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    adminLogout(state) {
      state.adminAuthenticated = false;
      state.currentAdmin = null;
      state.admins = [];
      state.customers = [];
      state.orders = [];
      state.activities = [];
      state.status = 'idle';
      writeStoredAdminAuth(false);
    },
    adminLogin(state) {
      state.adminAuthenticated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminData.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAdminData.fulfilled, (state, action) => {
        const {
          unauthenticated,
          admins,
          customers,
          orders,
          activities,
          coupons,
          settings,
        } = action.payload || {};
        if (unauthenticated) {
          state.status = 'idle';
          if (settings && typeof settings === 'object') {
            state.settings = { ...state.settings, ...settings };
          }
          return;
        }
        state.status = 'succeeded';
        state.admins = Array.isArray(admins) ? admins : [];
        if (state.admins[0]) {
          state.currentAdmin = state.admins[0];
        }
        state.customers = Array.isArray(customers) ? customers : [];
        state.orders = Array.isArray(orders) ? orders : [];
        state.activities = Array.isArray(activities) ? activities : [];
        state.coupons = Array.isArray(coupons) ? coupons : [];
        if (settings && typeof settings === 'object') {
          state.settings = { ...state.settings, ...settings };
        }
      })
      .addCase(authenticateAdmin.fulfilled, (state, action) => {
        const admin = action.payload;
        if (!admin) return;
        state.adminAuthenticated = true;
        state.currentAdmin = admin;
        state.settings = {
          ...state.settings,
          adminName: admin.name || state.settings.adminName,
          adminRole: admin.role || state.settings.adminRole,
          adminEmail: admin.email || state.settings.adminEmail,
        };
        const idx = state.admins.findIndex((a) => a.id === admin.id);
        if (idx >= 0) state.admins[idx] = admin;
        else state.admins.unshift(admin);
        writeStoredAdminAuth(true);
      })
      .addCase(fetchAdminData.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error?.message || 'Unable to load admin telemetry.';
      })
      .addCase(toggleCustomerStatus.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated?.id) return;
        const idx = state.customers.findIndex(
          (c) => String(c.id) === String(updated.id)
        );
        if (idx >= 0) state.customers[idx] = updated;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated?.id) return;
        const idx = state.orders.findIndex(
          (o) => String(o.id) === String(updated.id)
        );
        if (idx >= 0) state.orders[idx] = updated;
      })
      .addCase(createCoupon.fulfilled, (state, action) => {
        if (action.payload?.id) state.coupons.unshift(action.payload);
      })
      .addCase(toggleCoupon.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated?.id) return;
        const idx = state.coupons.findIndex((c) => c.id === updated.id);
        if (idx >= 0) state.coupons[idx] = updated;
      })
      .addCase(deleteCoupon.fulfilled, (state, action) => {
        state.coupons = state.coupons.filter((c) => c.id !== action.payload);
      })
      .addCase(saveAdminSettings.fulfilled, (state, action) => {
        if (action.payload) state.settings = { ...state.settings, ...action.payload };
      });
  },
});

export const { adminLogout, adminLogin } = adminSlice.actions;

export const selectAdmin = (state) => state.admin;

export const selectLowStockProducts = createSelector(
  [(state) => state.catalog.items, (state) => state.admin.settings.lowStockThreshold],
  (products, threshold = 15) =>
    products
      .map((p) => {
        const totalStock = getTotalStock(p);
        const lowSizes = p.stockBySize
          ? Object.entries(p.stockBySize)
              .filter(([, count]) => Number(count) <= Math.max(3, Math.floor(threshold / 4)))
              .map(([size, count]) => ({ size, count }))
          : [];
        return { product: p, lowSizes, totalStock };
      })
      .filter((row) => row.totalStock <= threshold || row.lowSizes.length > 0)
      .sort((a, b) => a.totalStock - b.totalStock)
);

export const selectAdminMetrics = createSelector(
  [(state) => state.catalog.items, selectAdmin],
  (products, admin) => {
    const orderRevenue = admin.orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    const catalogEstimatedValue = products.reduce(
      (sum, p) => sum + Number(p.unitsSold || 0) * getSellingPrice(p),
      0
    );
    const totalRevenue = orderRevenue + catalogEstimatedValue;
    const totalOrders = admin.orders.length;

    return {
      totalRevenue,
      orderRevenue,
      totalOrders,
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.status !== 'inactive').length,
      totalCustomers: admin.customers.length,
      activeCustomers: admin.customers.filter((c) => c.status !== 'blocked').length,
    };
  }
);

export default adminSlice.reducer;
