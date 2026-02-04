// MVP API Configuration - Local Mock Server
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
  FUNCTION_NAME: '',
  PATH_PREFIX: ''
};

// Global error handler for unhandled promise rejections
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason?.name === 'AbortError') {
      console.warn('Caught unhandled AbortError, preventing crash:', event.reason);
      event.preventDefault(); // Prevent the error from crashing the app
    }
  });
}

// Log the configuration for debugging
console.log('API Configuration:', {
  BASE_URL: API_CONFIG.BASE_URL,
  FUNCTION_NAME: API_CONFIG.FUNCTION_NAME,
  PATH_PREFIX: API_CONFIG.PATH_PREFIX,
  fullHealthUrl: `${API_CONFIG.BASE_URL}/functions/v1/${API_CONFIG.FUNCTION_NAME}${API_CONFIG.PATH_PREFIX}/health`
});

// Helper function to create API URLs
export function createApiUrl(endpoint: string): string {
  // Simple URL construction for MVP
  const finalUrl = `${API_CONFIG.BASE_URL}${endpoint}`;
  
  // Debug logging
  console.log('Creating API URL:', {
    endpoint,
    finalUrl
  });
  
  return finalUrl;
}

// Utility function to create a timeout promise
function createTimeoutPromise(ms: number, timeoutMessage = 'Operation timeout'): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(timeoutMessage)), ms);
  });
}

// Safe fetch wrapper that handles timeouts without AbortController
async function safeFetch(url: string, options: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  try {
    const fetchPromise = fetch(url, options);
    const timeoutPromise = createTimeoutPromise(timeoutMs, `Request timeout after ${timeoutMs}ms`);
    
    return await Promise.race([fetchPromise, timeoutPromise]);
  } catch (error) {
    // Always wrap network errors to prevent AbortError propagation
    if (error.name === 'AbortError' || error.message?.includes('aborted')) {
      throw new Error(`Network request was cancelled: ${error.message}`);
    }
    throw error;
  }
}

// Helper function to make authenticated API calls with better error handling
export async function makeApiCall(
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
  
  console.log(`Making API call to: ${url}`);
  
  try {
    const response = await safeFetch(url, {
      ...options,
      headers,
    }, 8000); // Reduced timeout - fail fast and use offline mode
    
    console.log(`API response status: ${response.status} ${response.statusText}`);
    
    if (!response.ok) {
      console.error(`API call failed: ${response.status} ${response.statusText}`);
      try {
        const errorText = await response.text();
        console.error('Error response:', errorText);
      } catch (e) {
        console.error('Unable to read error response');
      }
    }
    
    return response;
  } catch (error) {
    console.warn(`API call to ${endpoint} failed, falling back to offline mode:`, error);
    
    // Always return a failed response object instead of throwing
    return new Response(JSON.stringify({ 
      error: 'Network unavailable', 
      offline: true,
      endpoint: endpoint 
    }), {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Safe API call wrapper that never throws
export async function safeApiCall(
  endpoint: string, 
  options: RequestInit = {}, 
  accessToken?: string | null,
  fallbackData: any = null
): Promise<{ data: any; error: string | null; offline: boolean }> {
  try {
    const response = await makeApiCall(endpoint, options, accessToken);
    
    if (response.ok) {
      const data = await response.json();
      return { data, error: null, offline: false };
    } else {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      console.warn(`API call to ${endpoint} failed:`, errorData);
      return { 
        data: fallbackData, 
        error: errorData.error || 'API call failed', 
        offline: errorData.offline || false 
      };
    }
  } catch (error) {
    console.warn(`Safe API call to ${endpoint} failed:`, error);
    return { 
      data: fallbackData, 
      error: error.message || 'Network error', 
      offline: true 
    };
  }
}

// Helper function for multipart form data requests
export async function makeApiUpload(
  endpoint: string,
  formData: FormData,
  accessToken?: string | null
): Promise<Response> {
  const url = createApiUrl(endpoint);
  
  const headers: HeadersInit = {};
  
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  
  console.log(`Making API upload to: ${url}`);
  
  try {
    const response = await safeFetch(url, {
      method: 'POST',
      headers,
      body: formData,
    }, 30000);
    
    return response;
  } catch (error) {
    console.error('Upload error:', error);
    
    if (error.message?.includes('timeout') || error.message?.includes('cancelled')) {
      const enhancedError = new Error(`Upload failed: Unable to upload to ${endpoint}.`);
      enhancedError.name = 'UploadError';
      throw enhancedError;
    }
    
    throw error;
  }
}

