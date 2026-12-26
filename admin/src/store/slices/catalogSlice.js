import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { api } from '../../api/client.js';
import { getSellingPrice, isSizeAvailable } from '../../utils/productHelpers.js';

export const fetchProducts = createAsyncThunk(
  'catalog/fetchProducts',
  async () => api.get('/products')
);

export const fetchCategories = createAsyncThunk(
  'catalog/fetchCategories',
  async () => api.get('/categories')
);

export const fetchProductById = createAsyncThunk(
  'catalog/fetchProductById',
  async (productId) => api.get(`/products/${productId}`)
);

export const createProduct = createAsyncThunk(
  'catalog/createProduct',
  async (productPayload) => api.post('/products', productPayload)
);

export const updateProduct = createAsyncThunk(
  'catalog/updateProduct',
  async ({ id, updates }) => api.patch(`/products/${id}`, updates)
);

export const deleteProduct = createAsyncThunk(
  'catalog/deleteProduct',
  async (id) => {
    await api.delete(`/products/${id}`);
    return id;
  }
);

export const deleteProductReview = createAsyncThunk(
  'catalog/deleteProductReview',
  async ({ productId, reviewId }, { getState }) => {
    const product = getState().catalog.items.find(
      (p) => String(p.id) === String(productId)
    );
    if (!product) return null;
    const updatedReviews = (product.reviews || []).filter((r) => r.id !== reviewId);
    const updatedCount = Math.max(0, (product.reviewCount || 1) - 1);
    return api.patch(`/products/${productId}`, {
      reviews: updatedReviews,
      reviewCount: updatedCount,
    });
  }
);

const initialState = {
  items: [],
  categories: [],
  status: 'idle',
  error: null,
  searchQuery: '',
  selectedCategories: [],
  selectedBrands: [],
  selectedSize: null,
  priceRange: 'all',
  sortBy: 'featured',
  visibleCount: 12,
};

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error =
          action.error?.message || 'Unable to load sneakers from JSON Server.';
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated?.id) return;
        const idx = state.items.findIndex(
          (item) => String(item.id) === String(updated.id)
        );
        if (idx >= 0) {
          state.items[idx] = updated;
        } else {
          state.items.push(updated);
        }
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        if (action.payload?.id != null) {
          state.items.unshift(action.payload);
        }
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated?.id) return;
        const idx = state.items.findIndex(
          (item) => String(item.id) === String(updated.id)
        );
        if (idx >= 0) {
          state.items[idx] = updated;
        }
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) => String(item.id) !== String(action.payload)
        );
      })
      .addCase(deleteProductReview.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated?.id) return;
        const idx = state.items.findIndex(
          (item) => String(item.id) === String(updated.id)
        );
        if (idx >= 0) {
          state.items[idx] = updated;
        }
      });
  },
});

export const LIMITED_VAULT_IDS = ['4', '47', '3', '2', '16', '74'];

export const selectCatalogState = (state) => state.catalog;
export const selectAllProducts = (state) => state.catalog.items;
export const selectCatalogStatus = (state) => state.catalog.status;
export const selectCatalogError = (state) => state.catalog.error;

export const selectLimitedEditionProducts = createSelector(
  [selectAllProducts],
  (products) => {
    const hasExplicitField = products.some((p) =>
      Object.prototype.hasOwnProperty.call(p, 'limitedEdition')
    );
    const pool = hasExplicitField
      ? products.filter((p) => Boolean(p.limitedEdition))
      : products.filter((p) => LIMITED_VAULT_IDS.includes(String(p.id)));
    const orderIndex = new Map(LIMITED_VAULT_IDS.map((id, i) => [id, i]));
    return [...pool].sort((a, b) => {
      const ia = orderIndex.has(String(a.id)) ? orderIndex.get(String(a.id)) : 999;
      const ib = orderIndex.has(String(b.id)) ? orderIndex.get(String(b.id)) : 999;
      return ia - ib || Number(a.id) - Number(b.id);
    });
  }
);

export const selectProductMap = createSelector([selectAllProducts], (items) =>
  Object.fromEntries(items.map((p) => [String(p.id), p]))
);

export const selectCategoryNames = createSelector(
  [(state) => state.catalog.categories, selectAllProducts],
  (categories, products) => {
    if (categories.length > 0) return categories.map((c) => c.name);
    return [...new Set(products.map((p) => p.category).filter(Boolean))];
  }
);

export const selectBrandNames = createSelector([selectAllProducts], (products) =>
  [...new Set(products.map((p) => p.brand).filter(Boolean))]
);

export const selectFilteredProducts = createSelector(
  [selectCatalogState, selectAllProducts],
  (catalog, products) => {
    const q = catalog.searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const price = getSellingPrice(product);
      if (q && !`${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(q)) {
        return false;
      }
      if (
        catalog.selectedSize !== null &&
        !isSizeAvailable(product, catalog.selectedSize)
      ) {
        return false;
      }
      if (catalog.priceRange === 'under-6k' && price >= 6000) return false;
      return true;
    });
  }
);

export default catalogSlice.reducer;
