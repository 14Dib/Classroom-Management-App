import { Navigate, Outlet } from 'react-router-dom';

const PublicRoute = () => {
  const token = localStorage.getItem('token');
  const userType = localStorage.getItem('userType');

  if (token && userType) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;