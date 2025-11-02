import '../../styles/main/normalProfilePage.css';

import axios from 'axios';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { BsPerson } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';

import { MessageContext } from '../../App';
import playlistPlaceholder from '../../assets/playlist-placeholder.jpg';
import { apiURL, getFileLinkInStorage } from '../../utils';

interface Props {
  user: User;
  isOwner: boolean;
  refetchUser: () => void;
}

interface ProfileDetails {
  playlists: Playlist[];
  followers: User[];
  followings: User[];
  mutuals: User[];
}

function NormalProfilePage({ user, isOwner, refetchUser }: Props) {
  const [details, setDetails] = useState<ProfileDetails | null>(null);
  const [showEditPrompt, setShowEditPrompt] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const { displayError, displaySuccess } = useContext(MessageContext);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<ProfileDetails>>(
        `${apiURL}/get-profile-details/${user.username}`,
        {
          withCredentials: true,
        },
      )
      .then((res) => {
        setDetails(res.data.data);
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [user.username]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (files && files.length > 0) {
      const file = files[0];

      const formData = new FormData();
      formData.append('image', file);

      axios
        .post(`${apiURL}/change-user-profile-image`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          withCredentials: true,
        })
        .then(() => {
          displaySuccess('Change Profile Image Success');
          refetchUser();
        })
        .catch((err: unknown) => {
          displayError('Change Profile Image Failed');
          console.error(err);
        });
    }
  };

  return (
    <div
      style={{
        background:
          'linear-gradient(0deg, rgba(20,20,20,1) 60%, rgba(50,50,50,1) 100%)',
      }}
    >
      <div className="normal-profile-info-container">
        <div
          className="relative"
          onMouseEnter={() => {
            if (isOwner) {
              setShowEditPrompt(true);
            }
          }}
          onMouseLeave={() => {
            setShowEditPrompt(false);
          }}
          onClick={() => {
            if (isOwner) {
              imageInputRef.current?.click();
            }
          }}
        >
          {user.imagePath ? (
            <img
              className="normal-profile-user-image"
              src={getFileLinkInStorage(user.imagePath)}
              alt="profile"
            />
          ) : (
            <div className="normal-profile-user-image">
              <BsPerson fontSize="3rem" color="#999" />
            </div>
          )}
          <div
            className={`normal-profile-edit-prompt ${showEditPrompt ? 'flex' : 'hidden'}`}
          >
            <p>Edit Profile</p>
          </div>
          <input
            type="file"
            id="profile-image"
            accept="image/*"
            hidden
            ref={imageInputRef}
            onChange={handleImageChange}
          />
        </div>
        <div className="flex-column mb-1">
          <p style={{ fontSize: '0.8rem' }}>Profile</p>
          <h1 style={{ fontSize: '3rem' }}>{user.username}</h1>
          <p style={{ fontSize: '0.8rem' }}>
            {details?.playlists.length ?? 0} Public Playlists •{' '}
            {details?.followers.length ?? 0} Followers •{' '}
            {details?.followings.length ?? 0} Following
          </p>
        </div>
      </div>
      <div className="p-1">
        <div className="py-1">
          <div className="flex justify-between">
            <p className="bold" style={{ fontSize: '1.1rem' }}>
              Public Playlist
            </p>
            {details && details.playlists.length > 0 && (
              <p
                style={{ color: '#aaa', fontWeight: 500, cursor: 'pointer' }}
                onClick={() => {
                  navigate(
                    `/show-more?type=playlist&userId=${user.id.toString()}`,
                  );
                }}
              >
                Show More
              </p>
            )}
          </div>
          <div className="normal-profile-card-container">
            {details && details.playlists.length > 0
              ? details.playlists.map((playlist) => (
                  <div
                    key={playlist.id}
                    className="normal-profile-card flex-column cursor-pointer"
                    onClick={() => {
                      navigate(`/playlist/${playlist.id.toString()}`);
                    }}
                  >
                    <img
                      src={playlistPlaceholder}
                      alt="album"
                      className="normal-profile-playlist-image"
                    />
                    <p style={{ fontWeight: 'normal', marginTop: '0.5rem' }}>
                      {playlist.name}
                    </p>
                    <p style={{ color: 'gray', marginTop: '0.1rem' }}>
                      Made by {user.username}
                    </p>
                  </div>
                ))
              : 'No playlists'}
          </div>
        </div>
        <div className="py-1">
          <div className="flex justify-between">
            <p className="bold" style={{ fontSize: '1.1rem' }}>
              Following
            </p>
            {details && details.followings.length > 0 && (
              <p
                style={{ color: '#aaa', fontWeight: 500, cursor: 'pointer' }}
                onClick={() => {
                  navigate(
                    `/show-more?type=following&userId=${user.id.toString()}`,
                  );
                }}
              >
                Show More
              </p>
            )}
          </div>
          <div className="normal-profile-card-container">
            {details && details.followings.length > 0
              ? details.followings.map((following) => (
                  <div
                    className="normal-profile-card flex-column cursor-pointer"
                    key={following.id}
                    onClick={() => {
                      navigate(`/profile/${following.username}`);
                    }}
                  >
                    {following.imagePath ? (
                      <img
                        className="normal-profile-follow-image"
                        src={getFileLinkInStorage(following.imagePath)}
                        alt="profile"
                      />
                    ) : (
                      <div className="normal-profile-follow-image">
                        <BsPerson fontSize="3rem" color="#999" />
                      </div>
                    )}
                    <p style={{ fontWeight: 'normal', marginTop: '0.5rem' }}>
                      {following.username}
                    </p>
                    <p style={{ color: 'gray', marginTop: '0.1rem' }}>
                      Profile
                    </p>
                  </div>
                ))
              : 'No following'}
          </div>
        </div>
        <div className="py-1">
          <div className="flex justify-between">
            <p className="bold" style={{ fontSize: '1.1rem' }}>
              Followers
            </p>
            {details && details.followers.length > 0 && (
              <p
                style={{ color: '#aaa', fontWeight: 500, cursor: 'pointer' }}
                onClick={() => {
                  navigate(
                    `/show-more?type=followers&userId=${user.id.toString()}`,
                  );
                }}
              >
                Show More
              </p>
            )}
          </div>
          <div className="normal-profile-card-container">
            {details && details.followers.length > 0
              ? details.followers.map((follower) => (
                  <div
                    className="normal-profile-card flex-column cursor-pointer"
                    key={follower.id}
                    onClick={() => {
                      navigate(`/profile/${follower.username}`);
                    }}
                  >
                    {follower.imagePath ? (
                      <img
                        className="normal-profile-follow-image"
                        src={getFileLinkInStorage(follower.imagePath)}
                        alt="profile"
                      />
                    ) : (
                      <div className="normal-profile-follow-image">
                        <BsPerson fontSize="3rem" color="#999" />
                      </div>
                    )}
                    <p style={{ fontWeight: 'normal', marginTop: '0.5rem' }}>
                      {follower.username}
                    </p>
                    <p style={{ color: 'gray', marginTop: '0.1rem' }}>
                      Profile
                    </p>
                  </div>
                ))
              : 'No followers'}
          </div>
        </div>
        {!isOwner && (
          <div className="py-1">
            <p className="bold" style={{ fontSize: '1.1rem' }}>
              Mutual Following
            </p>
            <div className="normal-profile-card-container">
              {details && details.mutuals.length > 0
                ? details.mutuals.map((mutual) => (
                    <div
                      className="normal-profile-card flex-column cursor-pointer"
                      key={mutual.id}
                      onClick={() => {
                        navigate(`/profile/${mutual.username}`);
                      }}
                    >
                      {mutual.imagePath ? (
                        <img
                          className="normal-profile-follow-image"
                          src={getFileLinkInStorage(mutual.imagePath)}
                          alt="profile"
                        />
                      ) : (
                        <div className="normal-profile-follow-image">
                          <BsPerson fontSize="3rem" color="#999" />
                        </div>
                      )}
                      <p style={{ fontWeight: 'normal', marginTop: '0.5rem' }}>
                        {mutual.username}
                      </p>
                      <p style={{ color: 'gray', marginTop: '0.1rem' }}>
                        Profile
                      </p>
                    </div>
                  ))
                : 'No mutual following'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default NormalProfilePage;
