
import axiosClient from './axiosClient';

const BASE_URL = '/categories';

export const getCategories = async () => {
    const response = await axiosClient.get(BASE_URL);
    return response.data;
};

export const createCategory = async (data) => {
    const response = await axiosClient.post(BASE_URL, data);
    return response.data;
};

export const updateCategory = async (id, data) => {
    const response = await axiosClient.put(`${BASE_URL}/${id}`, data);
    return response.data;
};

export const deleteCategory = async (id) => {
    const response = await axiosClient.delete(`${BASE_URL}/${id}`);
    return response.data;
};
