import '../styles/components/accountNavigationBar.css';

import axios from 'axios';
import React from 'react';
import { CgProfile } from 'react-icons/cg';
import { useNavigate } from 'react-router-dom';

import { apiURL } from '../utils';

function AccountNavigationBar() {
  const navigate = useNavigate();

  const logout = () => {
    axios
      .get(`${apiURL}/logout`, {
        withCredentials: true,
      })
      .then(() => {
        navigate(0);
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  return (
    <div className="flex justify-center">
      <div className="account-navbar-container flex justify-between">
        <img
          className="account-navbar-njotify-logo"
          src="/assets/njotify-logo-text.png"
          alt="Logo"
          onClick={() => {
            navigate('/');
          }}
        />
        <div className="align-center flex gap-1">
          <CgProfile className="account-navbar-profile-logo" />
          <p>Profile</p>
          <div className="bg-white">|</div>
          <p
            style={{
              cursor: 'pointer',
            }}
            onClick={() => {
              logout();
            }}
          >
            Logout
          </p>
        </div>
      </div>
    </div>
  );
}

export default AccountNavigationBar;
