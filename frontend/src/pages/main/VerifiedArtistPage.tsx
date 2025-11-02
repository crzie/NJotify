import '../../styles/main/verifiedArtistPage.css';

import axios from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { FaPlay } from 'react-icons/fa';
import { MdVerified } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

import { PlayerContext } from '../../App';
import playlistPlaceholder from '../../assets/playlist-placeholder.jpg';
import { apiURL, cleanPath, getFileLinkInStorage } from '../../utils';

interface Props {
  user: User;
  isFollowing: boolean;
  setIsFollowing: React.Dispatch<React.SetStateAction<boolean>>;
}

interface ArtistProfile {
  albums: Album[];
  popularTracks: Track[];
  featuredPlaylists: Playlist[];
}

function VerifiedArtistPage({ user, isFollowing, setIsFollowing }: Props) {
  const [details, setDetails] = useState<ArtistProfile | null>(null);
  const [albumFilter, setAlbumFilter] = useState<'Albums' | 'Eps' | 'Singles'>(
    'Albums',
  );

  const { setQueue } = useContext(PlayerContext);

  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<ArtistProfile>>(
        `${apiURL}/get-artist-details/${user.username}`,
        {
          withCredentials: true,
        },
      )
      .then((res) => {
        if (res.data.data) {
          setDetails({
            ...res.data.data,
            albums: res.data.data.albums.map((a) => ({
              ...a,
              createdAt: new Date(a.createdAt),
            })),
          });
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [user.username]);

  const getTrackDurationDisplay = (duration: number) => {
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;

    return `${hours > 0 ? `${hours.toString()}:` : ''}${minutes.toString().padStart(hours > 0 ? 2 : 1, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const getFilteredAlbums = () => {
    const albums: Album[] =
      details?.albums.filter((album) => {
        if (albumFilter === 'Albums') {
          return album.tracks.length > 6;
        } else if (albumFilter === 'Eps') {
          return album.tracks.length >= 4;
        } else {
          return album.tracks.length >= 1;
        }
      }) ?? [];

    return albums;
  };

  const follow = () => {
    axios
      .post(
        `${apiURL}/follow`,
        {
          userId: user.id,
        },
        {
          withCredentials: true,
        },
      )
      .then(() => {
        setIsFollowing(true);
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  const unfollow = () => {
    axios
      .post(
        `${apiURL}/unfollow`,
        {
          userId: user.id,
        },
        {
          withCredentials: true,
        },
      )
      .then(() => {
        setIsFollowing(false);
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  return (
    <div>
      <div
        className="verified-artist-info-container"
        style={{
          backgroundImage: user.imagePath
            ? `url(${getFileLinkInStorage(user.imagePath)})`
            : '',
        }}
      >
        <div className="align-center gap-half flex">
          <MdVerified className="verified-artist-verify-logo" fontSize="2rem" />
          <p>Verified Artist</p>
        </div>
        <h1 style={{ fontSize: '2.4rem' }}>{user.username}</h1>
      </div>
      <div className="verified-artist-details-container">
        <div className="align-center flex gap-1 pb-1">
          <button
            type="button"
            className="align-center bg-green flex cursor-pointer justify-center rounded p-1"
            title="Play"
            onClick={() => {
              setQueue(details?.popularTracks ?? []);
            }}
          >
            <FaPlay />
          </button>
          {isFollowing ? (
            <button
              className="verified-artist-follow-button"
              type="button"
              onClick={() => {
                unfollow();
              }}
            >
              Unfollow
            </button>
          ) : (
            <button
              className="verified-artist-follow-button"
              type="button"
              onClick={() => {
                follow();
              }}
            >
              Follow
            </button>
          )}
        </div>
        <div className="py-1">
          <p className="bold" style={{ fontSize: '1.1rem' }}>
            Popular
          </p>
          <table className="verified-artist-popular-table">
            <tbody className="verified-artist-tbody">
              {details?.popularTracks.map((t, index) => (
                <tr
                  key={t.id}
                  className="verified-artist-popular-tr"
                  onClick={() => {
                    navigate(`/track/${t.id.toString()}`);
                  }}
                >
                  <td className="verified-artist-table-detail">{index + 1}</td>
                  <td className="verified-artist-popular-title align-center flex">
                    <img
                      className="verified-artist-popular-album-image"
                      src={`${apiURL}/${cleanPath(t.album.imagePath)}`}
                      alt="album"
                    />
                    <p>{t.name}</p>
                  </td>
                  <td className="verified-artist-table-detail">
                    {t.listenCount}
                  </td>
                  <td className="verified-artist-table-detail">
                    {getTrackDurationDisplay(t.duration)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="py-1">
          <p className="bold" style={{ fontSize: '1.1rem' }}>
            Discography
          </p>
          <div className="mt-half mb-1 flex gap-1">
            <div
              className={
                'verified-artist-album-filter' +
                (albumFilter === 'Albums'
                  ? ' verified-artist-album-filter-active'
                  : '')
              }
              onClick={() => {
                setAlbumFilter('Albums');
              }}
            >
              Albums
            </div>
            <div
              className={
                'verified-artist-album-filter' +
                (albumFilter === 'Eps'
                  ? ' verified-artist-album-filter-active'
                  : '')
              }
              onClick={() => {
                setAlbumFilter('Eps');
              }}
            >
              EPs
            </div>
            <div
              className={
                'verified-artist-album-filter' +
                (albumFilter === 'Singles'
                  ? ' verified-artist-album-filter-active'
                  : '')
              }
              onClick={() => {
                setAlbumFilter('Singles');
              }}
            >
              Singles
            </div>
          </div>
          <div className="verified-artist-discography-container">
            {getFilteredAlbums().length > 0
              ? getFilteredAlbums().map((album) => (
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
                      className="verified-artist-discography-image"
                    />
                    <p style={{ fontWeight: 'normal', marginTop: '0.5rem' }}>
                      {album.name}
                    </p>
                    <p style={{ color: 'gray', marginTop: '0.1rem' }}>
                      {album.createdAt.getFullYear()} •{' '}
                      {albumFilter.slice(0, -1)}
                    </p>
                  </div>
                ))
              : 'Artist has no ' + albumFilter}
          </div>
        </div>
        <div className="py-1">
          <p className="bold" style={{ fontSize: '1.1rem' }}>
            Featuring {user.username}
          </p>
          <div className="verified-artist-discography-container">
            {details && details.featuredPlaylists.length > 0
              ? details.featuredPlaylists.map((playlist) => (
                  <div
                    key={playlist.id}
                    className="flex-column cursor-pointer"
                    onClick={() => {
                      navigate(`/playlist/${playlist.id.toString()}`);
                    }}
                  >
                    <img
                      src={playlistPlaceholder}
                      alt="album"
                      className="verified-artist-discography-image"
                    />
                    <p style={{ fontWeight: 'normal', marginTop: '0.5rem' }}>
                      {playlist.name}
                    </p>
                    <p style={{ color: 'gray', marginTop: '0.1rem' }}>
                      {playlist.description}
                    </p>
                  </div>
                ))
              : `There are no playlist featuring ${user.id.toString()}, perhaps start adding this artist's track so you could get featured :)`}
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifiedArtistPage;
