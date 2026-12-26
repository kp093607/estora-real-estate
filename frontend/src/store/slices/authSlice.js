import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authService } from "../../services/estoraApi";
import {
  clearStoredTokens,
  extractApiError,
  getStoredTokens,
  setStoredTokens,
} from "../../services/apiClient";

export const bootstrapAuth = createAsyncThunk(
  "auth/bootstrap",
  async (_, { rejectWithValue }) => {
    const { access, refresh } = getStoredTokens();
    if (!access && !refresh) return null;
    try {
      const user = await authService.getProfile();
      return user;
    } catch (err) {
      clearStoredTokens();
      return rejectWithValue(extractApiError(err, "Session expired."));
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const data = await authService.login(credentials);
      setStoredTokens({ access: data.access, refresh: data.refresh });
      return data.user;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Unable to sign in."));
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (payload, { rejectWithValue }) => {
    try {
      const data = await authService.register(payload);
      setStoredTokens({ access: data.access, refresh: data.refresh });
      return data.user;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Unable to register account."));
    }
  }
);

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.updateProfile(payload);
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Could not update profile."));
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  const { refresh } = getStoredTokens();
  clearStoredTokens();
  try {
    if (refresh) await authService.logout(refresh);
  } catch {
    // Tokens already cleared locally
  }
  return null;
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    bootstrapped: false,
    loading: false,
    error: null,
  },
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.bootstrapped = true;
        state.user = action.payload;
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.loading = false;
        state.bootstrapped = true;
        state.user = null;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.bootstrapped = true;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.bootstrapped = true;
        state.user = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logoutUser.pending, (state) => {
        state.user = null;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
