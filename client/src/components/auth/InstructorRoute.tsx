import { Navigate, Outlet } from 'react-router-dom';

const InstructorRoute = () => {
  const userType = localStorage.getItem('userType');

  if (userType === 'instructor') {
    return <Outlet />;
  }

  return <Navigate to="/" replace />;
};

export default InstructorRoute;