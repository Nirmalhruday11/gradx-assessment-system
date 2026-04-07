import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => {
        if (response.data && response.data.status === 'success') {
            return { ...response, data: response.data.data, message: response.data.message };
        }
        return response;
    },
    (error) => {
        if (error.response?.data?.message) {
            error.message = error.response.data.message;
        } else if (error.response?.data && typeof error.response.data === 'string') {
            error.message = error.response.data;
        }
        return Promise.reject(error);
    }
);

export default api;
