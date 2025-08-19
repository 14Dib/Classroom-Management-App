import { lazy, useEffect } from 'react';
import { Navigate, createBrowserRouter } from 'react-router';
import Loadable from 'src/layouts/full/shared/loadable/Loadable';

import PrivateRoute from "../components/auth/PrivateRoute";
import PublicRoute from "../components/auth/PublicRoute";
import InstructorRoute from "../components/auth/InstructorRoute";
import StudentRoute from "../components/auth/StudentRoute";

/* ***Layouts**** */
const FullLayout = Loadable(lazy(() => import('../layouts/full/FullLayout')));
const BlankLayout = Loadable(lazy(() => import('../layouts/blank/BlankLayout')));

// authentication
const Login = Loadable(lazy(() => import('../views/auth/login/Login')));
const SetupPassword = Loadable(lazy(() => import('../views/auth/register/SetupPassword')));
const Error = Loadable(lazy(() => import('../views/auth/error/Error')));

// Instructor routes
const StudentTable = Loadable(lazy(() => import('../views/tables/StudentTable')));
const LessonTable = Loadable(lazy(() => import('../views/tables/LessonTable')));

// Student routes
const AssignLessonTable = Loadable(lazy(() => import('../views/tables/AssignLessonTable')));
const StudentForm = Loadable(lazy(() => import('../views/forms/StudentForm')));

import ChatPage from '../views/chat/ChatPage'; 

const ConditionalRedirect = () => {
    const userType = localStorage.getItem('userType');
    
    useEffect(() => {
        if (userType === 'instructor') {
            window.location.href = '/ManageClassRoom/instructor/managelesson';
        } else if (userType === 'student') {
            window.location.href = '/ManageClassRoom/student/mylesson';
        }
    }, [userType]);

    return <div>Redirecting...</div>;
};

const Router = [
  {
    path: '/',
    element: <PrivateRoute />,
    children: [
      {
        path: '/',
        element: <FullLayout />,
        children: [
          { path: '/', exact: true, element: <ConditionalRedirect /> },
          {
            path: 'instructor',
            element: <InstructorRoute />,
            children: [
              { path: 'managestudent', element: <StudentTable /> },
              { path: 'managelesson', element: <LessonTable /> },
              { path: 'chat', element: <ChatPage /> },
            ],
          },
          {
            path: 'student',
            element: <StudentRoute />,
            children: [
              { path: 'mylesson', element: <AssignLessonTable /> },
              { path: 'profile', element: <StudentForm /> },
              { path: 'chat', element: <ChatPage /> },  
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/',
    element: <BlankLayout />,
    children: [
      {
        path: 'auth',
        element: <PublicRoute />, 
        children: [
          { path: 'login', element: <Login /> },
          { path: 'setup-password', element: <SetupPassword /> },
        ],
      },
      { path: '404', element: <Error /> },
      { path: '/auth/404', element: <Error /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
];

const router = createBrowserRouter(Router, { basename: '/ManageClassRoom' });
export default router;