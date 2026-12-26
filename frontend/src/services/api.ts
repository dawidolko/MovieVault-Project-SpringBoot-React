/* api.ts: the one way to the API. Every call but signing in carries the token of the account.
   reasonOf: What the API said about an error, or the sentence of the page when it said nothing. */
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, isAxiosError } from "axios";

let axiosInstance: AxiosInstance | null = null;

function createAxiosInstance(): AxiosInstance {
  if (axiosInstance) return axiosInstance;

  axiosInstance = axios.create({
    baseURL: "/api",
  });

  axiosInstance.interceptors.request.use((config) => {
    const isPublicRoute = config.url?.includes("/auth/");
    if (!isPublicRoute) {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.set("Authorization", `Bearer ${token}`);
      }
    }
    return config;
  });

  return axiosInstance;
}

export function resetAxiosInstance() {
  axiosInstance = null;
}

export const api = {
  get: (url: string, params?: object, config?: AxiosRequestConfig): Promise<AxiosResponse> => {
    const instance = createAxiosInstance();
    return instance.get(url, { ...config, params });
  },
  post: (url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse> => {
    const instance = createAxiosInstance();
    return instance.post(url, data, config);
  },
  put: (url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse> => {
    const instance = createAxiosInstance();
    return instance.put(url, data, config);
  },
  delete: (url: string, config?: AxiosRequestConfig): Promise<AxiosResponse> => {
    const instance = createAxiosInstance();
    return instance.delete(url, config);
  },
};

export const reasonOf = (error: unknown, otherwise: string): string =>
  (isAxiosError(error) && error.response?.data?.error) || otherwise;

export { createAxiosInstance, axiosInstance };
