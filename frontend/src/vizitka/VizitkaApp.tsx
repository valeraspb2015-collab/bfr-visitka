import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./auth/AuthContext";
import { RequireAuth } from "./auth/RequireAuth";
import LoginScreen from "./auth/LoginScreen";
import MyCardsScreen from "./screens/MyCardsScreen";
import EditorScreen from "./screens/EditorScreen";
import PublicCardScreen from "./screens/PublicCardScreen";

export default function VizitkaApp() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/v/:slug" element={<PublicCardScreen />} />
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/" element={<RequireAuth><MyCardsScreen /></RequireAuth>} />
          <Route path="/cards/:id" element={<RequireAuth><EditorScreen /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster position="top-center" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}
