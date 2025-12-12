
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Loader from '../components/Loader';

const ProtectedRoute = () => {
    const { isAuthenticated, user } = useAuth(); // Assuming useAuth provides loading state if needed

    // If you had a loading state in AuthContext, handle it here:
    // if (loading) return <Loader />;

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
