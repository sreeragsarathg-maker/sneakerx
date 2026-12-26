import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { api } from '../../api/client.js';
import { makeCartKey } from '../../utils/formatters.js';
import { getSellingPrice } from '../../utils/productHelpers.js';
import { selectProductMap } from './catalogSlice.js';

export const fetchCart = createAsyncThunk('cart/fetchCart', async () =>
  api.get('/cart')
);

export const fetchCoupons = createAsyncThunk('cart/fetchCoupons', async () =>
  api.get('/coupons')
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, size = 8, colorway, quantity = 1 }, { getState }) => {
    const state = getState();
    const product = state.catalog.items.find(
      (p) => String(p.id) === String(productId)
    );
    const resolvedColorway =
      colorway || product?.colorways?.[0]?.name || 'Standard';
    const id = makeCartKey(productId, size, resolvedColorway);
    const existing = state.cart.items.find((item) => item.id === id);
    const qty = Math.max(1, Number(quantity) || 1);

    if (existing) {
      return api.patch(`/cart/${id}`, { quantity: existing.quantity + qty });
    }
    return api.post('/cart', {
      id,
      productId: product?.id ?? productId,
      size: Number(size),
      colorway: resolvedColorway,
      quantity: qty,
    });
  }
);

export const updateCartQuantity = createAsyncThunk(
  'cart/updateCartQuantity',
  async ({ id, delta }, { getState }) => {
    const existing = getState().cart.items.find((item) => item.id === id);
    if (!existing) return null;
    const nextQty = Math.max(1, existing.quantity + delta);
    return api.patch(`/cart/${id}`, { quantity: nextQty });
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (id) => {
    await api.delete(`/cart/${id}`);
    return id;
  }
);

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { getState }) => {
    const items = getState().cart.items;
    await Promise.all(items.map((item) => api.delete(`/cart/${item.id}`)));
    return [];
  }
);

const initialState = {
  items: [],
  coupons: [
    { id: 'SNEAKERX10', code: 'SNEAKERX10', discountRate: 0.1, active: true },
    { id: 'DROP20', code: 'DROP20', discountRate: 0.2, active: true },
  ],
  couponCode: 'SNEAKERX10',
  couponError: null,
  status: 'idle',
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    applyCoupon(state, action) {
      const normalized = String(action.payload || '')
        .trim()
        .toUpperCase();
      if (!normalized) {
        state.couponCode = null;
        state.couponError = null;
        return;
      }
      const match = state.coupons.find(
        (c) => c.code === normalized && c.active !== false
      );
      if (match) {
        state.couponCode = match.code;
        state.couponError = null;
      } else {
        state.couponError = `Code "${normalized}" is invalid. Try SNEAKERX10 or DROP20.`;
      }
    },
    removeCoupon(state) {
      state.couponCode = null;
      state.couponError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error?.message || 'Failed to load cart';
      })
      .addCase(fetchCoupons.fulfilled, (state, action) => {
        if (Array.isArray(action.payload) && action.payload.length > 0) {
          state.coupons = action.payload;
        }
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        const saved = action.payload;
        if (!saved?.id) return;
        const idx = state.items.findIndex((item) => item.id === saved.id);
        if (idx >= 0) {
          state.items[idx] = saved;
        } else {
          state.items.push(saved);
        }
      })
      .addCase(updateCartQuantity.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated?.id) return;
        const idx = state.items.findIndex((item) => item.id === updated.id);
        if (idx >= 0) {
          state.items[idx] = updated;
        }
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      })
      .addCase(clearCart.fulfilled, (state) => {
        state.items = [];
        state.couponError = null;
      });
  },
});

export const { applyCoupon, removeCoupon } = cartSlice.actions;

const selectCartState = (state) => state.cart;

export const selectCartItems = createSelector(
  [selectCartState, selectProductMap],
  (cart, productMap) =>
    cart.items
      .map((item) => {
        const product = productMap[String(item.productId)];
        if (!product) return null;
        const unitPrice = getSellingPrice(product);
        return {
          ...item,
          product,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter(Boolean)
);

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartTotals = createSelector(
  [selectCartItems, selectCartState],
  (items, cart) => {
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const activeCoupon = cart.coupons.find(
      (c) => c.code === cart.couponCode && c.active !== false
    );
    const rate = activeCoupon ? activeCoupon.discountRate : 0;
    const discount = Math.round(subtotal * rate);
    const total = Math.max(0, subtotal - discount);
    return {
      subtotal,
      discount,
      total,
      discountRate: rate,
      couponCode: cart.couponCode,
      couponError: cart.couponError,
    };
  }
);

export default cartSlice.reducer;
