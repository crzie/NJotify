import '../../styles/account/notificationSettingsPage.css';

import axios from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { CiMail } from 'react-icons/ci';
import { FaCheck } from 'react-icons/fa';
import { IoChevronBack, IoPhonePortraitOutline } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';

import { MessageContext } from '../../App';
import { apiURL } from '../../utils';

function NotificationSettingsPage() {
  // const [user, setUser] = useState<User | null>(null);
  const [enableArtistEmail, setEnableArtistEmail] = useState(false);
  const [enableArtistPush, setEnableArtistPush] = useState(false);
  const [enableFollowEmail, setEnableFollowEmail] = useState(false);
  const [enableFollowPush, setEnableFollowPush] = useState(false);

  const { displaySuccess } = useContext(MessageContext);
  const navigate = useNavigate();

  useEffect(() => {
    const initializeCheckbox = (user: User) => {
      if (user.artistNotification == 'email') {
        setEnableArtistEmail(true);
      } else if (user.artistNotification == 'push') {
        setEnableArtistPush(true);
      } else if (user.artistNotification == 'both') {
        setEnableArtistEmail(true);
        setEnableArtistPush(true);
      }

      if (user.followerNotification == 'email') {
        setEnableFollowEmail(true);
      } else if (user.followerNotification == 'push') {
        setEnableFollowPush(true);
      } else if (user.followerNotification == 'both') {
        setEnableFollowEmail(true);
        setEnableFollowPush(true);
      }
    };

    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!res.data.data) {
          navigate('/login');
        } else {
          const currUser = res.data.data;
          if (currUser.dob) {
            currUser.dob = new Date(currUser.dob);
          }
          // setUser(currUser);
          initializeCheckbox(currUser);
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate]);

  const handleSave = () => {
    let artistNotification = '',
      followerNotification = '';

    if (enableArtistEmail && enableArtistPush) {
      artistNotification = 'both';
    } else if (enableArtistEmail) {
      artistNotification = 'email';
    } else if (enableArtistPush) {
      artistNotification = 'push';
    }

    if (enableFollowEmail && enableFollowPush) {
      followerNotification = 'both';
    } else if (enableFollowEmail) {
      followerNotification = 'email';
    } else if (enableFollowPush) {
      followerNotification = 'push';
    }

    axios
      .post(
        `${apiURL}/edit-notification-settings`,
        {
          artistNotification: artistNotification,
          followerNotification: followerNotification,
        },
        {
          withCredentials: true,
        },
      )
      .then(() => {
        displaySuccess('Success');
        navigate('/account');
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  return (
    <div className="m-1 flex grow justify-center p-1">
      <div className="notification-settings-page-container">
        <IoChevronBack
          className="get-verified-back-button"
          onClick={() => {
            navigate(-1);
          }}
        />
        <h1 className="my-1">Notification Settings</h1>
        {}
        <p className="notification-settings-message">
          Pick the notification you want to get via push or email. These
          preferences only apply to push and email.
        </p>
        <div className="flex-column mt-1 gap-1">
          <div className="flex gap-1 self-end">
            <div className="flex-column align-center">
              {}
              <CiMail className="notification-settings-mail-icon" />
              <p>Email</p>
            </div>
            <div className="flex-column align-center">
              <IoPhonePortraitOutline />
              <p>Push</p>
            </div>
          </div>
          <div className="align-center flex justify-between">
            <div className="flex-column">
              <p className="bold">Followers notification</p>
              <p>Get notification when you others follow you</p>
            </div>
            <div className="flex gap-1">
              <div
                className="notification-settings-checkbox"
                onClick={() => {
                  setEnableFollowEmail(!enableFollowEmail);
                }}
              >
                {enableFollowEmail && (
                  <FaCheck className="notification-settings-checker" />
                )}
              </div>
              <div
                className="notification-settings-checkbox"
                onClick={() => {
                  setEnableFollowPush(!enableFollowPush);
                }}
              >
                {enableFollowPush && (
                  <FaCheck className="notification-settings-checker" />
                )}
              </div>
            </div>
          </div>
          <div className="align-center flex justify-between">
            <div className="flex-column">
              <p className="bold">Artist notification</p>
              <p>Get notification when artists you follow post a new album</p>
            </div>
            <div className="flex gap-1">
              <div
                className="notification-settings-checkbox"
                onClick={() => {
                  setEnableArtistEmail(!enableArtistEmail);
                }}
              >
                {enableArtistEmail && (
                  <FaCheck className="notification-settings-checker" />
                )}
              </div>
              <div
                className="notification-settings-checkbox"
                onClick={() => {
                  setEnableArtistPush(!enableArtistPush);
                }}
              >
                {enableArtistPush && (
                  <FaCheck className="notification-settings-checker" />
                )}
              </div>
            </div>
          </div>
          <div className="align-center mt-1 flex gap-1 self-end">
            <button
              className={'notification-settings-cancel-button' + ' bold'}
              type="button"
              onClick={() => {
                navigate(-1);
              }}
            >
              Cancel
            </button>
            <button
              className={'notification-settings-submit-button' + ' bold'}
              type="button"
              onClick={handleSave}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotificationSettingsPage;
