import '../../styles/main/playlistPage.css';

import axios, { isAxiosError } from 'axios';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { CgProfile } from 'react-icons/cg';
import { FaPlay } from 'react-icons/fa';
import { RiDeleteBinLine } from 'react-icons/ri';
import { useNavigate, useParams } from 'react-router-dom';

import { MessageContext, PlayerContext } from '../../App';
import playlistPlaceholder from '../../assets/playlist-placeholder.jpg';
import ConfirmationPrompt from '../../components/popup/ConfirmationPrompt';
import { apiURL, cleanPath } from '../../utils';

function PlaylistPage() {
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [deletingTrackId, setDeletingTrackId] = useState(0);
  const [deletePlaylistPrompt, setDeletePlaylistPrompt] = useState(false);
  const [deleteTrackPrompt, setDeleteTrackPrompt] = useState(false);

  const { playlistId } = useParams();
  const { displayError, displaySuccess } = useContext(MessageContext);
  const { fetchPlaylists, setQueue } = useContext(PlayerContext);
  const navigate = useNavigate();

  const fetchData = useCallback(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!res.data.data) {
          navigate('/login');
        } else {
          const userId = res.data.data.id;
          axios
            .get<WebResponse<Playlist>>(
              `${apiURL}/get-playlist/${playlistId ?? '0'}`,
              {
                withCredentials: true,
              },
            )
            .then((res) => {
              if (res.data.data) {
                const newPlaylist = res.data.data;

                for (const detail of newPlaylist.details) {
                  detail.dateAdded = new Date(detail.dateAdded);
                }

                setPlaylist(newPlaylist);
                setIsOwner(res.data.data.owner.id === userId);

                setLoading(false);
              }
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
  }, [displayError, navigate, playlistId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const deletePlaylist = () => {
    axios
      .post(
        `${apiURL}/delete-playlist`,
        {
          playlistId: playlist?.id,
        },
        {
          withCredentials: true,
        },
      )
      .then(() => {
        displaySuccess('Delete Playlist Success');
        navigate('/');
        fetchPlaylists();
      })
      .catch((err: unknown) => {
        if (isAxiosError<WebResponse<null>>(err)) {
          displayError(err.response?.data.status ?? 'Unexpected Error');
        }
      });
  };

  const deleteTrackFromPlaylist = () => {
    axios
      .post(
        `${apiURL}/delete-track-from-playlist`,
        {
          playlistId: playlist?.id,
          trackId: deletingTrackId,
        },
        {
          withCredentials: true,
        },
      )
      .then(() => {
        displaySuccess('Delete Track Success');
        fetchData();
      })
      .catch((err: unknown) => {
        if (isAxiosError<WebResponse<null>>(err)) {
          displayError(err.response?.data.status ?? 'Unexpected Error');
        }
      });
  };

  const getTotalDurationDisplay = () => {
    if (!playlist) return '';
    const totalDuration = playlist.details.reduce(
      (acc, detail) => acc + detail.track.duration,
      0,
    );

    if (totalDuration >= 3600) {
      return `${Math.floor(totalDuration / 3600).toString()} hr ${Math.floor((totalDuration % 3600) / 60).toString()} min`;
    }
    return `${Math.floor(totalDuration / 60).toString()} min ${Math.floor(totalDuration % 60).toString()} sec`;
  };

  const getTrackDurationDisplay = (duration: number) => {
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;

    return `${hours > 0 ? `${hours.toString()}:` : ''}${minutes.toString().padStart(hours > 0 ? 2 : 1, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const getDateDisplay = (date: Date) => {
    return `${date
      .toLocaleString('default', {
        month: 'long',
      })
      .substring(
        0,
        3,
      )} ${date.getDate().toString()}, ${date.getFullYear().toString()}`;
  };

  if (loading) {
    return <></>;
  }

  return (
    <div className="playlist-page-container">
      <div className="playlist-details-container">
        {playlist ? (
          <img
            className="playlist-image"
            src={playlistPlaceholder}
            alt="album"
          />
        ) : (
          <div className="playlist-image"></div>
        )}
        <div className="playlist-data-container flex-column">
          <p className="playlist-data-text">Playlist</p>
          <h1>{playlist?.name}</h1>
          <p className="playlist-data-text my-half">{playlist?.description}</p>
          <div className="align-center flex">
            {playlist?.owner.imagePath ? (
              <img
                src={`${apiURL}/${cleanPath(playlist.owner.imagePath)}`}
                alt="owner profile"
                className="playlist-owner-image"
              />
            ) : (
              <CgProfile className="playlist-owner-image" />
            )}
            <p>
              {playlist?.owner.username} •{' '}
              <span className="playlist-data-text">
                {playlist?.details.length} songs • {getTotalDurationDisplay()}
              </span>
            </p>
          </div>
        </div>
      </div>
      <div className="align-center flex gap-1 p-1">
        <button
          type="button"
          className="align-center bg-green flex cursor-pointer justify-center rounded p-1"
          title="Play"
          onClick={() => {
            setQueue(playlist?.details.map((d) => d.track) ?? []);
          }}
        >
          <FaPlay />
        </button>
        {isOwner && (
          <button type="button" title="Delete" className="cursor-pointer">
            <RiDeleteBinLine
              fontSize="1.8rem"
              color="gray"
              style={{ marginLeft: '0.6rem' }}
              onClick={() => {
                setDeletePlaylistPrompt(true);
              }}
            />
          </button>
        )}
      </div>
      <table className="playlist-track-table">
        <thead className="playlist-thead">
          <tr
            className="playlist-table-row playlist-table-row-header"
            style={{
              gridTemplateColumns: isOwner
                ? '40px 2fr 1fr 100px 80px 40px'
                : '40px 2fr 1fr 100px 80px',
            }}
          >
            <th className="playlist-table-header">#</th>
            <th className="playlist-table-header">Title</th>
            <th className="playlist-table-header">Album</th>
            <th className="playlist-table-header">Date Added</th>
            <th className="playlist-table-header">Duration</th>
            {isOwner && <th className="playlist-table-header">Delete</th>}
          </tr>
        </thead>
        <tbody className="playlist-tbody">
          {playlist?.details.map((detail, index) => (
            <tr
              key={detail.track.id}
              className="playlist-table-row playlist-table-row-detail"
              style={{
                gridTemplateColumns: isOwner
                  ? '40px minmax(0, 2fr) minmax(0, 1fr) 100px 80px 40px'
                  : '40px 2fr 1fr 100px 80px',
              }}
              onClick={() => {
                navigate(`/track/${detail.track.id.toString()}`);
              }}
            >
              <td className="playlist-track-detail">{index + 1}</td>
              <td className="playlist-track-title align-center flex gap-1">
                <img
                  className="playlist-track-album-image"
                  src={`${apiURL}/${cleanPath(detail.track.album.imagePath)}`}
                  alt="album"
                />
                <div className="flex-column full-width">
                  <p
                    className="playlist-clipped-text"
                    style={{ color: 'white' }}
                  >
                    {detail.track.name}
                  </p>
                  <p className="playlist-clipped-text">
                    {detail.track.album.owner.username}
                  </p>
                </div>
              </td>
              <td className="playlist-track-detail">
                <p className="playlist-clipped-text">
                  {detail.track.album.name}
                </p>
              </td>
              <td className="playlist-track-detail">
                {getDateDisplay(detail.dateAdded)}
              </td>
              <td className="playlist-track-detail">
                {getTrackDurationDisplay(detail.track.duration)}
              </td>
              {isOwner && (
                <td
                  className="playlist-track-detail playlist-delete-track-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTrackPrompt(true);
                    setDeletingTrackId(detail.track.id);
                  }}
                >
                  <RiDeleteBinLine />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {deletePlaylistPrompt && (
        <ConfirmationPrompt
          message="Are you sure want to delete playlist?"
          onCancel={() => {
            setDeletePlaylistPrompt(false);
          }}
          onConfirm={() => {
            deletePlaylist();
          }}
        />
      )}
      {deleteTrackPrompt && (
        <ConfirmationPrompt
          message="Are you sure want to remove track from playlist?"
          onCancel={() => {
            setDeleteTrackPrompt(false);
            setDeletingTrackId(0);
          }}
          onConfirm={() => {
            deleteTrackFromPlaylist();
            setDeleteTrackPrompt(false);
            setDeletingTrackId(0);
          }}
        />
      )}
    </div>
  );
}

export default PlaylistPage;
