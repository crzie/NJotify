import '../../styles/unauthenticated/loginPage.css';

import axios, { isAxiosError } from 'axios';
import React, { useEffect, useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { Link, useNavigate } from 'react-router-dom';

import { apiURL } from '../../utils';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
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

    if (!email) {
      setError('Please fill the email');
      return;
    }
    if (!password) {
      setError('Please fill the password');
      return;
    }

    axios
      .post(
        `${apiURL}/login`,
        {
          email: email,
          password: password,
        },
        {
          withCredentials: true,
        },
      )
      .then(() => {
        if (email === import.meta.env.VITE_ADMIN_EMAIL) {
          navigate('/artist-verification');
        } else {
          navigate('/');
        }
      })
      .catch((err: unknown) => {
        // if error/wrong credentials
        if (isAxiosError<WebResponse<string>>(err)) {
          setError(err.response?.data.data ?? '');
        }
      });
  };

  return (
    <div className="login-page-container flex-center">
      <form
        className="login-form-container flex-column align-center shadow"
        onSubmit={handleSubmit}
        noValidate
      >
        <img
          className="login-njotify-logo my-1"
          src="/assets/njotify-logo-text.png"
          alt="Logo"
        />
        <p className="login-title">Login to NJotify</p>
        <div className="login-google-button my-1">
          <FcGoogle /> Continue with Google
        </div>
        <div className="flex-column mt-1">
          <label htmlFor="email">Email</label>
          <input
            className="login-textbox"
            id="email"
            type="text"
            onChange={(e) => {
              setEmail(e.target.value);
            }}
            value={email}
            placeholder="Email"
          />
        </div>
        <div className="flex-column mt-1">
          <label htmlFor="password">Password</label>
          <input
            className="login-textbox"
            id="password"
            type="password"
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            value={password}
            placeholder="Password"
          />
        </div>
        {error && <p className="login-error mt-1">{error}</p>}
        <button className="login-submit-button bold" type="submit">
          Log In
        </button>
        <Link to="/forgot-password">Forgot your password?</Link>
        <hr />
        <p>
          <span className="login-to-register-message">
            Don&apos;t have an account?{' '}
          </span>
          <Link to="/register">Sign up for NJotify</Link>
        </p>
      </form>
    </div>
  );
}

export default LoginPage;
