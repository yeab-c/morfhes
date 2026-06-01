import { Route, Routes } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import Builder from "./pages/Builder.$formId";
import PublicForm from "./pages/Forms.$slug";
import Responses from "./pages/Responses.$formId";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/builder/:formId" element={<Builder />} />
      <Route path="/forms/:slug" element={<PublicForm />} />
      <Route path="/responses/:formId" element={<Responses />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App