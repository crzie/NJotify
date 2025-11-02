import '../../styles/main/searchPage.css';

import axios from 'axios';
import React, { useEffect, useRef, useState } from 'react';
import { BsPerson } from 'react-icons/bs';
import { FaMicrophone } from 'react-icons/fa';
import { RiSearchLine } from 'react-icons/ri';
import { useNavigate, useSearchParams } from 'react-router-dom';

import browseMusicImage from '../../assets/browse-music.png';
import playlistPlaceholder from '../../assets/playlist-placeholder.jpg';
import AudioRecorder from '../../components/AudioRecorder';
import { apiURL, getFileLinkInStorage } from '../../utils';

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const timer = useRef<number>(0);

  const [search, setSearch] = useState(searchParams.get('keyword') ?? '');
  const [isSearching, setIsSearching] = useState(false);

  const [transcription, setTranscription] = useState<string | null>(null);

  useEffect(() => {
    if (transcription) {
      setSearch(transcription);
    }
  }, [transcription]);

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!res.data.data) {
          navigate('/login');
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate, searchParams]);

  useEffect(() => {
    const handleSearch = () => {
      setIsSearching(search !== '');
      if (search === '') {
        setSearchParams({});
      } else if (
        !searchParams.get('keyword') ||
        searchParams.get('keyword') !== search
      ) {
        setSearchParams({ keyword: search });
      }
    };

    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      handleSearch();
    }, 300);
  }, [search, setSearchParams, searchParams]);

  return (
    <div className="px-1">
      <AudioRecorder onTranscription={setTranscription} />
      <div className="search-page-textbox-container align-center flex">
        <RiSearchLine />
        <input
          className="search-page-textbox"
          type="text"
          placeholder="What do you want to play?"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
          }}
        />
        <FaMicrophone cursor="pointer" fontSize="0.9rem" />
      </div>
      {!isSearching ? (
        <>
          <h2 className="my-1">Recent Searches</h2>
          <p>No recent search</p>
          <h2 className="my-1">Browse All</h2>
          <div className="">
            <img
              src={browseMusicImage}
              alt=""
              width="33%"
              style={{ borderRadius: '0.4rem', cursor: 'pointer' }}
              onClick={() => {
                navigate('/show-more?type=music');
              }}
            />
          </div>
        </>
      ) : (
        <SearchResultPage keyword={search} />
      )}
    </div>
  );
}

interface SearchResult {
  topResult: Track | User | Album | Playlist;
  topResultType: 'track' | 'user' | 'album' | 'playlist';
  tracks: Track[];
  artists: User[];
  albums: Album[];
  playlists: Playlist[];
}

