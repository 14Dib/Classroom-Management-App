import React, { useState, useEffect, FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button, Label, TextInput, Card } from 'flowbite-react';

const SetupPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [token, setToken] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const urlToken = searchParams.get('token');
    const urlEmail = searchParams.get('email');
    if (!urlToken || !urlEmail) {
          setMessage('Invalid token or email.');
          setIsLoading(false);
          navigate('/');
          return; 
      }
    if (urlToken && urlEmail) {
      setToken(urlToken);
      setEmail(urlEmail);
      setIsLoading(false);
    } else {
      setMessage('Invalid token or email.');
      setIsLoading(false);
    }
  }, [location.search]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    if (!token || !email) {
      setMessage('Invalid token or email.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/student/setupPassword', {
        token,
        password
      });

      setMessage(response.data.message);
      setTimeout(() => navigate('/auth/login'), 2000);
      
    } catch (error: any) {
      setMessage(error.response?.data?.message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <>
      <Card className="w-full max-w-md p-6">
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <div className="mb-2 block">
              <Label htmlFor="email" value="Email Address" />
            </div>
            <TextInput
              id="email"
              type="email"
              sizing="md"
              disabled
              value={email} 
              className="form-control form-rounded-xl"
            />
          </div>
          <div className="mb-6">
            <div className="mb-2 block">
              <Label htmlFor="userpwd" value="Password" />
            </div>
            <TextInput
              id="userpwd"
              type="password"
              sizing="md"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-control form-rounded-xl"
            />
          </div> 
          <div className="mb-6">
            <div className="mb-2 block">
              <Label htmlFor="userpwdconfirm" value="Confirm Password" />
            </div>
            <TextInput
              id="userpwdconfirm"
              type="password"
              sizing="md"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="form-control form-rounded-xl"
            />
          </div> 
          {message && <div className="text-sm text-center mb-4 text-red-500">{message}</div>}
          <Button color={'primary'} type="submit" className="w-full">Set Up</Button> 
        </form>
      </Card>
    </>
  );
};

export default SetupPasswordPage;