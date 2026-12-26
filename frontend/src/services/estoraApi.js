import apiClient from "./apiClient";

export const authService = {
  register: (payload) => apiClient.post("/auth/register/", payload).then((r) => r.data),
  login: (payload) => apiClient.post("/auth/login/", payload).then((r) => r.data),
  logout: (refresh) => apiClient.post("/auth/logout/", { refresh }).then((r) => r.data),
  getProfile: () => apiClient.get("/auth/profile/").then((r) => r.data),
  updateProfile: (payload) => apiClient.patch("/auth/profile/", payload).then((r) => r.data),
  changePassword: (payload) => apiClient.post("/auth/change-password/", payload).then((r) => r.data),
};

export const propertyService = {
  list: (params = {}) => apiClient.get("/properties/", { params }).then((r) => r.data),
  detail: (slugOrId) => apiClient.get(`/properties/${slugOrId}/`).then((r) => r.data),
  create: (payload) => apiClient.post("/properties/", payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/properties/${id}/`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/properties/${id}/`).then((r) => r.data),
  listImages: (id) => apiClient.get(`/properties/${id}/images/`).then((r) => r.data),
  uploadImages: (id, formData) => apiClient.post(`/properties/${id}/images/`, formData).then((r) => r.data),
  updateImage: (propId, imageId, payload) =>
    apiClient.patch(`/properties/${propId}/images/${imageId}/`, payload).then((r) => r.data),
  deleteImage: (propId, imageId) =>
    apiClient.delete(`/properties/${propId}/images/${imageId}/`).then((r) => r.data),
  listCategories: () => apiClient.get("/categories/").then((r) => r.data),
  createCategory: (payload) => apiClient.post("/categories/", payload).then((r) => r.data),
  deleteCategory: (id) => apiClient.delete(`/categories/${id}/`).then((r) => r.data),
  listAmenities: () => apiClient.get("/amenities/").then((r) => r.data),
  createAmenity: (payload) => apiClient.post("/amenities/", payload).then((r) => r.data),
  deleteAmenity: (id) => apiClient.delete(`/amenities/${id}/`).then((r) => r.data),
};

export const locationService = {
  list: (params = {}) => apiClient.get("/locations/", { params }).then((r) => r.data),
  detail: (slugOrId) => apiClient.get(`/locations/${slugOrId}/`).then((r) => r.data),
  create: (payload) => apiClient.post("/locations/", payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/locations/${id}/`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/locations/${id}/`).then((r) => r.data),
};

export const agentService = {
  list: (params = {}) => apiClient.get("/agents/", { params }).then((r) => r.data),
  detail: (id) => apiClient.get(`/agents/${id}/`).then((r) => r.data),
  create: (payload) => apiClient.post("/agents/", payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/agents/${id}/`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/agents/${id}/`).then((r) => r.data),
};

export const savedService = {
  list: () => apiClient.get("/saved-properties/").then((r) => r.data),
  save: (propertyId, notes = "") =>
    apiClient.post("/saved-properties/", { property: propertyId, notes }).then((r) => r.data),
  remove: (idOrPropertyId) => apiClient.delete(`/saved-properties/${idOrPropertyId}/`).then((r) => r.data),
};

export const recentlyViewedService = {
  list: () => apiClient.get("/recently-viewed/").then((r) => r.data),
  remove: (id) => apiClient.delete(`/recently-viewed/${id}/`).then((r) => r.data),
};

export const enquiryService = {
  list: (params = {}) => apiClient.get("/enquiries/", { params }).then((r) => r.data),
  create: (payload) => apiClient.post("/enquiries/", payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/enquiries/${id}/`, payload).then((r) => r.data),
};

export const adminService = {
  getAnalytics: () => apiClient.get("/admin/analytics/").then((r) => r.data),
  listCustomers: (params = {}) => apiClient.get("/admin/customers/", { params }).then((r) => r.data),
  getCustomerDetail: (id) => apiClient.get(`/admin/customers/${id}/`).then((r) => r.data),
  updateCustomer: (id, payload) => apiClient.patch(`/admin/customers/${id}/`, payload).then((r) => r.data),
  listEnquiries: (params = {}) => apiClient.get("/admin/enquiries/", { params }).then((r) => r.data),
  updateEnquiry: (id, payload) => apiClient.patch(`/admin/enquiries/${id}/`, payload).then((r) => r.data),
};
