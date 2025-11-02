import '../../styles/unauthenticated/resetPasswordPage.css';

import axios, { isAxiosError } from 'axios';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { apiURL } from '../../utils';

function ResetPasswordPage() {
  const { token } = useParams();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hasEightCharacter, setHasEightCharacter] = useState(false);
  const [hasNumber, setHasNumber] = useState(false);
  const [hasDifferentCase, setHasDifferentCase] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [show, setShow] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (res.data.data) {
          navigate('/');
        } else {
          axios
            .post(`${apiURL}/get-user-by-token`, {
              token: token,
            })
            .catch(() => {
              setShow(false);
            });
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate, token]);

  useEffect(() => {
    setHasEightCharacter(password.length >= 8);
    setHasNumber(/\d/.test(password));
    setHasDifferentCase(/[a-z]/.test(password) && /[A-Z]/.test(password));
  }, [password]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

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
      .post<WebResponse<string>>(`${apiURL}/change-password`, {
        token: token,
        password: password,
      })
      .then((res) => {
        setError('');
        setSuccess(res.data.data ?? '' + ', Redirecting...');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      })
      .catch((err: unknown) => {
        if (isAxiosError<WebResponse<string>>(err)) {
          setError(err.response?.data.data ?? '');
        }
      });
  };

  return (
    <div className="reset-password-page-container flex-center">
      {show ? (
        <form
          className="reset-password-form-container flex-column align-center shadow"
          onSubmit={handleSubmit}
        >
          <img
            className="reset-password-njotify-logo my-1"
            src="/assets/njotify-logo-text.png"
            alt="Logo"
          />
          <p className="reset-password-title">Reset Password</p>
          <div className="flex-column mt-1">
            <label htmlFor="password">Password</label>
            <input
              className="reset-password-textbox"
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
              className="reset-password-textbox"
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
              <div className={`reset-password-radio`}>
                {hasEightCharacter && (
                  <div className="reset-password-validation-check"></div>
                )}
              </div>
              <p
                className={`reset-password-validation${hasEightCharacter ? ' c-white' : ''}`}
              >
                8 characters
              </p>
            </div>
            <div className="align-center flex gap-1">
              <div className={`reset-password-radio`}>
                {hasNumber && (
                  <div className="reset-password-validation-check"></div>
                )}
              </div>
              <p
                className={`reset-password-validation${hasNumber ? ' c-white' : ''}`}
              >
                1 number
              </p>
            </div>
            <div className="align-center flex gap-1">
              <div className={`reset-password-radio`}>
                {hasDifferentCase && (
                  <div className="reset-password-validation-check"></div>
                )}
              </div>
              <p
                className={`reset-password-validation${hasDifferentCase ? ' c-white' : ''}`}
              >
                1 uppercase and 1 lowercase
              </p>
            </div>
          </div>
          {error && <p className="c-red mt-1">{error}</p>}
          {success && <p className="c-green mt-1">{success}</p>}
          <button className="reset-password-submit-button bold" type="submit">
            Reset Password
          </button>
        </form>
      ) : (
        <ResetErrorPage />
      )}
    </div>
  );
}

function ResetErrorPage() {
  return (
    <div className="reset-password-form-container flex-column align-center shadow">
      <img
        className="reset-password-njotify-logo my-1"
        src="/assets/njotify-logo-text.png"
        alt="Logo"
      />
      <p className="reset-password-title">Token Expired or Error Happened</p>
      <Link to="/login">Back to Login</Link>
    </div>
  );
}

export default ResetPasswordPage;
