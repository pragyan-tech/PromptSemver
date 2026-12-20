import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Dashboard from "./pages/Dashboard";
import Prompts from "./pages/Prompts";
import PromptForm from "./pages/PromptForm";
import PromptDetails from "./pages/PromptDetails";
import VersionForm from "./pages/VersionForm";
import TestCases from "./pages/TestCases";
import Evaluations from "./pages/Evaluations";
import VersionHistory from "./pages/VersionHistory";
import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <div className="app-layout">
                <Sidebar />

                <div className="main-layout">
                    <Topbar />

                    <main className="main-content">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/prompts" element={<Prompts />} />
                            <Route path="/prompts/new" element={<PromptForm />} />
                            <Route path="/prompts/:id" element={<PromptDetails />} />
                            <Route path="/prompts/:id/edit" element={<PromptForm />} />
                            <Route path="/prompts/:id/versions/new" element={<VersionForm />} />
                            <Route path="/test-cases" element={<TestCases />} />
                            <Route path="/evaluations" element={<Evaluations />} />
                            <Route path="/versions" element={<VersionHistory />} />
                            <Route path="*" element={<Dashboard />} />
                        </Routes>
                    </main>
                </div>
            </div>
        </BrowserRouter>
    );
}

export default App;