import '../../styles/components/leftBar.css';
import '../../styles/main/addPlaylistPage.css';

import axios from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import { GoHome } from 'react-icons/go';
import { IoChevronBack } from 'react-icons/io5';
import { LuLibrary } from 'react-icons/lu';
import { RiSearchLine } from 'react-icons/ri';
import { SlMusicToneAlt } from 'react-icons/sl';
import { useNavigate } from 'react-router-dom';

import { MessageContext, PlayerContext } from '../../App';
import playlistPlaceholder from '../../assets/playlist-placeholder.jpg';
import { apiURL, truncateText } from '../../utils';

function LeftBar() {
  const [addPlaylistPopupOpen, setAddPlaylistPopupOpen] = useState(false);
  const [isArtist, setIsArtist] = useState(false);

  const { playlists, fetchPlaylists } = useContext(PlayerContext);
  const navigate = useNavigate();

  useEffect(() => {
    // define is artist
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        setIsArtist(res.data.data?.isArtist ?? false);
      })
      .catch((err: unknown) => {
        console.error(err);
      });

    // get playlists
    fetchPlaylists();
  }, [fetchPlaylists]);

  const isHighlighted = (path: string) => {
    return path === window.location.pathname;
  };

  return (
    <div className="left-bar-container">
      <div className="left-bar-navigation-container flex-column">
        <div
          className="left-bar-navigation-item align-center flex gap-1"
          onClick={() => {
            navigate('/');
          }}
        >
          <GoHome fontSize="1.6rem" />
          <p className={isHighlighted('/') ? 'left-bar-highlight' : ''}>Home</p>
        </div>
        <div
          className="left-bar-navigation-item align-center flex gap-1"
          onClick={() => {
            navigate('/search');
          }}
        >
          <RiSearchLine fontSize="1.6rem" />
          <p className={isHighlighted('/search') ? 'left-bar-highlight' : ''}>
            Search
          </p>
        </div>
        {isArtist && (
          <div
            className="left-bar-navigation-item align-center flex gap-1"
            onClick={() => {
              navigate('/your-posts');
            }}
          >
            <SlMusicToneAlt fontSize="1.6rem" />
            <p
              className={
                isHighlighted('/your-posts') ? 'left-bar-highlight' : ''
              }
            >
              Your Posts
            </p>
          </div>
        )}
      </div>
      <div className="left-bar-playlist-container mt-1">
        <div className="align-center flex justify-between">
          <div className="align-center gap-half flex">
            <LuLibrary fontSize="1.6rem" />
            <p>Your Library</p>
          </div>
          <button
            type="button"
            title="Add Playlist"
            className="left-bar-plus-button"
          >
            <FaPlus
              color="white"
              onClick={() => {
                setAddPlaylistPopupOpen(true);
              }}
            />
          </button>
        </div>
        <div className="py-half">
          {playlists.length > 0
            ? playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="left-bar-playlist-item py-half align-center flex gap-1"
                  onClick={() => {
                    navigate(`/playlist/${playlist.id.toString()}`);
                  }}
                >
                  <img
                    className="left-bar-playlist-image"
                    src={playlistPlaceholder}
                    alt="playlist"
                    width={50}
                  />
                  <div className="flex-column">
                    <p>{truncateText(playlist.name, 15)}</p>
                    <p className="left-bar-playlist-creator">
                      {truncateText(playlist.owner.username, 15)}
                    </p>
                  </div>
                </div>
              ))
            : 'No Playlist Yet'}
        </div>
      </div>
      {addPlaylistPopupOpen && (
        <AddPlaylistPage
          close={() => {
            setAddPlaylistPopupOpen(false);
          }}
          refetch={fetchPlaylists}
        />
      )}
    </div>
  );
}

function AddPlaylistPage({
  close,
  refetch,
}: {
  close: () => void;
  refetch: () => void;
}) {
  const { displayError, displaySuccess } = useContext(MessageContext);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title || !description) {
      displayError('Please fill the title and description');
      return;
    }

    axios
      .post<WebResponse<null>>(
        `${apiURL}/create-playlist`,
        {
          title: title,
          description: description,
        },
        {
          withCredentials: true,
        },
      )
      .then(() => {
        displaySuccess('Create Playlist Success');
        close();
        refetch();
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  return (
    <div className="add-playlist-page-container">
      <div className="add-playlist-menu-container">
        <IoChevronBack
          fontSize="2rem"
          cursor="pointer"
          onClick={() => {
            close();
          }}
        />
        <h1 className="my-1">Add a New Playlist</h1>
        <form className="flex-column" onSubmit={handleSubmit} noValidate>
          <div className="flex-column mt-1">
            <label htmlFor="title">Title</label>
            <input
              className="add-playlist-textbox"
              id="title"
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
              }}
            />
          </div>
          <div className="flex-column mt-1">
            <label htmlFor="description">About You</label>
            <textarea
              id="description"
              className="add-playlist-textbox"
              maxLength={1000}
              placeholder="Description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
              }}
            ></textarea>
          </div>
          <div className="align-center flex gap-1 self-end">
            <button
              className="add-playlist-cancel-button bold"
              type="button"
              onClick={() => {
                close();
              }}
            >
              Cancel
            </button>
            <button className="add-playlist-submit-button" type="submit">
              Add New Playlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LeftBar;
