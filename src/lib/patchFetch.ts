// Patch global fetch once with retry logic for flaky preview proxy
const originalFetch = globalThis.fetch.bind(globalThis);

if (!(globalThis.fetch as any).__retryPatched) {
  const retryFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let lastError: Error | undefined;
    for (let attempt = 0; attempt <= 3; attempt++) {
      try {
        return await originalFetch(input, init);
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        if (attempt < 3) {
          await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  };

  globalThis.fetch = Object.assign(retryFetch, { __retryPatched: true }) as any;
}

export {};
