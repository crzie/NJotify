import '../../styles/account/editProfilePage.css';

import axios from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { IoChevronBack } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';

import { MessageContext } from '../../App';
import { apiURL } from '../../utils';

function EditProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const { displaySuccess } = useContext(MessageContext);

  const navigate = useNavigate();

  useEffect(() => {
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
          setUser(currUser);
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate]);

  const handleGenderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (user) setUser({ ...user, gender: e.target.value });
  };

  const handleDOBChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (user) setUser({ ...user, dob: new Date(e.target.value) });
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (user) setUser({ ...user, country: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    axios
      .post(
        `${apiURL}/edit-profile`,
        {
          gender: user?.gender,
          dob: user?.dob,
          country: user?.country,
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
      <div className="edit-profile-page-container">
        <IoChevronBack
          className="edit-profile-back-button"
          onClick={() => {
            navigate(-1);
          }}
        />
        <h1 className="my-1">Edit Profile</h1>
        <form className="flex-column" onSubmit={handleSubmit} noValidate>
          <div className="flex-column">
            <label htmlFor="id">User ID</label>
            <p id="id">{user?.id}</p>
          </div>
          <div className="flex-column mt-1">
            <label htmlFor="email">Email</label>
            <input
              className="edit-profile-textbox"
              id="email"
              type="email"
              disabled
              value={user?.email}
              placeholder="Email"
            />
          </div>
          <div className="flex-column mt-1">
            <label htmlFor="gender">Gender</label>
            <select
              id="gender"
              className="edit-profile-select"
              value={user?.gender ?? ''}
              onChange={handleGenderChange}
            >
              <option value="">None</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
          <div className="mt-1 flex gap-1">
            <div className="flex-column">
              <label htmlFor="dob">Date of Birth</label>
              <input
                className="edit-profile-textbox"
                type="date"
                placeholder="date"
                value={user ? user.dob?.toISOString().split('T')[0] : ''}
                onChange={handleDOBChange}
              />
            </div>
            <div className="flex-column grow">
              <label htmlFor="dob">Country</label>
              <input
                className="edit-profile-textbox"
                type="text"
                placeholder="Country"
                value={user?.country ?? ''}
                onChange={handleCountryChange}
              />
            </div>
          </div>
          <div className="align-center mt-1 flex gap-1 self-end">
            <button
              className="edit-profile-cancel-button bold"
              type="button"
              onClick={() => {
                navigate(-1);
              }}
            >
              Cancel
            </button>
            <button className="edit-profile-submit-button bold" type="submit">
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfilePage;
