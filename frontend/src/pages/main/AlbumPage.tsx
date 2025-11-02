import '../../styles/main/albumPage.css';

import axios, { isAxiosError } from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { CgProfile } from 'react-icons/cg';
import { FaPlay } from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';

import { MessageContext, PlayerContext } from '../../App';
import { apiURL, cleanPath, truncateText } from '../../utils';

function AlbumPage() {
  const [album, setAlbum] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);

  const { albumId } = useParams();
  const { displayError } = useContext(MessageContext);
  const { setQueue } = useContext(PlayerContext);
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
          axios
            .get<WebResponse<Album>>(`${apiURL}/get-album/${albumId ?? '0'}`, {
              withCredentials: true,
            })
            .then((res) => {
              if (res.data.data) {
                const newAlbum = res.data.data;

                newAlbum.createdAt = new Date(newAlbum.createdAt);

                for (const album of newAlbum.owner.albums) {
                  album.createdAt = new Date(album.createdAt);
                }

                setAlbum(newAlbum);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, albumId]);

  const getAlbumType = (album: Album) => {
    if (album.tracks.length > 6) {
      return 'Album';
    } else if (album.tracks.length >= 4) {
      return 'Ep';
    } else if (album.tracks.length >= 1) {
      return 'Single';
    }
    return 'Unknown';
  };

  const getTrackDurationDisplay = (duration: number) => {
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;

    return `${hours > 0 ? `${hours.toString()}:` : ''}${minutes.toString().padStart(hours > 0 ? 2 : 1, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const getTotalDurationDisplay = () => {
    if (!album) return '';
    const totalDuration = album.tracks.reduce(
      (acc, track) => acc + track.duration,
      0,
    );

    if (totalDuration >= 3600) {
      return `${Math.floor(totalDuration / 3600).toString()} hr ${Math.floor((totalDuration % 3600) / 60).toString()} min`;
    }
    return `${Math.floor(totalDuration / 60).toString()} min ${Math.floor(totalDuration % 60).toString()} sec`;
  };

  if (loading) {
    return <></>;
  }

  return (
    <div className="album-page-container">
      <div className="album-details-container">
        {album ? (
          <img
            className="album-image"
            src={`${apiURL}/${cleanPath(album.imagePath)}`}
            alt="album"
          />
        ) : (
          <div className="album-image"></div>
        )}
        <div className="album-data-container flex-column">
          <p className="album-data-text">{album ? getAlbumType(album) : ''}</p>
          <h1>{album?.name}</h1>
          <div className="align-center flex">
            {album?.owner.imagePath ? (
              <img
                src={`${apiURL}/${cleanPath(album.owner.imagePath)}`}
                alt="owner profile"
                className="album-owner-image"
              />
            ) : (
              <CgProfile className="album-owner-image" />
            )}
            <p>
              {album?.owner.username} •{' '}
              <span className="album-data-text">
                {album?.createdAt.getFullYear()} • {album?.tracks.length} songs,
                {' ' + getTotalDurationDisplay()}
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
            setQueue(album?.tracks ?? []);
          }}
        >
          <FaPlay />
        </button>
      </div>
      <table className="album-track-table">
        <thead className="album-thead">
          <tr className="album-table-row album-table-row-header">
            <th className="album-table-header">#</th>
            <th className="album-table-header">Title</th>
            <th className="album-table-header">Listen Count</th>
            <th className="album-table-header">Duration</th>
          </tr>
        </thead>
        <tbody className="album-tbody">
          {album?.tracks.map((track, index) => (
            <tr
              className="album-table-row album-table-row-detail"
              onClick={() => {
                navigate(`/track/${track.id.toString()}`);
              }}
              key={track.id}
            >
              <td className="album-track-detail">{index + 1}</td>
              <td className="album-track-title align-center flex gap-1">
                <img
                  className="album-track-album-image"
                  src={`${apiURL}/${cleanPath(album.imagePath)}`}
                  alt="album"
                />
                <p>{truncateText(track.name, 29)}</p>
              </td>
              <td className="album-track-detail">{track.listenCount}</td>
              <td className="album-track-detail">
                {getTrackDurationDisplay(track.duration)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-half p-1">
        <p className="bold">More by {album?.owner.username}</p>
        <div className="album-more-by-artist-container">
          {album && album.owner.albums.length > 1
            ? album.owner.albums.map(
                (album) =>
                  album.id.toString() !== albumId && (
                    <div
                      key={album.id}
                      className="flex-column cursor-pointer"
                      onClick={() => {
                        navigate(`/album/${album.id.toString()}`);
                      }}
                    >
                      <img
                        src={`${apiURL}/${cleanPath(album.imagePath)}`}
                        alt="album"
                        className="album-other-album-image"
                      />
                      <p className="album-other-album-name">{album.name}</p>
                      <p className="album-other-album-year">
                        {album.createdAt.getFullYear()}
                      </p>
                    </div>
                  ),
              )
            : 'This is the only album the artist have'}
        </div>
      </div>
    </div>
  );
}

export default AlbumPage;
