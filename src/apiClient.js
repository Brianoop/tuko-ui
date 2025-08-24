import axios from 'axios';
import config from '@/config'; // Assuming `config.js` is in `src`

const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

export default apiClient;
