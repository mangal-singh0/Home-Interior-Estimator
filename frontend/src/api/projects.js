
import axiosClient from './axiosClient';

const BASE_URL = '/projects';

export const getProjects = async () => {
    const response = await axiosClient.get(BASE_URL);
    return response.data;
};

export const getProject = async (id) => {
    const response = await axiosClient.get(`${BASE_URL}/${id}`);
    return response.data;
};

export const createProject = async (data) => {
    const response = await axiosClient.post(BASE_URL, data);
    return response.data;
};

// No delete or update in requirement explicitly, but good to have
export const deleteProject = async (id) => {
    const response = await axiosClient.delete(`${BASE_URL}/${id}`);
    return response.data;
};
