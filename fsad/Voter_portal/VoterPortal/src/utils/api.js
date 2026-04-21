const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(method, path, body, token) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...(body && { body: JSON.stringify(body) }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const apiGet    = (path, token)        => request("GET",    path, null, token);
export const apiPost   = (path, body, token)  => request("POST",   path, body, token);
export const apiPut    = (path, body, token)  => request("PUT",    path, body, token);
export const apiDelete = (path, token)        => request("DELETE", path, null, token);
