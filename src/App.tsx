import { Route, Routes, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import Builder from "./pages/Builder.$formId";
import PublicForm from "./pages/Forms.$slug";
import Responses from "./pages/Responses.$formId";
import Auth from "./pages/Auth";
import { useAuth } from "./lib/store-api";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/auth" replace />;
};

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/forms/:slug" element={<PublicForm />} />
      
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/builder/:formId" element={<ProtectedRoute><Builder /></ProtectedRoute>} />
      <Route path="/responses/:formId" element={<ProtectedRoute><Responses /></ProtectedRoute>} />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App