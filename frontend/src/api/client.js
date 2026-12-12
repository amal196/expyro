import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const errorText = (err) => err.response?.data?.message || 'Cannot reach the server';

export default api;
