import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { api } from '../../api/client.js';
import { selectProductMap } from './catalogSlice.js';

export const fetchWishlist = createAsyncThunk(
  'wishlist/fetchWishlist',
  async () => api.get('/wishlist')
);

export const toggleWishlistItem = createAsyncThunk(
  'wishlist/toggleWishlistItem',
  async (payload, { getState }) => {
    const normalized =
      typeof payload === 'string' || typeof payload === 'number'
        ? { productId: payload }
        : payload;
    const { productId, size = 8, colorway } = normalized;
    const state = getState();
    const existing = state.wishlist.items.find(
      (item) =>
        String(item.productId) === String(productId) ||
        String(item.id) === String(productId)
    );

    if (existing) {
      await api.delete(`/wishlist/${existing.id}`);
      return { removedId: existing.id };
    }

    const product = state.catalog.items.find(
      (p) => String(p.id) === String(productId)
    );
    const resolvedColorway =
      colorway || product?.colorways?.[0]?.name || 'Standard';
    const created = await api.post('/wishlist', {
      id: String(productId),
      productId: product?.id ?? productId,
      size: Number(size),
      colorway: resolvedColorway,
    });
    return { added: created };
  }
);

export const removeFromWishlist = createAsyncThunk(
  'wishlist/removeFromWishlist',
  async (id) => {
    await api.delete(`/wishlist/${id}`);
    return String(id);
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error?.message || 'Failed to load wishlist';
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        if (action.payload?.removedId) {
          state.items = state.items.filter(
            (item) => String(item.id) !== String(action.payload.removedId)
          );
        } else if (action.payload?.added) {
          state.items.push(action.payload.added);
        }
      })
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) =>
            String(item.id) !== String(action.payload) &&
            String(item.productId) !== String(action.payload)
        );
      });
  },
});

const selectWishlistState = (state) => state.wishlist;

export const selectWishlistItems = createSelector(
  [selectWishlistState, selectProductMap],
  (wishlist, productMap) =>
    wishlist.items
      .map((item) => {
        const product = productMap[String(item.productId)];
        if (!product) return null;
        return { ...item, product };
      })
      .filter(Boolean)
);

export const selectWishlistIds = createSelector([selectWishlistItems], (items) =>
  items.map((item) => String(item.productId))
);

export const selectWishlistCount = createSelector(
  [selectWishlistItems],
  (items) => items.length
);

export default wishlistSlice.reducer;
