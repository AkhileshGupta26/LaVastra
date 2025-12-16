import { Navigate } from "react-router-dom";
import { useAuth } from "../store/auth.store";

export default function ProtectedRoute({ children, role }) {
    const { user } = useAuth();

    if (!user) return <Navigate to="/login" />;

    // Case-insensitive role check
    if (role && user.role?.toUpperCase() !== role.toUpperCase()) {
        return <Navigate to="/" />;
    }

    return children;
}
