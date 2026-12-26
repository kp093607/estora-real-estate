import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "./slices/uiSlice";
import authReducer from "./slices/authSlice";
import propertiesReducer from "./slices/propertiesSlice";
import savedReducer from "./slices/savedSlice";

const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    properties: propertiesReducer,
    saved: savedReducer,
  },
});

export default store;
