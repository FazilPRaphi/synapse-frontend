import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
});

// 🔥 request interceptor (debug + auth-ready)
API.interceptors.request.use((config) => {
  console.log("🚀 API Request:", config.url);
  return config;
});

// 🔥 response interceptor (error handling)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("❌ API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  },
);

export const predictImage = async (file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await API.post("/predict", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data;
  } catch (error) {
    throw new Error("Prediction failed. Check backend.");
  }
};
