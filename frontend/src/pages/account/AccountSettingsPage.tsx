import '../../styles/account/accountSettingsPage.css';

import axios from 'axios';
import React, { useEffect } from 'react';
import { IoChevronForward } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';

import { apiURL } from '../../utils';

function AccountSettingsPage() {
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!res.data.data) {
          navigate('/login');
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate]);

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
    <div className="m-1 flex justify-center p-1">
      <div className="account-settings-page-container">
        <div className="account-settings-container">
          Account
          <div className="account-settings-item align-center flex justify-between">
            <p>Order History</p>
            <IoChevronForward />
          </div>
          <div
            className="account-settings-item align-center flex justify-between"
            onClick={() => {
              navigate('./edit-profile');
            }}
          >
            <p>Edit Profile</p>
            <IoChevronForward />
          </div>
          <div
            className="account-settings-item align-center flex justify-between"
            onClick={() => {
              navigate('./get-verified');
            }}
          >
            <p>Get Verified</p>
            <IoChevronForward />
          </div>
        </div>
        <div className="account-settings-container">
          Security and Privacy
          <div className="account-settings-item align-center flex justify-between">
            <p>Change Password</p>
            <IoChevronForward />
          </div>
          <div
            className="account-settings-item align-center flex justify-between"
            onClick={() => {
              navigate('./notification-settings');
            }}
          >
            <p>Notification Settings</p>
            <IoChevronForward />
          </div>
          <div
            className="account-settings-item align-center flex justify-between"
            onClick={logout}
          >
            <p>Sign Out</p>
            <IoChevronForward />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccountSettingsPage;
