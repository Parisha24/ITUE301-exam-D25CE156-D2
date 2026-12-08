import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

const AgentPanel = lazy(() => import("./pages/AgentPanel"));

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <NavBar />

                <Routes>
                    <Route path="/" element={<LoginPage />} />

                    <Route path="/book" element={
                        <ProtectedRoute role="customer">
                            <BookParcelPage />
                        </ProtectedRoute>
                    } />

                    <Route path="/my-parcels" element={
                        <ProtectedRoute role="customer">
                            <MyParcelsPage />
                        </ProtectedRoute>
                    } />

                    <Route path="/agent" element={
                        <ProtectedRoute role="agent">
                            <Suspense fallback={<p>Loading agent tools...</p>}>
                                <AgentPanel />
                            </Suspense>
                        </ProtectedRoute>
                    } />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}