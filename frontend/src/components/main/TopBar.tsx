import '../../styles/components/topBar.css';

import axios from 'axios';
import React, { useEffect, useRef, useState } from 'react';
import { CgProfile } from 'react-icons/cg';
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io';
import { Link, useNavigate } from 'react-router-dom';

import { apiURL } from '../../utils';

function TopBar() {
  const [dropdown, setDropdown] = useState(false);
  const [profileImagePath, setProfileImagePath] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        setProfileImagePath(
          res.data.data?.imagePath
            ? `${apiURL}/${res.data.data.imagePath}`
            : null,
        );
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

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
    <div className={'top-bar-container' + ' flex justify-between p-1 grow'}>
      <div className="flex gap-1">
        <IoIosArrowBack
          className="top-bar-icon"
          onClick={() => {
            navigate(-1);
          }}
        />
        <IoIosArrowForward
          className="top-bar-icon"
          onClick={() => {
            navigate(1);
          }}
        />
      </div>
      <div className="top-bar-dropdown-container">
        {profileImagePath ? (
          <img
            src={profileImagePath}
            alt="profile"
            className="top-bar-icon"
            onClick={() => {
              setDropdown(true);
            }}
          />
        ) : (
          <CgProfile
            className="top-bar-icon"
            onClick={() => {
              setDropdown(true);
            }}
          />
        )}
        {dropdown && (
          <div className="top-bar-dropdown flex-column" ref={dropdownRef}>
            <Link
              to="/account"
              className="top-bar-dropdown-item"
              target="_blank"
            >
              Manage Account
            </Link>
            <div
              className="top-bar-dropdown-item"
              onClick={() => {
                logout();
              }}
            >
              Logout
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TopBar;
