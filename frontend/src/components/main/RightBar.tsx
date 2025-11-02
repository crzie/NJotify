import '../../styles/components/rightBar.css';
import '../../styles/components/songDetail.css';
import '../../styles/components/queueDisplay.css';

import React, { useContext, useEffect, useRef, useState } from 'react';
import { IoIosArrowForward } from 'react-icons/io';
import { IoCloseOutline } from 'react-icons/io5';
import { Link, useNavigate } from 'react-router-dom';

import { PlayerContext } from '../../App';
import advertisementImage from '../../assets/advertisement-image.gif';
import { getFileLinkInStorage, truncateText } from '../../utils';

function RightBar() {
  const { rightBarDisplay } = useContext(PlayerContext);

  return (
    <>
      {rightBarDisplay ? (
        <div className="right-bar-container">
          {rightBarDisplay === 'Queue' ? <QueueDisplay /> : <SongDetail />}
        </div>
      ) : (
        <></>
      )}
    </>
  );
}

function SongDetail() {
  const [nextTrackMessage, setNextTrackMessage] = useState('');

  const {
    setRightBarDisplay,
    getCurrentTrack,
    queue,
    currentPlayingIndex,
    advertisementPath,
  } = useContext(PlayerContext);

  const navigate = useNavigate();

  const track = getCurrentTrack();
  const nextTrack = useRef<Track | undefined>(queue[currentPlayingIndex + 1]);

  useEffect(() => {
    nextTrack.current = queue[currentPlayingIndex + 1];

    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (nextTrack.current === undefined) {
      nextTrack.current = queue[0];
      setNextTrackMessage('Your queue is empty, next song is a loop');
    } else {
      setNextTrackMessage('');
    }
  }, [queue, currentPlayingIndex]);

  if (!track) {
    return (
      <div className="song-detail-container">
        <div className="align-center flex justify-between">
          <p style={{ fontWeight: 500 }}>No song playing</p>
          <IoCloseOutline
            cursor="pointer"
            fontSize="1.4rem"
            color="gray"
            onClick={() => {
              setRightBarDisplay('');
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="song-detail-container">
      {!advertisementPath ? (
        <>
          <div className="align-center flex justify-between">
            <p style={{ fontWeight: 500 }}>{track.name}</p>
            <IoCloseOutline
              cursor="pointer"
              fontSize="1.4rem"
              color="gray"
              onClick={() => {
                setRightBarDisplay('');
              }}
            />
          </div>
          <img
            className="song-detail-album-image"
            src={getFileLinkInStorage(track.album.imagePath)}
            alt="album"
          />
          <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>{track.name}</p>
          <p style={{ color: 'gray' }}>{track.album.owner.username}</p>
          <div className="song-detail-artist-container">
            {track.album.owner.bannerPath ? (
              <div
                style={{
                  background: `url(${getFileLinkInStorage(track.album.owner.bannerPath)})`,
                  backgroundSize: 'cover',
                  marginTop: '1.4rem',
                  padding: '1rem',
                  height: '13rem',
                  textShadow: '1px 1px 5px black',
                  fontWeight: 500,
                  borderRadius: '0.6rem 0.6rem 0 0',
                }}
              >
                About the Artist
              </div>
            ) : (
              <></>
            )}
            <div className="song-detail-artist-data">
              <p style={{ fontWeight: 500 }}>{track.album.owner.username}</p>
              <p
                style={{
                  color: 'gray',
                  marginTop: '0.6rem',
                  fontSize: '0.9rem',
                }}
              >
                {track.album.owner.aboutMe}
              </p>
            </div>
          </div>
          <div className="song-detail-next-queue-container">
            <div className="align-center flex justify-between">
              <p style={{ fontWeight: 500 }}>Next in queue</p>
              <p
                style={{ fontWeight: 600, color: '#aaa', cursor: 'pointer' }}
                onClick={() => {
                  setRightBarDisplay('Queue');
                }}
              >
                Open queue
              </p>
            </div>
            {nextTrack.current !== undefined && (
              <div
                className="song-detail-next-song align-center p-half mt-half flex gap-1"
                onClick={() => {
                  nextTrack.current
                    ? navigate(`/track/${nextTrack.current.id.toString()}`)
                    : null;
                }}
              >
                <img
                  className="song-detail-next-song-image"
                  src={getFileLinkInStorage(nextTrack.current.album.imagePath)}
                  alt="next song"
                />
                <div className="flex-column">
                  <p>{truncateText(nextTrack.current.name, 16)}</p>
                  <p style={{ color: '#aaa' }}>
                    {nextTrack.current.album.owner.username}
                  </p>
                </div>
              </div>
            )}
            <p
              style={{
                fontSize: '0.8rem',
                marginBlock: '0.2rem',
                color: 'gray',
              }}
            >
              {nextTrackMessage}
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="align-center flex justify-between">
            <p style={{ fontWeight: 500 }}>Advertisement</p>
            <IoCloseOutline
              cursor="pointer"
              fontSize="1.4rem"
              color="gray"
              onClick={() => {
                setRightBarDisplay('');
              }}
            />
          </div>
          <img
            className="song-detail-album-image"
            src={advertisementImage}
            alt="album"
          />
          <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>NJotify</p>
          <p style={{ color: 'gray' }}>Advertisement</p>
          <Link
            to="https://ads.spotify.com/en-US/"
            target="_blank"
            style={{ textDecoration: 'none' }}
          >
            <button
              className="song-detail-learn-more"
              type="button"
              title="Learn More"
            >
              <p>Learn More</p>
              <IoIosArrowForward />
            </button>
          </Link>
        </>
      )}
    </div>
  );
}

function QueueDisplay() {
  const [nextTracks, setNextTracks] = useState<Track[]>([]);

  const { setRightBarDisplay, queue, setQueue, currentPlayingIndex } =
    useContext(PlayerContext);

  const navigate = useNavigate();

  useEffect(() => {
    const tracks: Track[] = [];

    for (let i = currentPlayingIndex + 1; i < queue.length; i++) {
      tracks.push(queue[i]);
    }
    setNextTracks(tracks);
  }, [currentPlayingIndex, queue]);

  const track = queue[currentPlayingIndex];

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!track) {
    return (
      <div className="queue-display-container">
        <div className="align-center flex justify-between">
          <p style={{ fontWeight: 500 }}>Queue</p>
          <IoCloseOutline
            cursor="pointer"
            fontSize="1.4rem"
            color="gray"
            onClick={() => {
              setRightBarDisplay('');
            }}
          />
        </div>
        <p style={{ fontWeight: 500, marginTop: '1rem', fontSize: '0.9rem' }}>
          Your queue is empty
        </p>
      </div>
    );
  }

  return (
    <div className="queue-display-container">
      <div className="align-center flex justify-between">
        <p style={{ fontWeight: 500 }}>Queue</p>
        <IoCloseOutline
          cursor="pointer"
          fontSize="1.4rem"
          color="gray"
          onClick={() => {
            setRightBarDisplay('');
          }}
        />
      </div>
      <div className="queue-section mt-1">
        <div className="align-center flex justify-between">
          <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>Now Playing</p>
          <p
            style={{ fontWeight: 600, color: '#aaa', cursor: 'pointer' }}
            onClick={() => {
              setQueue([]);
            }}
          >
            Clear queue
          </p>
        </div>
        <div className="flex-column mt-half gap-half">
          <div
            className="queue-song align-center p-half flex gap-1"
            onClick={() => {
              navigate(`/track/${track.id.toString()}`);
            }}
          >
            <img
              className="queue-song-image"
              src={getFileLinkInStorage(track.album.imagePath)}
              alt="next song"
            />
            <div className="flex-column">
              <p>{track.name}</p>
              <p style={{ color: '#aaa' }}>{track.album.owner.username}</p>
            </div>
          </div>
        </div>
      </div>
      {nextTracks.length > 0 && (
        <div className="queue-section mt-1">
          <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>Next in Queue</p>
          <div className="flex-column mt-half gap-half">
            {nextTracks.map((t) => (
              <div
                key={t.id}
                className="queue-song align-center p-half flex gap-1"
                onClick={() => {
                  navigate(`/track/${t.id.toString()}`);
                }}
              >
                <img
                  className="queue-song-image"
                  src={getFileLinkInStorage(t.album.imagePath)}
                  alt="next song"
                />
                <div className="flex-column">
                  <p>{t.name}</p>
                  <p style={{ color: '#aaa' }}>{t.album.owner.username}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default RightBar;
