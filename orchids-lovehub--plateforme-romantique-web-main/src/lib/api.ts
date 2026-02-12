const API_BASE = "/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("lovehub_token");
}

export function setToken(token: string) {
  localStorage.setItem("lovehub_token", token);
}

export function removeToken() {
  localStorage.removeItem("lovehub_token");
}

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// Auth
export const auth = {
  register: (name: string, email: string, password: string) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }),
  login: (email: string, password: string) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request("/auth/me"),
};

// Projects
export const projects = {
  list: () => request("/projects"),
  get: (id: string) => request(`/projects/${id}`),
  create: (type: string, title: string, content?: any, settings?: any) =>
    request("/projects", { method: "POST", body: JSON.stringify({ type, title, content, settings }) }),
  update: (id: string, data: { title?: string; content?: any; settings?: any }) =>
    request(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) => request(`/projects/${id}`, { method: "DELETE" }),
  answers: (id: string) => request(`/projects/${id}/answers`),
};

// Public
export const pub = {
  get: (shareId: string) => request(`/public/${shareId}`),
  answer: (shareId: string, data: any) =>
    request(`/public/${shareId}/answer`, { method: "POST", body: JSON.stringify({ data }) }),
};
