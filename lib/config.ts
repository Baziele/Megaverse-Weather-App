export const API_BASE_URL = "https://backend-mysafespace.onrender.com";

// Weather API endpoints
export const ENDPOINTS = {
    WEATHER: `${API_BASE_URL}/api/weather`,
    WEATHER_FORECAST: `${API_BASE_URL}/api/weather/forecast`,
    WEATHER_SUMMARY: `${API_BASE_URL}/api/weather-summary`,
    AUTH: {
        LOGIN: `${API_BASE_URL}/auth/login`,
        REGISTER: `${API_BASE_URL}/auth/register`,
    },
    EVENTS: {
        LIST: `${API_BASE_URL}/events`,
        CREATE: `${API_BASE_URL}/events`,
        MY_EVENTS: `${API_BASE_URL}/events/me`,
        GET: (id: string) => `${API_BASE_URL}/events/${id}`,
        DELETE: (id: string) => `${API_BASE_URL}/events/${id}`,
    },
};
