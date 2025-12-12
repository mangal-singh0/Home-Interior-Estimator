
import axiosClient from './axiosClient';

const BASE_URL = '/recipes';

// Usually recipes are managed as part of products, but if there are separate endpoints:
export const addRecipeToProduct = async (productId, recipeData) => {
    // This depends on backend implementation. 
    // Assuming POST /api/v1/products/{id}/recipes or POST /api/v1/recipes with productId
    const response = await axiosClient.post(`${BASE_URL}`, { ...recipeData, productId });
    return response.data;
};

export const getRecipesByProduct = async (productId) => {
    const response = await axiosClient.get(`${BASE_URL}/product/${productId}`);
    return response.data;
};
