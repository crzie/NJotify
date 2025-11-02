import '../../styles/main/yourPostsPage.css';

import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import { MdVerified } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

import { apiURL, cleanPath } from '../../utils';

function YourPostsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [showCreateMusic, setShowCreateMusic] = useState(false);
  const [albums, setAlbums] = useState<Album[]>([]);

  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!res.data.data?.isArtist) {
          navigate('/login');
        } else {
          setUser(res.data.data);
          axios
            .get<WebResponse<Album[]>>(`${apiURL}/get-user-albums`, {
              withCredentials: true,
            })
            .then((res) => {
              setAlbums(
                res.data.data
                  ? res.data.data.map((album) => ({
                      ...album,
                      createdAt: new Date(album.createdAt),
                    }))
                  : [],
              );
            })
            .catch((err: unknown) => {
              console.error(err);
            });
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate]);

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

  return (
    <div>
      <div
        className="your-posts-banner-image"
        style={{
          backgroundImage: `url(${apiURL}/${cleanPath(user?.bannerPath ?? '')})`,
        }}
      >
        <div className="align-center gap-half flex">
          <MdVerified className="your-posts-verify-logo" fontSize="2rem" />
          <p>Verified Artist</p>
        </div>
        <p className="your-posts-username">Hi, {user?.username}</p>
      </div>
      <div className="your-posts-content-container">
        <p className="your-posts-title">Discography</p>
        <div className="your-posts-discography-container mt-1">
          <div className="your-posts-discography-item">
            <div
              className="your-posts-album-image bg-green align-center flex justify-center"
              onMouseEnter={() => {
                setShowCreateMusic(true);
              }}
              onMouseLeave={() => {
                setShowCreateMusic(false);
              }}
              onClick={() => {
                navigate('/create-music');
              }}
            >
              <FaPlus
                className={showCreateMusic ? 'hidden' : ''}
                fontSize="3rem"
              />
              <div
                className={
                  'your-posts-create-music' +
                  (!showCreateMusic ? ' hidden' : ' flex')
                }
              >
                Create Music
              </div>
            </div>
          </div>
          {albums.map((album) => (
            <div
              key={album.id}
              className="your-posts-discography-item flex-column align-center"
              onClick={() => {
                navigate(`/album/${album.id.toString()}`);
              }}
            >
              <img
                className="your-posts-album-image"
                src={`${apiURL}/${cleanPath(album.imagePath)}`}
                alt="album"
              />
              <p className="bold mt-1">{album.name}</p>
              <p>
                {album.createdAt.getFullYear()} • {getAlbumType(album)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default YourPostsPage;
