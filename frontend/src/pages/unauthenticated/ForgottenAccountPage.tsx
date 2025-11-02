import '../../styles/unauthenticated/forgotPasswordPage.css';

import axios, { isAxiosError } from 'axios';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { apiURL } from '../../utils';

function ForgottenAccountPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (res.data.data) {
          navigate('/');
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email');
      return;
    }

    axios
      .post(`${apiURL}/forgot-password`, {
        email: email,
      })
      .then((_) => {
        setShowSuccessMessage(true);
      })
      .catch((err: unknown) => {
        if (isAxiosError<WebResponse<string>>(err)) {
          setError(err.response?.data.data ?? '');
        }
      });
  };

  return (
    <div className="forget-page-container flex-center">
      {!showSuccessMessage ? (
        <form
          className="forget-form-container flex-column align-center shadow"
          onSubmit={handleSubmit}
          noValidate
        >
          <img
            className="forget-njotify-logo my-1"
            src="/assets/njotify-logo-text.png"
            alt="Logo"
          />
          <p className="forget-title">Find Your Account</p>
          <div className="flex-column mt-1">
            <label htmlFor="email">Email</label>
            <input
              className="forget-textbox"
              id="email"
              type="email"
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              value={email}
              placeholder="Email"
            />
          </div>
          {error && <p className="forget-error mt-1">{error}</p>}
          <button className="forget-submit-button bold" type="submit">
            Search
          </button>
          <Link to="/login">Cancel</Link>
        </form>
      ) : (
        <SuccessMessage email={email} />
      )}
    </div>
  );
}

interface SuccessMessageProps {
  email: string;
}

function SuccessMessage({ email }: SuccessMessageProps) {
  return (
    <div className="forget-form-container flex-column align-center shadow">
      <img
        className="forget-njotify-logo my-1"
        src="/assets/njotify-logo-text.png"
        alt="Logo"
      />
      <p className="forget-title">Check Your Email</p>
      <p className="mt-1">
        A link to password reset has been sent to your email: {email}
      </p>
      <Link to="/login">Back to Login</Link>
    </div>
  );
}

export default ForgottenAccountPage;
