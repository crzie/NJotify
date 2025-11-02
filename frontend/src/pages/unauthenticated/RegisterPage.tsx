import '../../styles/unauthenticated/registerPage.css';

import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { Link, useNavigate } from 'react-router-dom';

import { apiURL } from '../../utils';

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hasEightCharacter, setHasEightCharacter] = useState(false);
  const [hasNumber, setHasNumber] = useState(false);
  const [hasDifferentCase, setHasDifferentCase] = useState(false);
  const [error, setError] = useState('');
  const [showActivationPrompt, setShowActivationPrompt] = useState(false);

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

  useEffect(() => {
    setHasEightCharacter(password.length >= 8);
    setHasNumber(/\d/.test(password));
    setHasDifferentCase(/[a-z]/.test(password) && /[A-Z]/.test(password));
  }, [password]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!username || !email || !password || !confirmPassword) {
      setError('All fields must be filled');
      return;
    }
    if (!/^[a-zA-Z]*$/.test(username)) {
      setError('Username must contain only alphabets');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email');
      return;
    }
    if (!hasEightCharacter || !hasNumber || !hasDifferentCase) {
      setError('Password rules must be fulfiled');
      return;
    }
    // eslint-disable-next-line security/detect-possible-timing-attacks
    if (password !== confirmPassword) {
      setError('Password must be the same as Confirm Password');
      return;
    }

    axios
      .post<WebResponse<string>>(`${apiURL}/validate-unique`, {
        username: username,
        email: email,
      })
      .then((res) => {
        const status = res.data.data;
        if (status === 'email') {
          setError('Email already exists, please use another email');
        } else if (status === 'username') {
          setError('Username already exists, please use another name');
        } else if (status === 'unique') {
          // ALL VALIDATION PASSED
          axios
            .post(`${apiURL}/register`, {
              username: username,
              email: email,
              password: password,
            })
            .then((_) => {
              setShowActivationPrompt(true);
            })
            .catch((err: unknown) => {
              console.error(err);
            });
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  return (
    <div className="register-page-container flex-center py-1">
      {!showActivationPrompt ? (
        <form
          className="register-form-container flex-column align-center shadow"
          onSubmit={handleSubmit}
          noValidate
        >
          <img
            className="register-njotify-logo my-1"
            src="/assets/njotify-logo-text.png"
            alt="Logo"
          />
          <p className="register-title">Sign up to start listening</p>
          <div className="register-google-button my-1">
            <FcGoogle /> Continue with Google
          </div>
          <div className="flex-column">
            <label htmlFor="username">Username</label>
            <input
              className="register-textbox"
              id="username"
              type="text"
              onChange={(e) => {
                setUsername(e.target.value);
              }}
              value={username}
              placeholder="Username"
            />
          </div>
          <div className="flex-column mt-1">
            <label htmlFor="email">Email</label>
            <input
              className="register-textbox"
              id="email"
              type="email"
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
              className="register-textbox"
              id="password"
              type="password"
              onChange={(e) => {
                setPassword(e.target.value);
              }}
              value={password}
              placeholder="Password"
            />
          </div>
          <div className="flex-column mt-1">
            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              className="register-textbox"
              id="confirm-password"
              type="password"
              onChange={(e) => {
                setConfirmPassword(e.target.value);
              }}
              value={confirmPassword}
              placeholder="Password"
            />
          </div>
          <div className="flex-column mt-1">
            <p>Your password must contain at least:</p>
            <div className="align-center flex gap-1">
              <div className={`register-radio`}>
                {hasEightCharacter && (
                  <div className="register-validation-check"></div>
                )}
              </div>
              <p
                className={`register-validation${hasEightCharacter ? ' c-white' : ''}`}
              >
                8 characters
              </p>
            </div>
            <div className="align-center flex gap-1">
              <div className={`register-radio`}>
                {hasNumber && <div className="register-validation-check"></div>}
              </div>
              <p
                className={`register-validation${hasNumber ? ' c-white' : ''}`}
              >
                1 number
              </p>
            </div>
            <div className="align-center flex gap-1">
              <div className={`register-radio`}>
                {hasDifferentCase && (
                  <div className="register-validation-check"></div>
                )}
              </div>
              <p
                className={`register-validation${hasDifferentCase ? ' c-white' : ''}`}
              >
                1 uppercase and 1 lowercase
              </p>
            </div>
          </div>
          {error && <p className="c-red mt-1">{error}</p>}
          <button className="register-submit-button bold" type="submit">
            Sign Up
          </button>
          <hr />
          <p>
            <span className="register-to-login-message">
              Already have an account?{' '}
            </span>
            <Link to="/login">Log In to NJotify</Link>
          </p>
        </form>
      ) : (
        <ActivationPrompt email={email} />
      )}
    </div>
  );
}

interface ActivationPromptProps {
  email: string;
}

function ActivationPrompt({ email }: ActivationPromptProps) {
  return (
    <div className="register-form-container flex-column align-center shadow">
      <img
        className="register-njotify-logo my-1"
        src="/assets/njotify-logo-text.png"
        alt="Logo"
      />
      <p className="register-title">Activate Your Account</p>
      <p className="mt-1">
        An activation link has been sent to your email: {email}
      </p>
      <Link to="/login">Back to Login</Link>
    </div>
  );
}

export default RegisterPage;
