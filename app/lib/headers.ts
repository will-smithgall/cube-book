import { AuthError } from "@/app/lib/auth";

export function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("cubebook-auth") || "";

  if (!token) {
    throw new AuthError();
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}
