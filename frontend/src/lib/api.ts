import axios from 'axios';

// Create an axios instance with default config
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to attach the auth token
api.interceptors.request.use(
  (config) => {
    // Check if token exists in sessionStorage (assuming you store it there on login)
    // You might store it as 'token' or 'user' object
    const user = sessionStorage.getItem('user'); 
    // If you store pure token:
    const token = sessionStorage.getItem('token'); 
    
    // Better logic: usage in your app might be JSON.parse(user).token
    let actualToken = token;
    
    if (user && !token) {
        try {
            const parsedUser = JSON.parse(user);
            if (parsedUser.token) actualToken = parsedUser.token;
        } catch (e) {
            // ignore
        }
    }

    if (actualToken) {
      config.headers.Authorization = `Bearer ${actualToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
