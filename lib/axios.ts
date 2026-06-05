'use client';

import { refreshStaffToken } from '@/services/api/admin/auth/auth.service';
import TokenService from '@/services/token-service';
import axios, { AxiosRequestConfig } from 'axios';

const MAX_RETRIES = 3;

const apiClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

apiClient.interceptors.request.use(
  function (config) {
    const token = TokenService.getAccessToken();

    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  function (response) {
    return response;
  },
  async function (error) {
    const config = error.config;
    const shouldRetry = !error.response || error.response.status === 401;

    if (!shouldRetry) {
      return Promise.reject(error);
    }

    config._retryCount = config._retryCount ?? 0;

    if (config._retryCount >= MAX_RETRIES) {
      return Promise.reject(error);
    }

    config._retryCount += 1;

    if (error.response.status === 401) {
      const storedToken = TokenService.getRefreshToken();

      if (storedToken) {
        const result = await refreshStaffToken(storedToken);

        if (result.success) {
          TokenService.set({
            accessToken: result.token,
            refreshToken: result.refreshToken,
          });

          config.headers.set('Authorization', `Bearer ${result.token}`);
          return apiClient(config);
        }
      }
    }

    Promise.reject(error);
  },
);

export const request = async (config: AxiosRequestConfig) => {
  return apiClient(config)
    .then((response) => response.data)
    .catch((error) => {
      return Promise.reject({
        message:
          error?.response?.data?.message ||
          error?.message ||
          'Unknown error occurred',
        status: error?.response?.status || 500,
        response: error?.response?.data || error?.response,
      });
    });
};
