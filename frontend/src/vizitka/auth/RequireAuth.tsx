import React from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "./AuthContext";

export const FullScreenLoader = () => (
  <div className="grid min-h-screen place-items-center bg-[#f3f2ee]">
    <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
  </div>
);

export const RequireAuth = ({ children }: { children: React.ReactElement }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  return user ? children : <Navigate to="/login" replace />;
};
