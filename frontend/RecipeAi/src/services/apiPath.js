export const BASE_URL = 'http://localhost:5000/api';

export const API_PATHS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    ME: '/auth/me',
  },
  RECIPES: {
    GENERATE: '/recipes/generate',
    TWEAK: '/recipes/tweak',
    SAVE: '/recipes',
    GET_ALL: '/recipes',
    GET_BY_ID: (id) => `/recipes/${id}`,
    DELETE: (id) => `/recipes/${id}`,
    TOGGLE_FAVORITE: (id) => `/recipes/${id}/favorite`,
    RESULT_PHOTO: (id) => `/recipes/${id}/result-photo`,
  },
  USERS: {
    PREFERENCES: '/users/preferences',
    AVATAR: '/users/avatar',
  },
};