
import { clearAuthSession, getActiveAuthRole, getAuthSession } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getRequestRole(endpoint, requestedRole) {
  if (requestedRole) return requestedRole;
  if (endpoint.startsWith("/api/client/")) return "client";
  if (endpoint.startsWith("/api/freelancer/")) return "freelancer";
  if (endpoint.startsWith("/api/proposals/project/")) {
    return endpoint.endsWith("/mine") ? "freelancer" : "client";
  }
  if (/\/(accept|reject)$/.test(endpoint)) return "client";
  if (endpoint.startsWith("/api/proposals/")) {
    return "freelancer";
  }

  const pathname = window.location.pathname;
  if (pathname.startsWith("/client/")) return "client";
  if (
    pathname.startsWith("/freelancer/") ||
    pathname.startsWith("/project/")
  ) {
    return "freelancer";
  }

  return getActiveAuthRole();
}

export async function clientApi(endpoint, options = {}, requestedRole) {
  const role = getRequestRole(endpoint, requestedRole);
  const { token } = getAuthSession(role);
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (response.status === 401) {
    clearAuthSession(role);
    window.location.href = "/login";
    throw new Error("Please log in again.");
  }

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}
