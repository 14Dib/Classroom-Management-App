import { Navigate, Outlet } from 'react-router-dom';

const StudentRoute = () => {
  const userType = localStorage.getItem('userType');

  if (userType === 'student') {
    return <Outlet />;
  }
  
  return <Navigate to="/" replace />;
};

export default StudentRoute;