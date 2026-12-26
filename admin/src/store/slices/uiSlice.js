import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  quickViewProductId: null,
  searchOpen: false,
  mobileMenuOpen: false,
  toast: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openQuickView(state, action) {
      state.quickViewProductId = action.payload;
    },
    closeQuickView(state) {
      state.quickViewProductId = null;
    },
    setSearchOpen(state, action) {
      state.searchOpen = Boolean(action.payload);
    },
    toggleMobileMenu(state) {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    closeMobileMenu(state) {
      state.mobileMenuOpen = false;
    },
    showToast(state, action) {
      const payload = typeof action.payload === 'string'
        ? { message: action.payload, tone: 'default' }
        : action.payload;
      state.toast = {
        id: Date.now(),
        message: payload.message,
        tone: payload.tone || 'default',
      };
    },
    clearToast(state) {
      state.toast = null;
    },
  },
});

export const {
  openQuickView,
  closeQuickView,
  setSearchOpen,
  toggleMobileMenu,
  closeMobileMenu,
  showToast,
  clearToast,
} = uiSlice.actions;

export const selectUI = (state) => state.ui;

export default uiSlice.reducer;
