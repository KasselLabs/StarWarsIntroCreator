import axios from 'axios';
import * as Sentry from '@sentry/browser';

const REQUEST_TIMEOUT = 20000;
const MAX_RETRIES = 3;

function Http(baseURL) {
  const http = axios.create({
    baseURL,
    timeout: REQUEST_TIMEOUT,
  });

  http.interceptors.response.use((response) => response, async (error) => {
    const { config } = error;
    // Keep the destination and retry budget local to this request.
    const retries = config?.introRetries || 0;
    if (config && retries < MAX_RETRIES && !axios.isCancel(error)) {
      return http.request({ ...config, introRetries: retries + 1 });
    }
    // Never attach the original config, response body or customer details.
    Sentry.captureException(new Error('Intro request failed after retries'), {
      tags: { status: error.response?.status || 'network' },
    });
    throw error;
  });

  return http;
}

export default Http;
