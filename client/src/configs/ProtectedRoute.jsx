import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useMyUser } from "../contexts/MyUserContext";

const ProtectedRoute = ({ allowedRoles }) => {
    const { user } = useMyUser();
    const location = useLocation();

    if (!user) {
        return (
            <Navigate
                to="/login"
                state={{ from: location.pathname + location.search }}
                replace
            />
        );
    }

    const userRoles = Array.isArray(user.roles) ? user.roles : [];
    const hasAllowedRole = allowedRoles
        ? userRoles.some((role) => allowedRoles.includes(role))
        : true;

    if (allowedRoles && !hasAllowedRole) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;