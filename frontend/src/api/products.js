
import axiosClient from './axiosClient';

const BASE_URL = '/products';

export const getProducts = async () => {
    const response = await axiosClient.get(BASE_URL);
    return response.data;
};

export const getProduct = async (id) => {
    const response = await axiosClient.get(`${BASE_URL}/${id}`);
    return response.data;
};

export const createProduct = async (data) => {
    const response = await axiosClient.post(BASE_URL, data);
    return response.data;
};

export const updateProduct = async (id, data) => {
    const response = await axiosClient.put(`${BASE_URL}/${id}`, data);
    return response.data;
};
