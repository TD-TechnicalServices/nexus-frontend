import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function useAdminIdentity() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [avatarFailed, setAvatarFailed] = useState(false);

  const displayName = useMemo(() => {
    const metadata = user?.user_metadata ?? {};
    const first = metadata.firstName || metadata.first_name || "";
    const last = metadata.lastName || metadata.last_name || "";
    if (first || last) return `${first} ${last}`.trim();
    return user?.email ?? "Admin User";
  }, [user]);

  const avatarSrc = useMemo(() => {
    const metadata = user?.user_metadata ?? {};
    return metadata.avatarUrl || metadata.avatar_url || metadata.avatar || null;
  }, [user]);

  const initials = useMemo(() => {
    const name = displayName?.trim();
    if (!name) return "A";
    const parts = name.split(" ").filter(Boolean);
    if (parts.length === 0) return name.charAt(0).toUpperCase();
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }, [displayName]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarSrc]);

  const handleLogout = useCallback(() => {
    signOut();
    navigate("/admin/login", { replace: true });
  }, [navigate, signOut]);

  return {
    avatarSrc,
    avatarFailed,
    setAvatarFailed,
    displayName,
    initials,
    handleLogout,
  };
}

export default useAdminIdentity;
