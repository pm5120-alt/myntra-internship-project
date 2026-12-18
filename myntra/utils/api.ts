import { invalidate } from './events';
import axios from 'axios';
import * as SecureStore from '@/utils/persistence';
const api = axios.create({ baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000', timeout: 15000 });
api.interceptors.request.use(async (config) => { const token = await SecureStore.getItemAsync('authToken'); if (token && !config.headers.Authorization)
    config.headers.Authorization = `Bearer ${token}`; return config; });
api.interceptors.response.use(response => { if (response.config.method !== 'get')
    invalidate(); return response; });
export default api;
