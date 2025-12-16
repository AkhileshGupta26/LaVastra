import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/common/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Feed from "./pages/Feed";
import DesignerDashboard from "./pages/Designer/DesignerDashboard";
import UserDashboard from "./pages/User/UserDashboard";
import UserProfile from "./pages/User/UserProfile";
import DesignerShop from "./pages/Designer/DesignerShop";
import HowItWorks from "./pages/Static/HowItWorks";
import Legal from "./pages/Static/Legal";
import Contact from "./pages/Static/Contact";
import FAQ from "./pages/Static/FAQ";
import Chat from "./pages/Chat/Chat";


import ProtectedRoute from "./routes/ProtectedRoute";
import { ToastProvider } from "./components/common/ToastProvider";
import Footer from "./components/common/Footer";

export default function App() {
    return (
        <BrowserRouter>
            <Navbar />
            <ToastProvider />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/feed" element={<Feed />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <UserProfile />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/designer"
                    element={
                        <ProtectedRoute role="DESIGNER">
                            <DesignerDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/user"
                    element={
                        <ProtectedRoute role="USER">
                            <UserDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route path="/shop/:id" element={<DesignerShop />} />

                <Route path="/how-it-works" element={<HowItWorks />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/privacy-policy" element={<Legal type="privacy" />} />
                <Route path="/terms" element={<Legal type="terms" />} />

                <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                <Route path="/chat/:chatId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />

                {/* 404 Catch All */}
                <Route path="*" element={<div className="text-white text-center mt-20">Page Not Found</div>} />
            </Routes>
            <Footer />
        </BrowserRouter>
    );
}