function SearchResultPage({ keyword }: { keyword: string }) {
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<SearchResult>>(`${apiURL}/search?keyword=${keyword}`, {
        withCredentials: true,
      })
      .then((res) => {
        setResult(res.data.data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [keyword]);

  const getTrackDurationDisplay = (duration: number) => {
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = duration % 60;

    return `${hours > 0 ? `${hours.toString()}:` : ''}${minutes.toString().padStart(hours > 0 ? 2 : 1, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <>
      {!loading ? (
        result ? (
          <div>
            <div className="search-top-container">
              <div className="flex-column gap-1">
                <h2>Top Results</h2>
                {result.topResultType === 'track' ? (
                  <TopResultTrack track={result.topResult as Track} />
                ) : result.topResultType === 'user' ? (
                  <TopResultArtist artist={result.topResult as User} />
                ) : result.topResultType === 'album' ? (
                  <TopResultAlbum album={result.topResult as Album} />
                ) : (
                  <TopResultPlaylist playlist={result.topResult as Playlist} />
                )}
              </div>
              <div className="flex-column gap-1">
                <h2>Songs</h2>
                <div className="search-songs-container">
                  {result.tracks.length > 0
                    ? result.tracks.map((track) => (
                        <div
                          key={track.id}
                          className="align-center flex cursor-pointer justify-between"
                          onClick={() => {
                            navigate(`/track/${track.id.toString()}`);
                          }}
                        >
                          <div className="align-center gap-half flex">
                            <img
                              className="search-songs-image"
                              src={getFileLinkInStorage(track.album.imagePath)}
                              alt=""
                            />
                            <div className="flex-column">
                              <p style={{ fontSize: '0.9rem' }}>{track.name}</p>
                              <p style={{ fontSize: '0.8rem', color: 'gray' }}>
                                {track.album.owner.username}
                              </p>
                            </div>
                          </div>
                          <p style={{ fontSize: '0.9rem', color: 'gray' }}>
                            {getTrackDurationDisplay(track.duration)}
                          </p>
                        </div>
                      ))
                    : 'No songs'}
                </div>
              </div>
            </div>
            <div className="py-1">
              <h2>Artists</h2>
              <div className="search-card-container">
                {result.artists.length > 0
                  ? result.artists.map((artist) => (
                      <div
                        key={artist.id}
                        className="search-card"
                        onClick={() => {
                          navigate(`/profile/${artist.username}`);
                        }}
                      >
                        {artist.imagePath ? (
                          <img
                            className="search-artist-image"
                            src={getFileLinkInStorage(artist.imagePath)}
                            alt="profile"
                          />
                        ) : (
                          <div className="search-artist-image">
                            <BsPerson fontSize="3rem" color="#999" />
                          </div>
                        )}
                        <p
                          style={{ fontWeight: 'normal', marginTop: '0.5rem' }}
                        >
                          {artist.username}
                        </p>
                        <p style={{ color: 'gray', marginTop: '0.1rem' }}>
                          Artist
                        </p>
                      </div>
                    ))
                  : 'No result'}
              </div>
            </div>
            <div className="py-1">
              <h2>Albums</h2>
              <div className="search-card-container">
                {result.albums.length > 0
                  ? result.albums.map((album) => (
                      <div key={album.id} className="search-card">
                        <img
                          className="search-album-playlist-image"
                          src={getFileLinkInStorage(album.imagePath)}
                          alt=""
                          onClick={() => {
                            navigate(`/album/${album.id.toString()}`);
                          }}
                        />
                        <p
                          style={{ fontWeight: 'normal', marginTop: '0.5rem' }}
                        >
                          {album.name}
                        </p>
                        <p style={{ color: 'gray', marginTop: '0.1rem' }}>
                          {new Date(album.createdAt).getFullYear()} •{' '}
                          {album.owner.username}
                        </p>
                      </div>
                    ))
                  : 'No result'}
              </div>
            </div>
            <div className="py-1">
              <h2>Playlists</h2>
              <div className="search-card-container">
                {result.playlists.length > 0
                  ? result.playlists.map((playlist) => (
                      <div key={playlist.id} className="search-card">
                        <img
                          className="search-album-playlist-image"
                          src={playlistPlaceholder}
                          alt=""
                          onClick={() => {
                            navigate(`/playlist/${playlist.id.toString()}`);
                          }}
                        />
                        <p
                          style={{ fontWeight: 'normal', marginTop: '0.5rem' }}
                        >
                          {playlist.name}
                        </p>
                        <p style={{ color: 'gray', marginTop: '0.1rem' }}>
                          Playlist
                        </p>
                      </div>
                    ))
                  : 'No result'}
              </div>
            </div>
          </div>
        ) : (
          <h2 className="mt-1 flex justify-center">No Results Found</h2>
        )
      ) : (
        'Loading'
      )}
    </>
  );
}

function TopResultTrack({ track }: { track: Track }) {
  const navigate = useNavigate();
  return (
    <div
      className="search-top-result-container"
      onClick={() => {
        navigate(`/track/${track.id.toString()}`);
      }}
    >
      <img
        className="search-top-result-image"
        src={getFileLinkInStorage(track.album.imagePath)}
        alt=""
      />
      <div style={{ gap: '0.3rem' }} className="flex-column">
        <h2
          style={{
            textOverflow: 'ellipsis',
            maxWidth: '80%',
            whiteSpace: 'nowrap',
            overflowX: 'hidden',
            fontWeight: 600,
          }}
        >
          {track.name}
        </h2>
        <p>
          <span style={{ color: '#aaa' }}>Song</span> •{' '}
          {track.album.owner.username}
        </p>
      </div>
    </div>
  );
}

function TopResultArtist({ artist }: { artist: User }) {
  const navigate = useNavigate();
  return (
    <div
      className="search-top-result-container"
      onClick={() => {
        navigate(`/profile/${artist.username}`);
      }}
    >
      {artist.imagePath ? (
        <img
          className="search-top-result-artist-image"
          src={artist.imagePath ? getFileLinkInStorage(artist.imagePath) : ''}
          alt=""
        />
      ) : (
        <div className="search-top-result-artist-image">
          <BsPerson fontSize="2rem" color="#999" />
        </div>
      )}
      <div style={{ gap: '0.3rem' }} className="flex-column">
        <h2
          style={{
            textOverflow: 'ellipsis',
            maxWidth: '80%',
            whiteSpace: 'nowrap',
            overflowX: 'hidden',
            fontWeight: 600,
          }}
        >
          {artist.username}
        </h2>
        <p>
          <span style={{ color: '#aaa' }}>Artist</span>
        </p>
      </div>
    </div>
  );
}

function TopResultAlbum({ album }: { album: Album }) {
  const navigate = useNavigate();
  return (
    <div
      className="search-top-result-container"
      onClick={() => {
        navigate(`/album/${album.id.toString()}`);
      }}
    >
      <img
        className="search-top-result-image"
        src={getFileLinkInStorage(album.imagePath)}
        alt=""
      />
      <div style={{ gap: '0.3rem' }} className="flex-column">
        <h2
          style={{
            textOverflow: 'ellipsis',
            maxWidth: '80%',
            whiteSpace: 'nowrap',
            overflowX: 'hidden',
            fontWeight: 600,
          }}
        >
          {album.name}
        </h2>
        <p>
          <span style={{ color: '#aaa' }}>Album</span> • {album.owner.username}
        </p>
      </div>
    </div>
  );
}

function TopResultPlaylist({ playlist }: { playlist: Playlist }) {
  const navigate = useNavigate();
  return (
    <div
      className="search-top-result-container"
      onClick={() => {
        navigate(`/playlist/${playlist.id.toString()}`);
      }}
    >
      <img
        className="search-top-result-image"
        src={playlistPlaceholder}
        alt=""
      />
      <div style={{ gap: '0.3rem' }} className="flex-column">
        <h2
          style={{
            textOverflow: 'ellipsis',
            maxWidth: '80%',
            whiteSpace: 'nowrap',
            overflowX: 'hidden',
            fontWeight: 600,
          }}
        >
          {playlist.name}
        </h2>
        <p>
          <span style={{ color: '#aaa' }}>Playlist</span> •{' '}
          {playlist.owner.username}
        </p>
      </div>
    </div>
  );
}

export default SearchPage;
