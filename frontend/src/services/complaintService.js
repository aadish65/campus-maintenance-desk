import api from "./api";

export const submitComplaint = async (complaintData) => {
  const response = await api.post("/complaints", complaintData);
  return response.data;
};

export const getMyComplaints = async () => {
  const response = await api.get("/complaints/my");
  return response.data;
};

export const getAllComplaints = async () => {
  const response = await api.get("/complaints");
  return response.data;
};

export const assignComplaint = async (id, staffId) => {
  const response = await api.patch(`/complaints/${id}/assign`, {
    staffId,
  });
  return response.data;
};

export const getMaintenanceStaff = async () => {
  const response = await api.get("/staff/maintenance");
  return response.data;
};

export const updateComplaintPriority = async (id, priority) => {
  const response = await api.patch(`/complaints/${id}/priority`, { priority });
  return response.data;
};


export const getAssignedComplaints = async () => {
  const response = await api.get("/complaints/assigned");
  return response.data;
};

export const updateComplaintStatus = async (id, status) => {
  const response = await api.patch(`/complaints/${id}/status`, { status });
  return response.data;
};
