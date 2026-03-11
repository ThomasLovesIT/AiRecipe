import axiosInstance from './axiosInstance';
import { API_PATHS } from './apiPath';

// Auth
export const registerUser = (data) => axiosInstance.post(API_PATHS.AUTH.REGISTER, data);
export const loginUser = (data) => axiosInstance.post(API_PATHS.AUTH.LOGIN, data);
export const getMe = () => axiosInstance.get(API_PATHS.AUTH.ME);

// Recipes
export const saveRecipe = (data) => axiosInstance.post(API_PATHS.RECIPES.SAVE, data);
export const getRecipes = (params) => axiosInstance.get(API_PATHS.RECIPES.GET_ALL, { params });
export const getRecipeById = (id) => axiosInstance.get(API_PATHS.RECIPES.GET_BY_ID(id));
export const deleteRecipe = (id) => axiosInstance.delete(API_PATHS.RECIPES.DELETE(id));
export const toggleFavorite = (id) => axiosInstance.patch(API_PATHS.RECIPES.TOGGLE_FAVORITE(id));
export const uploadResultPhoto = (id, formData) => 
  axiosInstance.patch(API_PATHS.RECIPES.RESULT_PHOTO(id), formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

// Users
export const updatePreferences = (data) => axiosInstance.patch(API_PATHS.USERS.PREFERENCES, data);
export const updateAvatar = (formData) => 
  axiosInstance.patch(API_PATHS.USERS.AVATAR, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });