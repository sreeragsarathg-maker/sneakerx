import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api, getAuthToken, setAuthToken } from '../../api/client.js';
import { formatOrderDate } from '../../utils/formatters.js';

export const fetchUserData = createAsyncThunk(
  'user/fetchUserData',
  async () => {
    const token = getAuthToken();
    if (!token) {
      return { member: null, orders: [] };
    }
    try {
      const [meRes, orders] = await Promise.all([
        api.get('/auth/me'),
        api.get('/orders?_sort=createdAt&_order=desc').catch(() => []),
      ]);
      return {
        member: meRes?.user || null,
        orders: Array.isArray(orders) ? orders : [],
      };
    } catch {
      setAuthToken(null);
      return { member: null, orders: [] };
    }
  }
);

export const registerOrSignInUser = createAsyncThunk(
  'user/registerOrSignInUser',
  async ({ name, email, password, isSignup = false }, { dispatch }) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const endpoint = isSignup ? '/auth/register' : '/auth/login';
    const payload = isSignup
      ? {
          name: String(name || '').trim(),
          email: normalizedEmail,
          password,
        }
      : {
          email: normalizedEmail,
          password,
        };

    const res = await api.post(endpoint, payload);
    if (res?.token) {
      setAuthToken(res.token);
    }
    if (res?.user) {
      dispatch(fetchUserData());
    }
    return res?.user || null;
  }
);

export const updateProfile = createAsyncThunk(
  'user/updateProfile',
  async (updates, { getState }) => {
    const userId = getState().user.currentUserId;
    if (!userId) return updates;
    return api.patch(`/users/${userId}`, updates);
  }
);

export const addAddress = createAsyncThunk(
  'user/addAddress',
  async (address, { getState }) => {
    const { currentUserId, addresses } = getState().user;
    const nextAddresses = [
      ...(addresses || []),
      {
        id: `addr-${Date.now()}`,
        label: address.label || 'Studio / Work',
        street: address.street,
        city: address.city,
        state: address.state,
        pin: address.pin,
        isDefault: false,
      },
    ];
    if (!currentUserId) return { addresses: nextAddresses };
    return api.patch(`/users/${currentUserId}`, { addresses: nextAddresses });
  }
);

export const placeOrder = createAsyncThunk(
  'user/placeOrder',
  async (
    {
      orderId,
      items,
      total,
      paymentMethod,
      shippingAddress,
      customerId,
      customerName,
      customerEmail,
    },
    { getState }
  ) => {
    const userState = getState().user;
    const resolvedId = customerId || userState.currentUserId || `guest-${Date.now()}`;
    const resolvedName = customerName || userState.profile.name || 'Guest Collector';
    const resolvedEmail = customerEmail || userState.profile.email || 'guest@sneakerx.in';

    const newOrder = {
      id: orderId,
      customerId: resolvedId,
      customerName: resolvedName,
      customerEmail: resolvedEmail,
      date: formatOrderDate(new Date()),
      createdAt: Date.now(),
      status: 'CONFIRMED',
      statusTone: 'primary',
      step: 1,
      paymentMethod,
      shippingAddress,
      total,
      items,
    };
    return api.post('/orders', newOrder);
  }
);

export const subscribeNewsletter = createAsyncThunk(
  'user/subscribeNewsletter',
  async (email) => {
    const normalized = email.trim().toLowerCase();
    try {
      return await api.post('/subscribers', {
        id: normalized,
        email: normalized,
        subscribedAt: new Date().toISOString(),
      });
    } catch {
      return { id: normalized, email: normalized };
    }
  }
);

export const logUserActivity = createAsyncThunk(
  'user/logUserActivity',
  async ({
    type,
    userId,
    userName,
    userEmail,
    productId = null,
    productName = null,
    detail,
  }) =>
    api.post('/activities', {
      id: `act-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      type,
      userId: userId || 'guest',
      userName: userName || 'Guest Collector',
      userEmail: userEmail || 'guest@sneakerx.in',
      productId,
      productName,
      detail,
      device:
        typeof navigator !== 'undefined' && /Mobile|Android/i.test(navigator.userAgent)
          ? 'Mobile · Web'
          : 'Desktop · Web',
      ip: '103.21.164.18',
      timestamp: new Date().toISOString(),
    })
);

const initialState = {
  currentUserId: null,
  isAuthenticated: false,
  status: 'idle',
  profile: {
    name: 'Guest Collector',
    email: '',
    phone: '',
    preferredSize: 8,
  },
  addresses: [],
  orders: [],
  newsletterEmail: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    login(state, action) {
      const { email, name } = action.payload || {};
      state.isAuthenticated = true;
      if (email) state.profile.email = email;
      if (name) state.profile.name = name;
    },
    signup(state, action) {
      const { name, email } = action.payload || {};
      state.isAuthenticated = true;
      if (name) state.profile.name = name;
      if (email) state.profile.email = email;
    },
    loginWithGoogle(state) {
      state.isAuthenticated = true;
    },
    logout(state) {
      setAuthToken(null);
      state.currentUserId = null;
      state.isAuthenticated = false;
      state.orders = [];
      state.addresses = [];
      state.profile = { ...initialState.profile };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserData.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUserData.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const { member, orders } = action.payload || {};
        if (member) {
          state.currentUserId = member.id;
          state.isAuthenticated = member.status !== 'blocked';
          state.profile = {
            name: member.name,
            email: member.email,
            phone: member.phone || '',
            preferredSize: member.preferredSize || 8,
          };
          if (member.addresses?.length) {
            state.addresses = member.addresses;
          }
        }
        state.orders = Array.isArray(orders) ? orders : [];
      })
      .addCase(fetchUserData.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(registerOrSignInUser.fulfilled, (state, action) => {
        const member = action.payload;
        if (!member) return;
        state.currentUserId = member.id;
        state.isAuthenticated = member.status !== 'blocked';
        state.profile = {
          name: member.name,
          email: member.email,
          phone: member.phone || '',
          preferredSize: member.preferredSize || 8,
        };
        if (member.addresses?.length) {
          state.addresses = member.addresses;
        }
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        const member = action.payload;
        if (!member) return;
        state.profile = {
          ...state.profile,
          ...member,
        };
      })
      .addCase(addAddress.fulfilled, (state, action) => {
        if (action.payload?.addresses) {
          state.addresses = action.payload.addresses;
        }
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        if (action.payload) {
          state.orders.unshift(action.payload);
        }
      })
      .addCase(subscribeNewsletter.fulfilled, (state, action) => {
        if (action.payload?.email) {
          state.newsletterEmail = action.payload.email;
        }
      });
  },
});

export const { login, signup, loginWithGoogle, logout } = userSlice.actions;

export const selectUser = (state) => state.user;

export default userSlice.reducer;
