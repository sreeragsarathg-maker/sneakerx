import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../api/client.js';
import { formatOrderDate } from '../../utils/formatters.js';

function makeAvatar(initials) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="#B6FF2E"/><text x="48" y="57" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="32" fill="#070709">${initials}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export const fetchUserData = createAsyncThunk(
  'user/fetchUserData',
  async () => {
    const [users, orders] = await Promise.all([
      api.get('/users'),
      api.get('/orders?_sort=createdAt&_order=desc'),
    ]);
    return {
      member: Array.isArray(users) && users.length > 0 ? users[0] : null,
      orders: Array.isArray(orders) ? orders : [],
    };
  }
);

export const registerOrSignInUser = createAsyncThunk(
  'user/registerOrSignInUser',
  async ({ name, email, password, isSignup = false, skipPassword = false }) => {
    const users = await api.get('/users');
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const existing = Array.isArray(users)
      ? users.find((u) => u.email?.toLowerCase() === normalizedEmail)
      : null;

    if (existing) {
      if (isSignup) {
        throw new Error('An account with this email already exists.');
      }
      if (!skipPassword && existing.password && existing.password !== password) {
        throw new Error('Invalid email or password.');
      }
      return existing;
    }

    const resolvedName =
      name?.trim() ||
      normalizedEmail
        .split('@')[0]
        .split(/[._-]/)
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(' ');
    const initials = resolvedName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    return api.post('/users', {
      id: `member-${Date.now()}`,
      name: resolvedName,
      email: normalizedEmail,
      password: password || '',
      phone: '+91 98204 51290',
      city: 'Mumbai',
      avatar: makeAvatar(initials || 'SX'),
      joinedAt: formatOrderDate(new Date()),
      totalOrders: 0,
      totalSpent: 0,
      status: 'active',
      preferredSize: 8,
      addresses: [
        {
          id: 'addr-default',
          label: 'Default · Home',
          street: '402, Pali Hill Residences, Bandra West',
          city: 'Mumbai',
          state: 'Maharashtra',
          pin: '400050',
          isDefault: true,
        },
      ],
    });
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
    const resolvedId = customerId || userState.currentUserId || `member-${Date.now()}`;
    const resolvedName = customerName || userState.profile.name || 'Guest Collector';
    const resolvedEmail = customerEmail || userState.profile.email || 'guest@sneakerx.in';

    if (userState.currentUserId) {
      const existingUsers = await api.get('/users').catch(() => []);
      const dbUser = Array.isArray(existingUsers)
        ? existingUsers.find((u) => u.id === userState.currentUserId)
        : null;
      if (dbUser) {
        await api.patch(`/users/${dbUser.id}`, {
          totalOrders: Number(dbUser.totalOrders || 0) + 1,
          totalSpent: Number(dbUser.totalSpent || 0) + Number(total || 0),
        });
      }
    }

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
    name: 'Sreerag',
    email: 'sreeragsarathg@gmail.com',
    phone: '+91 98204 51290',
    preferredSize: 8,
  },
  addresses: [
    {
      id: 'addr-default',
      label: 'Default · Home',
      street: '402, Pali Hill Residences, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pin: '400050',
      isDefault: true,
    },
  ],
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
      state.isAuthenticated = false;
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
            phone: member.phone || '+91 98204 51290',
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
          phone: member.phone || '+91 98204 51290',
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
