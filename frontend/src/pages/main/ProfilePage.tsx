import axios, { isAxiosError } from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { MessageContext } from '../../App';
import { apiURL } from '../../utils';
import NormalProfilePage from './NormalProfilePage';
import VerifiedArtistPage from './VerifiedArtistPage';

function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  const { username } = useParams();
  const { displayError } = useContext(MessageContext);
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
          const authUserId = res.data.data.id;
          // fetch profile
          axios
            .get<WebResponse<User>>(
              `${apiURL}/get-profile-by-username/${username ?? ''}`,
              {
                withCredentials: true,
              },
            )
            .then((res) => {
              const viewedUser = res.data.data;
              setUser(viewedUser);
              setIsOwner(authUserId === viewedUser?.id);
              // check if user already follows
              axios
                .get<WebResponse<User[]>>(
                  `${apiURL}/get-followings/${authUserId.toString()}`,
                  {
                    withCredentials: true,
                  },
                )
                .then((res) => {
                  setIsFollowing(
                    res.data.data?.some(
                      (following) => following.id === viewedUser?.id,
                    ) ?? false,
                  );
                })
                .catch((err: unknown) => {
                  console.error(err);
                });
            })
            .catch((err: unknown) => {
              if (isAxiosError<WebResponse<null>>(err)) {
                displayError(err.response?.data.status ?? 'Unexpected Error');
              }
            });
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, username]);

  const refetchUser = () => {
    axios
      .get<WebResponse<User>>(
        `${apiURL}/get-profile-by-username/${username ?? ''}`,
        {
          withCredentials: true,
        },
      )
      .then((res) => {
        const viewedUser = res.data.data;
        setUser(viewedUser);
      })
      .catch((err: unknown) => {
        if (isAxiosError<WebResponse<null>>(err)) {
          displayError(err.response?.data.status ?? 'Unexpected Error');
        }
      });
  };

  if (!user) {
    return <></>;
  }

  return (
    <>
      {!user.isArtist || isOwner ? (
        <NormalProfilePage
          user={user}
          isOwner={isOwner}
          refetchUser={refetchUser}
        />
      ) : (
        <VerifiedArtistPage
          user={user}
          isFollowing={isFollowing}
          setIsFollowing={setIsFollowing}
        />
      )}
    </>
  );
}

export default ProfilePage;
