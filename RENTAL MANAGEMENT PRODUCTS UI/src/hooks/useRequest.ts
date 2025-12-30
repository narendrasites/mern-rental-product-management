// src/hooks/useRequest.ts
'use client';

import { useState } from 'react';
import axiosInstance from '@/lib/api/axiosInstance';
import { getToken, getRole } from '@/lib/auth';
import { getUserTypeFromPath } from '@/utils/getUserTypeFromPath';
import { handleApiError } from '@/lib/api/handleApiError';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface ExecuteOptions {
  method: Method;
  url: string;
  data?: any;
  queryParams?: Record<string, string | number>;
  isForm?: boolean;
  isPublic?: boolean;
  onSuccess?: (res: any) => void;
  onError?: (err: any) => void;
  withToast?: boolean;
  // headers?: Record<string, string>; // ✅ custom headers option
}

const useRequest = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const execute = async (options: ExecuteOptions) => {
    const {
      method,
      url,
      data,
      queryParams,
      isForm = false,
      isPublic = false,
      onSuccess,
      onError,
      withToast = true,
    } = options;

    setIsLoading(true);
    setError(null);
    try {
      const headers: Record<string, string> = {};
      const token = !isPublic ? getToken() : undefined;
      const userType = isPublic 
        ? getUserTypeFromPath() 
        : getRole()?.toLowerCase();

      // Validate user type
      if (!isPublic && (!userType || !['admin', 'client', 'tester'].includes(userType))) {
        throw new Error("Invalid user-type");
      }

      // Set auth headers for all requests
      if (token) headers['x-token'] = token;
      if (userType) headers['user-type'] = userType;
      // Object.assign(headers, options.headers || {});

      // Special handling for FormData
      const requestConfig = {
        method,
        url,
        params: queryParams,
        headers,
        // Critical for FormData:
        ...(isForm ? {
          data,
          transformRequest: (data: any) => data, // Bypass axios JSON transform
        } : {
          data: !isForm ? data : undefined
        }),
      };

      const response = await axiosInstance.request(requestConfig);
      const responseData = response.data;

      if (responseData?.success === false) {
        throw Object.assign(new Error('API success: false'), { response });
      }

      onSuccess?.(responseData);
      return responseData;
    } catch (err: any) {
      setError(err);
      if (withToast) handleApiError(err);
      onError?.(err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { isLoading, error, execute };
};

export default useRequest;
