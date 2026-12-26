import { configureStore } from '@reduxjs/toolkit';
import catalogReducer from './slices/catalogSlice.js';
import adminReducer from './slices/adminSlice.js';
import uiReducer from './slices/uiSlice.js';

export const store = configureStore({
  reducer: {
    catalog: catalogReducer,
    admin: adminReducer,
    ui: uiReducer,
  },
});
