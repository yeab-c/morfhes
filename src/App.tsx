import { Route, Routes } from "react-router-dom"
import Index from "./pages/Index"
import Dashboard from "./pages/Dashboard"

const App = () => {
  return (
    <>
        <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
    </>
  )
}

export default App