import { configureStore } from '@reduxjs/toolkit';
import catalogReducer from './slices/catalogSlice.js';
import cartReducer from './slices/cartSlice.js';
import wishlistReducer from './slices/wishlistSlice.js';
import userReducer from './slices/userSlice.js';
import uiReducer from './slices/uiSlice.js';

export const store = configureStore({
  reducer: {
    catalog: catalogReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    user: userReducer,
    ui: uiReducer,
  },
});
