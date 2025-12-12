
import axiosClient from './axiosClient';

const BASE_URL = '/materials';

export const getMaterials = async () => {
    const response = await axiosClient.get(BASE_URL);
    return response.data;
};

export const createMaterial = async (data) => {
    const response = await axiosClient.post(BASE_URL, data);
    return response.data;
};

export const updateMaterial = async (id, data) => {
    const response = await axiosClient.put(`${BASE_URL}/${id}`, data);
    return response.data;
};

export const deleteMaterial = async (id) => {
    // Assuming delete is supported, though usually materials might be archived
    const response = await axiosClient.delete(`${BASE_URL}/${id}`);
    return response.data;
};

// Rate endpoints
export const addMaterialRate = async (materialId, rateData) => {
    const response = await axiosClient.post(`${BASE_URL}/${materialId}/rates`, rateData);
    return response.data;
};

export const getMaterialRates = async (materialId) => {
    const response = await axiosClient.get(`${BASE_URL}/${materialId}/rates`);
    return response.data;
};
