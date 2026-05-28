import { Route, Routes } from "react-router-dom"
import Index from "./pages/Index"
import Dashboard from "./pages/Dashboard"
import NotFound from "./pages/NotFound"

const App = () => {
  return (
    <>
        <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    </>
  )
}

export default App