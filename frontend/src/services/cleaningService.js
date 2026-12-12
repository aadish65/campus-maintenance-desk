import api from "./api";

export const getCleaningAreas = async () => {
  const response = await api.get("/cleaning/areas");
  return response.data;
};

export const addCleaningArea = async (areaData) => {
  const response = await api.post("/cleaning/areas", areaData);
  return response.data;
};

export const completeCleaning = async (id, notes) => {
  const response = await api.post(`/cleaning/areas/${id}/complete`, {
    notes,
  });
  return response.data;
};

export const getCleaningHistory = async () => {
  const response = await api.get("/cleaning/history");
  return response.data;
};