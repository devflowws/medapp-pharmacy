import api from './api';

export const prescriptionAPI = {
  getById: async (id) => {
    const response = await api.get(`/prescriptions/${id}`);
    return response.data;
  },
};
