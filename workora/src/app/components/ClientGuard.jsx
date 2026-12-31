
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clientApi } from "../lib/api";
import { getAuthSession } from "../lib/auth";

export default function ClientGuard({ children }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    async function checkAccess() {
      const { token } = getAuthSession("client");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        // The backend verifies the JWT and client role.
        await clientApi("/api/client/profile");
        setAuthorized(true);
      } catch (error) {
        console.error("Client authorization failed:", error.message);

        router.replace("/login");
      }
    }

    checkAccess();
  }, [router]);

  if (!authorized) {
    return (
      <div className="flex w-full items-center justify-center bg-[#F8F7F2] px-[5%] py-16">
        <p className="text-[16px] font-semibold text-[#294CE8]">
          Verifying your account...
        </p>
      </div>
    );
  }

  return children;
}
