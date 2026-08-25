import { Navigate } from 'react-router-dom';
import { Loader } from './Loader.jsx';
import { useSelector } from "react-redux";
import { checkIsAuth } from "../redux/features/auth/authSlice";

export const PrivateRoute = ({ children }) => {
    const isAuth = useSelector(checkIsAuth);
    const { isLoading } = useSelector((state) => state.auth);
    const hasToken = window.localStorage.getItem('token');

    if (!hasToken) {
        return <Navigate to="/login" replace />
    }

    if (isLoading) {
        return <Loader />;
    }

    if (!isAuth) {
        return <Navigate to="/login" replace />;
    }

    return children;
};