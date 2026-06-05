export async function fetchUser(token: string) {
  if (!token) {
    console.log("Missing Token!");
    return;
  }

  const resp = await fetch("/api/users/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!resp.ok) {
    throw new Error("Failed to fetch user");
  }

  const data = await resp.json();
  return data.user;
}
