import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { api } from '../../api/client.js';
import {
  getSellingPrice,
  isSizeAvailable,
} from '../../utils/productHelpers.js';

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

export const submitProductReview = createAsyncThunk(
  'catalog/submitProductReview',
  async ({ productId, author, size, rating, text }, { getState }) => {
    const product = getState().catalog.items.find(
      (p) => String(p.id) === String(productId)
    );
    const currentReviews = product?.reviews || [];
    const newReview = {
      id: `rev-${Date.now()}`,
      author: author.trim(),
      meta: `Verified Buyer · Size ${size}`,
      rating: Number(rating) || 5,
      text: text.trim(),
    };
    const updatedReviews = [newReview, ...currentReviews];
    const updatedCount = (product?.reviewCount || currentReviews.length) + 1;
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
  selectedGender: 'all',
  selectedCollection: 'all',
  selectedSize: null,
  priceRange: 'all',
  sortBy: 'featured',
  visibleCount: 12,
};

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
      state.visibleCount = 12;
    },
    toggleCategory(state, action) {
      const cat = action.payload;
      if (cat === 'all') {
        state.selectedCategories = [];
      } else if (state.selectedCategories.includes(cat)) {
        state.selectedCategories = state.selectedCategories.filter((c) => c !== cat);
      } else {
        state.selectedCategories.push(cat);
      }
      state.visibleCount = 12;
    },
    toggleBrand(state, action) {
      const brand = action.payload;
      if (state.selectedBrands.includes(brand)) {
        state.selectedBrands = state.selectedBrands.filter((b) => b !== brand);
      } else {
        state.selectedBrands.push(brand);
      }
      state.visibleCount = 12;
    },
    setGender(state, action) {
      state.selectedGender = action.payload;
      state.visibleCount = 12;
    },
    setCollection(state, action) {
      state.selectedCollection = action.payload;
      state.visibleCount = 12;
    },
    toggleSize(state, action) {
      const size = Number(action.payload);
      state.selectedSize = state.selectedSize === size ? null : size;
      state.visibleCount = 12;
    },
    setPriceRange(state, action) {
      state.priceRange = action.payload;
      state.visibleCount = 12;
    },
    setSortBy(state, action) {
      state.sortBy = action.payload;
    },
    loadMore(state) {
      state.visibleCount += 12;
    },
    applyPresetFilter(state, action) {
      const {
        gender = 'all',
        category = null,
        collection = 'all',
        query = '',
      } = action.payload || {};
      state.selectedGender = gender;
      state.selectedCategories = category ? [category] : [];
      state.selectedCollection = collection;
      state.searchQuery = query;
      state.selectedBrands = [];
      state.selectedSize = null;
      state.priceRange = 'all';
      state.visibleCount = 12;
    },
    resetFilters(state) {
      return {
        ...initialState,
        items: state.items,
        categories: state.categories,
        status: state.status,
        error: state.error,
      };
    },
  },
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
      .addCase(submitProductReview.fulfilled, (state, action) => {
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

export const {
  setSearchQuery,
  toggleCategory,
  toggleBrand,
  setGender,
  setCollection,
  toggleSize,
  setPriceRange,
  setSortBy,
  loadMore,
  applyPresetFilter,
  resetFilters,
} = catalogSlice.actions;

export const LIMITED_VAULT_IDS = ['4', '47', '3', '2', '16', '74'];

export const selectCatalogState = (state) => state.catalog;
export const selectAllProducts = (state) => state.catalog.items;
export const selectActiveProducts = createSelector([selectAllProducts], (items) =>
  items.filter((p) => p.status !== 'inactive')
);

export const selectLimitedEditionProducts = createSelector(
  [selectActiveProducts],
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
export const selectCatalogStatus = (state) => state.catalog.status;
export const selectCatalogError = (state) => state.catalog.error;

export const selectProductMap = createSelector([selectAllProducts], (items) =>
  Object.fromEntries(items.map((p) => [String(p.id), p]))
);

export const selectCategoryNames = createSelector(
  [(state) => state.catalog.categories, selectActiveProducts],
  (categories, products) => {
    if (categories.length > 0) {
      return categories.map((c) => c.name);
    }
    return [...new Set(products.map((p) => p.category).filter(Boolean))];
  }
);

export const selectBrandNames = createSelector([selectActiveProducts], (products) =>
  [...new Set(products.map((p) => p.brand).filter(Boolean))]
);

export const selectFilteredProducts = createSelector(
  [selectCatalogState, selectActiveProducts],
  (catalog, products) => {
    const q = catalog.searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const sellingPrice = getSellingPrice(product);

      if (q) {
        const haystack =
          `${product.name} ${product.brand} ${product.category} ${product.description || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (
        catalog.selectedCategories.length > 0 &&
        !catalog.selectedCategories.includes(product.category)
      ) {
        return false;
      }

      if (
        catalog.selectedBrands.length > 0 &&
        !catalog.selectedBrands.includes(product.brand)
      ) {
        return false;
      }

      if (catalog.selectedCollection === 'featured' && !product.featured) {
        return false;
      }
      if (catalog.selectedCollection === 'limited') {
        const hasExplicitField = products.some((p) =>
          Object.prototype.hasOwnProperty.call(p, 'limitedEdition')
        );
        const isVault = hasExplicitField
          ? Boolean(product.limitedEdition)
          : LIMITED_VAULT_IDS.includes(String(product.id));
        if (!isVault) return false;
      }
      if (
        catalog.selectedCollection === 'new' &&
        Number(product.id) < 70 &&
        !product.featured
      ) {
        return false;
      }

      if (
        catalog.selectedSize !== null &&
        !isSizeAvailable(product, catalog.selectedSize)
      ) {
        return false;
      }

      if (catalog.priceRange === 'under-6k' && sellingPrice >= 6000) return false;
      if (
        catalog.priceRange === '6k-12k' &&
        (sellingPrice < 6000 || sellingPrice > 12000)
      ) {
        return false;
      }
      if (catalog.priceRange === 'above-12k' && sellingPrice <= 12000) return false;

      return true;
    });

    const sorted = [...filtered];
    if (catalog.sortBy === 'price-asc') {
      sorted.sort((a, b) => getSellingPrice(a) - getSellingPrice(b));
    } else if (catalog.sortBy === 'price-desc') {
      sorted.sort((a, b) => getSellingPrice(b) - getSellingPrice(a));
    } else if (catalog.sortBy === 'newest') {
      sorted.sort((a, b) => Number(b.id) - Number(a.id));
    } else {
      sorted.sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          Number(a.id) - Number(b.id)
      );
    }

    return sorted;
  }
);

export const selectVisibleProducts = createSelector(
  [selectFilteredProducts, selectCatalogState],
  (filtered, catalog) => filtered.slice(0, catalog.visibleCount)
);

export const selectCategoryCounts = createSelector(
  [selectActiveProducts, selectCategoryNames],
  (products, categoryNames) => {
    const counts = { all: products.length };
    for (const name of categoryNames) {
      counts[name] = products.filter((p) => p.category === name).length;
    }
    return counts;
  }
);

export default catalogSlice.reducer;
