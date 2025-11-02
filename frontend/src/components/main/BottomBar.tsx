import '../../styles/components/bottomBar.css';

import React, { useContext } from 'react';
import { BiPause, BiPlay, BiSkipNext, BiSkipPrevious } from 'react-icons/bi';
import { BsFileMusic } from 'react-icons/bs';
import { LuVolume2 } from 'react-icons/lu';
import { PiQueueBold } from 'react-icons/pi';

import { PlayerContext } from '../../App';
import advertisementImage from '../../assets/advertisement-image.gif';
import { getFileLinkInStorage, truncateText } from '../../utils';

function BottomBar() {
  const {
    seekBar,
    seekBg,
    isPlaying,
    advertisementPath,
    getCurrentTrack,
    play,
    pause,
    goPrevious,
    fastForward,
    time,
    rightBarDisplay,
    setRightBarDisplay,
    seekSong,
    volumeBar,
    volumeBg,
    seekVolume,
  } = useContext(PlayerContext);

  return (
    <div className="bottom-bar-container">
      {!advertisementPath ? (
        <div className="bottom-bar-track-details">
          {getCurrentTrack() ? (
            <img
              src={getFileLinkInStorage(getCurrentTrack()?.album.imagePath)}
              alt="song"
            />
          ) : (
            <div style={{ width: '4rem' }}></div>
          )}
          <div>
            <p>{truncateText(getCurrentTrack()?.name ?? '-', 20)}</p>
            <p className="bottom-bar-artist-name">
              {getCurrentTrack()?.album.owner.username}
            </p>
          </div>
        </div>
      ) : (
        <div className="bottom-bar-track-details">
          <img src={advertisementImage} alt="song" />
          <div>
            <p>NJotify</p>
            <p className="bottom-bar-artist-name">Advertisement</p>
          </div>
        </div>
      )}

      <div className="bottom-bar-controls-container">
        <div className="bottom-bar-control-buttons-container">
          <BiSkipPrevious
            cursor="pointer"
            fontSize="2.4rem"
            onClick={goPrevious}
          />
          {isPlaying ? (
            <BiPause onClick={pause} cursor="pointer" fontSize="2.4rem" />
          ) : (
            <BiPlay onClick={play} cursor="pointer" fontSize="2.4rem" />
          )}
          <BiSkipNext
            cursor="pointer"
            fontSize="2.4rem"
            onClick={fastForward}
          />
        </div>
        <div className="bottom-bar-progress-container select-none">
          <p>
            {time.currentTime.minute}:
            {time.currentTime.second.toString().padStart(2, '0')}
          </p>
          <div
            ref={seekBg}
            onClick={seekSong}
            className="bottom-bar-progress-track"
          >
            <hr ref={seekBar} className="bottom-bar-progress-indicator" />
          </div>
          <p>
            {!isNaN(time.totalTime.minute) ? time.totalTime.minute : 0}:
            {!isNaN(time.totalTime.minute)
              ? time.totalTime.second.toString().padStart(2, '0')
              : '00'}
          </p>
        </div>
      </div>
      <div className="bottom-bar-menu-container">
        <PiQueueBold
          cursor="pointer"
          fontSize="1.5rem"
          onClick={() => {
            if (rightBarDisplay !== 'Queue') {
              setRightBarDisplay('Queue');
            } else {
              setRightBarDisplay('');
            }
          }}
        />
        <BsFileMusic
          cursor="pointer"
          fontSize="1.5rem"
          onClick={() => {
            if (rightBarDisplay !== 'Song Detail') {
              setRightBarDisplay('Song Detail');
            } else {
              setRightBarDisplay('');
            }
          }}
        />
        <div className="align-center gap-half flex">
          <LuVolume2 fontSize="1.5rem" />
          <div
            ref={volumeBg}
            onClick={seekVolume}
            className="bottom-bar-volume-bar"
          >
            <hr ref={volumeBar} className="bottom-bar-progress-indicator" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default BottomBar;
