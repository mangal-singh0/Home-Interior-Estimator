
import axiosClient from './axiosClient';

const BASE_URL = '/units';

export const getUnits = async () => {
    const response = await axiosClient.get(BASE_URL);
    return response.data;
};

export const createUnit = async (data) => {
    const response = await axiosClient.post(BASE_URL, data);
    return response.data;
};

export const updateUnit = async (id, data) => {
    const response = await axiosClient.put(`${BASE_URL}/${id}`, data);
    return response.data;
};

export const deleteUnit = async (id) => {
    const response = await axiosClient.delete(`${BASE_URL}/${id}`);
    return response.data;
};
