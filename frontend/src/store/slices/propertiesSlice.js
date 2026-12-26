import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { agentService, locationService, propertyService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";

export const fetchReferenceCatalog = createAsyncThunk(
  "properties/fetchCatalog",
  async (_, { rejectWithValue }) => {
    try {
      const [locations, categories, amenities, agents] = await Promise.all([
        locationService.list(),
        propertyService.listCategories(),
        propertyService.listAmenities(),
        agentService.list(),
      ]);
      return { locations, categories, amenities, agents };
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Unable to load catalog metadata."));
    }
  }
);

export const fetchProperties = createAsyncThunk(
  "properties/fetchList",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await propertyService.list(params);
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Unable to load properties."));
    }
  }
);

export const fetchFeaturedProperties = createAsyncThunk(
  "properties/fetchFeatured",
  async (_, { rejectWithValue }) => {
    try {
      const res = await propertyService.list({ is_featured: true, page_size: 8 });
      return res.results || [];
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Unable to load featured properties."));
    }
  }
);

const propertiesSlice = createSlice({
  name: "properties",
  initialState: {
    items: [],
    pagination: {
      count: 0,
      total_pages: 1,
      current_page: 1,
      page_size: 12,
    },
    featured: [],
    locations: [],
    categories: [],
    amenities: [],
    agents: [],
    catalogLoaded: false,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReferenceCatalog.fulfilled, (state, action) => {
        state.locations = action.payload.locations || [];
        state.categories = action.payload.categories || [];
        state.amenities = action.payload.amenities || [];
        state.agents = action.payload.agents || [];
        state.catalogLoaded = true;
      })
      .addCase(fetchProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.results || [];
        state.pagination = {
          count: action.payload.count || 0,
          total_pages: action.payload.total_pages || 1,
          current_page: action.payload.current_page || 1,
          page_size: action.payload.page_size || 12,
        };
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchFeaturedProperties.fulfilled, (state, action) => {
        state.featured = action.payload;
      });
  },
});

export default propertiesSlice.reducer;
