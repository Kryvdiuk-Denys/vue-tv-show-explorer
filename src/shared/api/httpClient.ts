const API_BASE_URL = 'https://api.tvmaze.com';

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal });

  if (!response.ok) {
    throw new Error(`TVmaze request failed: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}
