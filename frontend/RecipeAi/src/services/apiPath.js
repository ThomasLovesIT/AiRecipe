export const BASE_URL = 'http://localhost:5000/api';

export const API_PATHS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    ME: '/auth/me',
  },
  RECIPES: {
    GENERATE: '/recipe/generate',
    TWEAK: '/recipe/tweak',
    SAVE: '/recipe',
    GET_ALL: '/recipe',
    GET_BY_ID: (id) => `/recipe/${id}`,
    DELETE: (id) => `/recipe/${id}`,
    TOGGLE_FAVORITE: (id) => `/recipe/${id}/favorite`,
    RESULT_PHOTO: (id) => `/recipe/${id}/result-photo`,
  },
  USERS: {
    PREFERENCES: '/users/preferences',
    AVATAR: '/users/avatar',
  },
};