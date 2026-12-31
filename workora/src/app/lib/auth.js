const sessionKeys = {
  client: { token: "clientToken", user: "clientUser" },
  freelancer: { token: "freelancerToken", user: "freelancerUser" },
};

function migrateLegacySession() {
  const token = localStorage.getItem("token");
  const userValue = localStorage.getItem("user");

  if (!token || !userValue) return;

  try {
    const user = JSON.parse(userValue);
    const keys = sessionKeys[user?.role];

    if (!keys) return;

    if (!localStorage.getItem(keys.token)) {
      localStorage.setItem(keys.token, token);
      localStorage.setItem(keys.user, userValue);
    }

    if (!localStorage.getItem("activeRole")) {
      localStorage.setItem("activeRole", user.role);
    }

    localStorage.removeItem("token");
    localStorage.removeItem("user");
  } catch (error) {
    console.error("Unable to migrate saved login:", error);
  }
}

export function getAuthSession(role) {
  const keys = sessionKeys[role];
  if (!keys) throw new Error(`Unsupported account role: ${role}`);

  migrateLegacySession();

  const token = localStorage.getItem(keys.token);
  const userValue = localStorage.getItem(keys.user);
  let user = null;

  if (userValue) {
    try {
      user = JSON.parse(userValue);
    } catch (error) {
      console.error("Unable to read saved user information:", error);
    }
  }

  return { token, user };
}

export function saveAuthSession(role, token, user) {
  const keys = sessionKeys[role];
  if (!keys) throw new Error(`Unsupported account role: ${role}`);

  migrateLegacySession();
  localStorage.setItem(keys.token, token);
  localStorage.setItem(keys.user, JSON.stringify(user));
  localStorage.setItem("activeRole", role);
}

export function clearAuthSession(role) {
  const keys = sessionKeys[role];
  if (!keys) throw new Error(`Unsupported account role: ${role}`);

  migrateLegacySession();
  localStorage.removeItem(keys.token);
  localStorage.removeItem(keys.user);

  if (localStorage.getItem("activeRole") === role) {
    const otherRole = role === "client" ? "freelancer" : "client";
    const otherKeys = sessionKeys[otherRole];
    if (localStorage.getItem(otherKeys.token)) {
      localStorage.setItem("activeRole", otherRole);
    } else {
      localStorage.removeItem("activeRole");
    }
  }
}

export function getActiveAuthRole() {
  migrateLegacySession();

  const role = localStorage.getItem("activeRole");
  if (role === "client" || role === "freelancer") return role;

  const pathname = window.location.pathname;
  if (pathname.startsWith("/client/")) return "client";
  if (
    pathname.startsWith("/freelancer/") ||
    pathname.startsWith("/project/")
  ) {
    return "freelancer";
  }

  return "client";
}
