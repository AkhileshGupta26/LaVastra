import api from "./api";

export const getDesigns = (params) => api.get("/designs", { params });

export const getDesignsByDesigner = (id) => api.get(`/designs/designer/${id}`);

export const createDesign = (data) => api.post("/designs", data);

export const likeDesign = (id) => api.post(`/designs/${id}/like`);

export const commentOnDesign = (id, text, parentId = null) => api.post(`/designs/${id}/comment`, { text, parentId });

export const getDesignComments = (id) => api.get(`/designs/${id}/comments`);

export const reactToComment = (id, type) => api.post(`/designs/comments/${id}/react`, { type });

export const updateDesign = (id, data) => api.put(`/designs/${id}`, data);

export const deleteDesign = (id) => api.delete(`/designs/${id}`);
