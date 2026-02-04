// API configuration for Memfile Cloud
export const API_BASE_URL = 'https://d3kd3fog91hn98uogcag.baseapi.memfiredb.com/functions/v1/server';
export const API_PREFIX = '/make-server-ec0a85fe';

// Helper function to create API URLs
export function createApiUrl(endpoint: string): string {
  return `${API_BASE_URL}${API_PREFIX}${endpoint}`;
}

// Helper function to make authenticated API calls
export async function apiCall(
  endpoint: string, 
  options: RequestInit = {}, 
  accessToken?: string | null
): Promise<Response> {
  const url = createApiUrl(endpoint);
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  
  return fetch(url, {
    ...options,
    headers,
  });
}

// Helper function for multipart form data requests
export async function apiUpload(
  endpoint: string,
  formData: FormData,
  accessToken?: string | null
): Promise<Response> {
  const url = createApiUrl(endpoint);
  
  const headers: HeadersInit = {};
  
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  
  return fetch(url, {
    method: 'POST',
    headers,
    body: formData,
  });
}