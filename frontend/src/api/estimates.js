
import axiosClient from './axiosClient';

const BASE_URL = '/estimates';

export const createEstimate = async (data) => {
    const response = await axiosClient.post(BASE_URL, data);
    return response.data;
};

export const getEstimate = async (id) => {
    const response = await axiosClient.get(`${BASE_URL}/${id}`);
    return response.data;
};

export const getEstimates = async () => { // If list needed
    const response = await axiosClient.get(BASE_URL);
    return response.data;
};

// Export endpoints
export const exportEstimateStats = async (id, format = 'pdf') => {
    const response = await axiosClient.get(`${BASE_URL}/${id}/export`, {
        params: { format },
        responseType: 'blob' // Important for file download
    });
    return response;
};
