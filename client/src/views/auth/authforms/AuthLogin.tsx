import React, { useState } from 'react';
import { Button, Label, TextInput } from 'flowbite-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/auth';
const API_URL_STUDENT = 'http://localhost:5000/student';
const AuthLogin = () => {
  const [identifier, setIdentifier] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [accessCode, setAccessCode] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [userType, setUserType] = useState<'instructor' | 'student' |  null>(null);
  const [studentLoginMethod, setStudentLoginMethod] = useState<'sms' | 'email' | 'emailandpass' | null>(null);
  const [isCodeSent, setIsCodeSent] = useState<boolean>(false);

  const navigate = useNavigate();

  const handleGetInstructorAndStudentCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      await axios.post(`${API_URL}/createAccessCode`, { phoneNumber: identifier });
      setIsCodeSent(true);
      setMessage(`Code has been sent to ${identifier}.`);
    } catch (error) {
      const errorMessage = axios.isAxiosError(error) 
      ? error.response?.data?.message || error.response?.data?.error || 'Error sending code.' 
      : 'An error occurred.';
      setMessage(errorMessage);
    }
  };

  const handleValidateInstructorAndStudentCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const response = await axios.post(`${API_URL}/validateAccessCode`, { phoneNumber: identifier, accessCode });
      const { accessToken, userType, user , phoneNumber} = response.data;
      localStorage.setItem('token', accessToken);
      localStorage.setItem('userType', userType);
      localStorage.setItem('user', user);
      localStorage.setItem('phoneNumber', phoneNumber);
      if (userType === 'instructor') {
        navigate('/instructor/managelesson');
      }
      if (userType === 'student') {
        navigate('/student/mylesson');
      }
    } catch (error) {
      console.log(error);
      const errorMessage = axios.isAxiosError(error) 
      ? error.response?.data?.message || error.response?.data?.error || 'Validation failed.' 
      : 'An error occurred.';
      setMessage(errorMessage);
    }
  };

  const handleGetStudentCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      await axios.post(`${API_URL_STUDENT}/loginEmail`, { email: identifier });
      setIsCodeSent(true);
      setMessage(`Code has been sent to ${identifier}.`);
    } catch (error) {
      const errorMessage = axios.isAxiosError(error) 
      ? error.response?.data?.message || error.response?.data?.error || 'Validation failed.' 
      : 'An error occurred.';
      setMessage(errorMessage);
    }
  };

  const handleValidateStudentCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const response = await axios.post(`${API_URL_STUDENT}/validateAccessCode`, { email: identifier, accessCode });
      const { accessToken, userType, user , phoneNumber} = response.data;
      localStorage.setItem('token', accessToken);
      localStorage.setItem('userType', userType);
      localStorage.setItem('user', user);
      localStorage.setItem('phoneNumber', phoneNumber);
      if (userType === 'instructor') {
        navigate('/instructor/managelesson');
      }
      if (userType === 'student') {
        navigate('/student/mylesson');
      }
    } catch (error) {
      const errorMessage = axios.isAxiosError(error) 
      ? error.response?.data?.message || error.response?.data?.error || 'Access code validation failed.' 
      : 'An error occurred.';
      setMessage(errorMessage);
    }
  };
  
  const handleEmailPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const response = await axios.post(`${API_URL_STUDENT}/loginWithEmailAndPassword`, { email: identifier, password });
      const { accessToken, userType, user , phoneNumber} = response.data;
      localStorage.setItem('token', accessToken);
      localStorage.setItem('userType', userType);
      localStorage.setItem('user', user);
      localStorage.setItem('phoneNumber', phoneNumber);
      if (userType === 'instructor') {
        navigate('/instructor/managelesson');
      }
      if (userType === 'student') {
        navigate('/student/mylesson');
      }
    } catch (error) {
      const errorMessage = axios.isAxiosError(error) ? error.response?.data?.message || error.response?.data?.error || 'Email not valid' : 'An error occurred.';
      setMessage(errorMessage);
    }
  };

  const handleGoBack = () => {
    setMessage('');
    setIdentifier('');
    setPassword('');
    setAccessCode('');
    setIsCodeSent(false);
    
    if (studentLoginMethod) {
      setStudentLoginMethod(null);
    } else if (userType) {
      setUserType(null);
    }
  };
  
  return (
    <>
      {userType && (
        <p className='mb-4 text-center'>Sign in as: <b>{userType === 'instructor' ? 'Instructor' : 'Student'}</b></p>
      )}
      <p className='mb-4 text-red-500'>{message}</p>

      {!userType && (
        <div className='flex flex-col justify-center items-center gap-6'>
          <Button color={"primary"}  className="w-64 bg-primary text-white rounded-xl py-2 " onClick={() => setUserType('instructor')}>Sign in as Instructor</Button>
          <Button color={"primary"}  className="w-64 bg-primary text-white rounded-xl py-2 " onClick={() => setUserType('student')}>Sign in as Student</Button>
        </div>
      )}

      {userType === 'instructor' && (
        !isCodeSent ? (
          <form onSubmit={handleGetInstructorAndStudentCode}>
            <div className="mb-4">
              <div className="mb-2 block">
                <Label htmlFor="phoneNumber" value="Phone Number" />
              </div>
              <TextInput
                id="phoneNumber"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                className="form-control form-rounded-xl"
              />
            </div>
            <Button type="submit" color={"primary"}  className="w-full bg-primary text-white rounded-xl ">
              Get SMS Code
            </Button>
            <Button type="button" onClick={handleGoBack} color={"primary"}  className="w-full bg-primary text-white rounded-xl mt-4">
              Back
            </Button>
          </form>
        ) : (
          <form onSubmit={handleValidateInstructorAndStudentCode}>
            <div className="mb-4">
              <div className="mb-2 block">
                <Label htmlFor="accessCode" value="Enter Code" />
              </div>
              <TextInput
                id="accessCode"
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                required
              />
            </div>
            <Button type="submit" color={"primary"}  className="w-full bg-primary text-white rounded-xl ">
              Verify
            </Button>
            <Button type="button" onClick={() => setIsCodeSent(false)} color={"primary"}  className="w-full bg-primary text-white rounded-xl mt-4">
              Back
            </Button>
          </form>
        )
      )}

      {userType === 'student' && !studentLoginMethod && (
        <div className='flex flex-col justify-center items-center gap-4'>
          <Button color={"primary"}  className="w-64 bg-primary text-white rounded-xl" onClick={() => setStudentLoginMethod('emailandpass')}>Login with Email & Password</Button>
          <Button color={"primary"}  className="w-64 bg-primary text-white rounded-xl" onClick={() => setStudentLoginMethod('email')}>Login with Email</Button>
          <Button color={"primary"}  className="w-64 bg-primary text-white rounded-xl" onClick={() => setStudentLoginMethod('sms')}>Login with SMS Code</Button>
          <Button color={"primary"}  className="w-64 bg-primary text-white rounded-xl" onClick={handleGoBack}>
            Back
          </Button>
        </div>
      )}

      {userType === 'student' && studentLoginMethod === 'emailandpass' && (
        <form onSubmit={handleEmailPasswordLogin}>
          <div className="mb-4">
            <div className="mb-2 block">
              <Label htmlFor="emailandpass" value="Email" />
            </div>
            <TextInput
              id="emailandpass"
              type="email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <div className="mb-2 block">
              <Label htmlFor="password" value="Password" />
            </div>
            <TextInput
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" color={"primary"}  className="w-full bg-primary text-white rounded-xl">
            Sign in
          </Button>
          <Button type="button" onClick={handleGoBack} color={"primary"}  className="w-full bg-primary text-white rounded-xl mt-4">
            Back
          </Button>
        </form>
      )}

      {userType === 'student' && studentLoginMethod === 'email' && (
        !isCodeSent ? (
          <form onSubmit={handleGetStudentCode}>
            <div className="mb-4">
              <div className="mb-2 block">
                <Label htmlFor="email" value="Email" />
              </div>
              <TextInput
                id="email"
                type="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
            <Button type="submit" color={"primary"}  className="w-full bg-primary text-white rounded-xl">
              Get Email Code
            </Button>
            <Button type="button" onClick={handleGoBack} color={"primary"}  className="w-full bg-primary text-white rounded-xl mt-4">
              Back
            </Button>
          </form>
        ) : (
          <form onSubmit={handleValidateStudentCode}>
            <div className="mb-4">
              <div className="mb-2 block">
                <Label htmlFor="accessCode" value="Enter Code" />
              </div>
              <TextInput
                id="accessCode"
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                required
              />
            </div>
            <Button type="submit" color={"primary"}  className="w-full bg-primary text-white rounded-xl">
              Verify
            </Button>
            <Button type="button" onClick={() => setIsCodeSent(false)} color={"primary"}  className="w-full bg-primary text-white rounded-xl mt-4">
              Back
            </Button>
          </form>
        )
      )}

      {userType === 'student' && studentLoginMethod === 'sms' && (
        !isCodeSent ? (
          <form onSubmit={handleGetInstructorAndStudentCode}>
            <div className="mb-4">
              <div className="mb-2 block">
                <Label htmlFor="phoneNumber" value="Phone Number" />
              </div>
              <TextInput
                id="phoneNumber"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                className="form-control form-rounded-xl"
              />
            </div>
            <Button type="submit" color={"primary"}  className="w-full bg-primary text-white rounded-xl">
              Get SMS Code
            </Button>
            <Button type="button" onClick={handleGoBack} color={"primary"}  className="w-full bg-primary text-white rounded-xl mt-4">
              Back
            </Button>
          </form>
        ) : (
          <form onSubmit={handleValidateInstructorAndStudentCode}>
            <div className="mb-4">
              <div className="mb-2 block">
                <Label htmlFor="accessCode" value="Enter Code" />
              </div>
              <TextInput
                id="accessCode"
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                required
                className="form-control form-rounded-xl"
              />
            </div>
            <Button type="submit" color={"primary"}  className="w-full bg-primary text-white rounded-xl">
              Verify
            </Button>
            <Button type="button" onClick={() => setIsCodeSent(false)} color={"primary"}  className="w-full bg-primary text-white rounded-xl mt-4">
              Back
            </Button>
          </form>
        )
      )}
    </>
  );
};

export default AuthLogin;