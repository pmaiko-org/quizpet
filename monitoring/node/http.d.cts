export function routeOf(value: unknown): string;
export function httpFields(method: unknown, path: unknown, status: unknown, source?: unknown): {
  "http.method": string;
  "http.route": string;
  [key: string]: string | number;
};
