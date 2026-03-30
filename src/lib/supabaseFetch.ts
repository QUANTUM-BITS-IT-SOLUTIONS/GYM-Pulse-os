// Custom fetch wrapper with retry for flaky preview proxy connections
export function createRetryFetch(maxRetries = 3, baseDelay = 500): typeof fetch {
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let lastError: Error | undefined;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(input, init);
        return response;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        if (attempt < maxRetries) {
          await new Promise(r => setTimeout(r, baseDelay * (attempt + 1)));
        }
      }
    }
    throw lastError;
  };
}
