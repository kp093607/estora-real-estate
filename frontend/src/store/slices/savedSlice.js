import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { savedService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";
import { logoutUser } from "./authSlice";

export const fetchSavedProperties = createAsyncThunk(
  "saved/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await savedService.list();
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Could not load saved residences."));
    }
  }
);

export const toggleSavedProperty = createAsyncThunk(
  "saved/toggle",
  async ({ propertyId, isCurrentlySaved }, { rejectWithValue }) => {
    try {
      if (isCurrentlySaved) {
        await savedService.remove(propertyId);
        return { propertyId, saved: false, item: null };
      }
      const item = await savedService.save(propertyId);
      return { propertyId, saved: true, item };
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Could not update saved residence."));
    }
  }
);

const savedSlice = createSlice({
  name: "saved",
  initialState: {
    items: [],
    savedIds: [],
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSavedProperties.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSavedProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload || [];
        state.savedIds = state.items.map((item) => item.property);
      })
      .addCase(fetchSavedProperties.rejected, (state) => {
        state.loading = false;
      })
      .addCase(toggleSavedProperty.fulfilled, (state, action) => {
        const { propertyId, saved, item } = action.payload;
        if (saved) {
          if (!state.savedIds.includes(propertyId)) {
            state.savedIds.push(propertyId);
          }
          if (item && !state.items.some((s) => s.property === propertyId)) {
            state.items.unshift(item);
          }
        } else {
          state.savedIds = state.savedIds.filter((id) => id !== propertyId);
          state.items = state.items.filter((s) => s.property !== propertyId);
        }
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.items = [];
        state.savedIds = [];
      });
  },
});

export default savedSlice.reducer;
