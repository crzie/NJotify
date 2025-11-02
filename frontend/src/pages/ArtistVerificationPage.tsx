/* eslint-disable tailwindcss/no-custom-classname */
import '../styles/artistVerificationPage.css';

import axios, { isAxiosError } from 'axios';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { CgProfile } from 'react-icons/cg';
import { Link, useNavigate } from 'react-router-dom';

import { MessageContext } from '../App';
import AccountNavigationBar from '../components/AccountNavigationBar';
import Footer from '../components/main/Footer';
import { apiURL, cleanPath } from '../utils';

function ArtistVerificationPage() {
  const [requests, setRequests] = useState<User[]>([]);
  const { displayError, displaySuccess } = useContext(MessageContext);

  const navigate = useNavigate();
  const fetchRequests = useCallback(() => {
    axios
      .get<WebResponse<User[]>>(`${apiURL}/get-verification-requests`, {
        withCredentials: true,
      })
      .then((res) => {
        setRequests(res.data.data ?? []);
      })
      .catch((err: unknown) => {
        if (isAxiosError<WebResponse<null>>(err)) {
          displayError('Unauthorized');
        }
      });
  }, [displayError]);

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (
          !res.data.data ||
          res.data.data.email !== import.meta.env.VITE_ADMIN_EMAIL
        ) {
          navigate('/login');
        } else {
          // If user is login and is admin
          fetchRequests();
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate, displayError, fetchRequests]);

  const acceptRequest = (id: number) => {
    axios
      .post<WebResponse<null>>(
        `${apiURL}/accept-verification`,
        {
          userId: id,
        },
        {
          withCredentials: true,
        },
      )
      .then(() => {
        fetchRequests();
        displaySuccess('Accept Success');
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  const rejectRequest = (id: number) => {
    axios
      .post<WebResponse<null>>(
        `${apiURL}/reject-verification`,
        {
          userId: id,
        },
        {
          withCredentials: true,
        },
      )
      .then(() => {
        fetchRequests();
        displaySuccess('Reject Success');
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  return (
    <div className="flex-column align-center">
      <AccountNavigationBar />
      <div className="artist-verification-page-container">
        <h1 className="mt-1">Admin Page</h1>
        <h3 className="mt-half">Verify Artist</h3>
        <div className="flex-column mt-1 gap-1">
          {requests.length > 0
            ? requests.map((request, i) => (
                <>
                  <div
                    key={request.id}
                    className="artist-verification-item align-center flex justify-between"
                  >
                    <div className="align-center flex gap-1">
                      {request.bannerPath ? (
                        <Link
                          to={`/profile/${request.username}`}
                          target="_blank"
                        >
                          <img
                            src={`${apiURL}/${cleanPath(request.bannerPath)}`}
                            alt="banner"
                            className="artist-verification-banner-image"
                          />
                        </Link>
                      ) : (
                        <Link
                          to={`/profile/${request.username}`}
                          target="_blank"
                        >
                          <CgProfile className="artist-verification-banner-image" />
                        </Link>
                      )}
                      <div className="flex-column">
                        <div className="bold">{request.username}</div>
                        <div className="artist-verification-about">
                          {request.aboutMe}
                        </div>
                      </div>
                    </div>
                    <div className="align-center flex gap-1">
                      <button
                        type="button"
                        className="artist-verification-accept-button"
                        onClick={() => {
                          acceptRequest(request.id);
                        }}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        className="artist-verification-reject-button"
                        onClick={() => {
                          rejectRequest(request.id);
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                  {i != requests.length - 1 && <hr />}
                </>
              ))
            : 'No requests'}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default ArtistVerificationPage;
