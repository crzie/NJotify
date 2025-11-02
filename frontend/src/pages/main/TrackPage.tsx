import '../../styles/main/trackPage.css';

import axios, { isAxiosError } from 'axios';
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { CgProfile } from 'react-icons/cg';
import { FaPlay, FaPlus } from 'react-icons/fa';
import { FaCircleCheck } from 'react-icons/fa6';
import { useNavigate, useParams } from 'react-router-dom';

import { MessageContext, PlayerContext } from '../../App';
import { apiURL, cleanPath, truncateText } from '../../utils';

interface PlaylistHasTrack {
  playlist: Playlist;
  hasTrack: boolean;
}

function TrackPage() {
  const [track, setTrack] = useState<Track | null>(null);
  const [playlists, setPlaylists] = useState<PlaylistHasTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [dropdown, setDropdown] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const { trackId } = useParams();
  const { displayError, displaySuccess } = useContext(MessageContext);
  const { setQueue } = useContext(PlayerContext);
  const navigate = useNavigate();

  const fetchPlaylists = useCallback(() => {
    axios
      .get<WebResponse<Playlist[]>>(`${apiURL}/get-user-playlists`, {
        withCredentials: true,
      })
      .then((res) => {
        setPlaylists(
          res.data.data?.map(
            (playlist) =>
              ({
                playlist,
                hasTrack: playlist.details.some(
                  (detail) => detail.track.id === (track?.id ?? 0),
                ),
              }) as PlaylistHasTrack,
          ) ?? [],
        );
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [track]);

  const addToPlaylist = useCallback(
    (playlistId: number) => {
      axios
        .post(
          `${apiURL}/add-track-to-playlist`,
          {
            playlistId: playlistId,
            trackId: track?.id,
          },
          {
            withCredentials: true,
          },
        )
        .then(() => {
          displaySuccess('Added to Playlist');
          setPlaylists((prev) =>
            prev.map((p) =>
              p.playlist.id === playlistId
                ? ({ ...p, hasTrack: true } as PlaylistHasTrack)
                : p,
            ),
          );
          setDropdown(false);
        })
        .catch((err: unknown) => {
          if (isAxiosError<WebResponse<null>>(err)) {
            displayError(err.response?.data.status ?? '');
          }
        });
    },
    [track, displayError, displaySuccess],
  );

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
            .get<WebResponse<Track>>(`${apiURL}/get-track/${trackId ?? '0'}`, {
              withCredentials: true,
            })
            .then((res) => {
              setTrack(res.data.data);
              setLoading(false);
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
  }, [navigate, trackId]);

  useEffect(() => {
    fetchPlaylists();
  }, [fetchPlaylists, track]);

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

  if (loading) {
    return <></>;
  }

  return (
    <div className="track-page-container">
      <div className="track-details-container">
        {track ? (
          <img
            className="track-album-image"
            src={`${apiURL}/${cleanPath(track.album.imagePath)}`}
            alt="album"
          />
        ) : (
          <div className="track-album-image"></div>
        )}
        <div className="track-data-container flex-column">
          <p className="track-data-text">Song</p>
          <h1>{track?.name}</h1>
          <div className="align-center flex">
            {track?.album.owner.imagePath ? (
              <img
                src={`${apiURL}/${cleanPath(track.album.owner.imagePath)}`}
                alt="owner profile"
                className="track-owner-image"
              />
            ) : (
              <CgProfile className="track-owner-image" />
            )}
            <p>
              {track?.album.owner.username} •{' '}
              <span className="track-data-text">
                {track?.album.name} •{' '}
                {getTrackDurationDisplay(track?.duration ?? 0)}
              </span>
            </p>
          </div>
        </div>
      </div>
      <div className="align-center flex gap-1 p-1">
        <button
          type="button"
          className="align-center bg-green flex cursor-pointer justify-center rounded p-1 "
          title="Play"
          onClick={() => {
            track ? setQueue([track]) : null;
          }}
        >
          <FaPlay />
        </button>
        <div className="relative">
          <button
            type="button"
            className="track-add-playlist-button align-center flex cursor-pointer justify-center rounded"
            title="Add to Playlist"
            onClick={() => {
              setDropdown(true);
            }}
          >
            <FaPlus color="gray" fontSize="1.1rem" />
          </button>
          {dropdown && (
            <div className="track-add-playlist-dropdown" ref={dropdownRef}>
              <p
                style={{
                  textWrap: 'nowrap',
                  fontWeight: 500,
                  padding: '0.8rem 0.8rem 0.4rem',
                }}
              >
                Add to Playlist
              </p>
              <div className="track-playlists-container">
                {/* Playlist has no track */}
                {playlists
                  .filter((p) => !p.hasTrack)
                  .map((p) => (
                    <p
                      key={p.playlist.id}
                      className="track-dropdown-item"
                      onClick={() => {
                        addToPlaylist(p.playlist.id);
                      }}
                    >
                      {truncateText(p.playlist.name, 15)}
                    </p>
                  ))}
                {/* Playlist has the track already */}
                {playlists
                  .filter((p) => p.hasTrack)
                  .map((p) => (
                    <p
                      key={p.playlist.id}
                      className="track-dropdown-item align-center flex justify-between"
                    >
                      {truncateText(p.playlist.name, 15)}
                      <FaCircleCheck />
                    </p>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <p style={{ fontSize: '0.8rem', color: 'gray', marginLeft: '1rem' }}>
        Popular Tracks by
      </p>
      <p style={{ fontSize: '1.2rem', fontWeight: 600, marginLeft: '1rem' }}>
        {track?.album.owner.username}
      </p>
      <table className="track-table">
        <tbody className="track-tbody">
          {track?.album.owner.popularTracks.map((t, index) => (
            <tr
              key={t.id}
              className="track-popular-tr"
              onClick={() => {
                navigate(`/track/${t.id.toString()}`);
              }}
            >
              <td className="track-table-detail">{index + 1}</td>
              <td className="track-popular-title align-center flex">
                <img
                  className="track-popular-album-image"
                  src={`${apiURL}/${cleanPath(t.album.imagePath)}`}
                  alt="album"
                />
                <p>{t.name}</p>
              </td>
              <td className="track-table-detail">{t.listenCount}</td>
              <td className="track-table-detail">
                {getTrackDurationDisplay(t.duration)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="track-album-container">
        {track ? (
          <img
            className="track-same-album-image"
            src={`${apiURL}/${cleanPath(track.album.imagePath)}`}
            alt="album"
            onClick={() => {
              navigate(`/album/${track.album.id.toString()}`);
            }}
          />
        ) : (
          <div className="track-same-album-image"></div>
        )}
        <div className="flex-column">
          <p style={{ fontSize: '0.7rem', color: '#BBB' }}>
            From the {track && getAlbumType(track.album)}
          </p>
          <p>{track?.album.name}</p>
        </div>
      </div>
      <table className="track-same-album-table">
        <tbody className="track-tbody">
          {track?.album.tracks.map((t, index) => (
            <tr
              key={t.id}
              className="track-same-album-tr"
              onClick={() => {
                navigate(`/track/${t.id.toString()}`);
              }}
            >
              <td className="track-same-table-detail">{index + 1}</td>
              <td className="track-same-album-title">
                <p>{t.name}</p>
                <p className="track-same-album-creator">
                  {track.album.owner.username}
                </p>
              </td>
              <td className="track-same-table-detail">
                {getTrackDurationDisplay(t.duration)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TrackPage;
