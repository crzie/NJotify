import './style.css';

import axios from 'axios';
import type { PropsWithChildren, RefObject } from 'react';
import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import ErrorPopup from './components/popup/ErrorPopup';
import SuccessPopup from './components/popup/SuccessPopup';
import AccountPageLayout from './layouts/AccountPageLayout';
import MainLayout from './layouts/MainLayout';
import AccountSettingsPage from './pages/account/AccountSettingsPage';
import EditProfilePage from './pages/account/EditProfilePage';
import GetVerifiedPage from './pages/account/GetVerifiedPage';
import NotificationSettingsPage from './pages/account/NotificationSettingsPage';
import ArtistVerificationPage from './pages/ArtistVerificationPage';
import AlbumPage from './pages/main/AlbumPage';
import CreateMusicPage from './pages/main/CreateMusicPage';
import HomePage from './pages/main/HomePage';
import PlaylistPage from './pages/main/PlaylistPage';
import ProfilePage from './pages/main/ProfilePage';
import SearchPage from './pages/main/SearchPage';
import ShowMorePage from './pages/main/ShowMorePage';
import TrackPage from './pages/main/TrackPage';
import YourPostsPage from './pages/main/YourPostsPage';
import AccountActivationPage from './pages/unauthenticated/AccountActivationPage';
import ForgottenAccountPage from './pages/unauthenticated/ForgottenAccountPage';
import LoginPage from './pages/unauthenticated/LoginPage';
import RegisterPage from './pages/unauthenticated/RegisterPage';
import ResetPasswordPage from './pages/unauthenticated/ResetPasswordPage';
import { apiURL, cleanPath, getFileLinkInStorage } from './utils';

interface MessageContextType {
  displayError: (message: string) => void;
  displaySuccess: (message: string) => void;
}

interface PlayerContextType {
  audioRef: RefObject<HTMLAudioElement>;
  seekBg: RefObject<HTMLDivElement>;
  seekBar: RefObject<HTMLHRElement>;
  volumeBg: RefObject<HTMLDivElement>;
  volumeBar: RefObject<HTMLHRElement>;
  queue: Track[];
  setQueue: React.Dispatch<React.SetStateAction<Track[]>>;
  currentPlayingIndex: number;
  // setCurrentPlayingIndex: React.Dispatch<React.SetStateAction<number>>;
  isPlaying: boolean;
  setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  time: TrackTime;
  setTime: React.Dispatch<React.SetStateAction<TrackTime>>;
  rightBarDisplay: '' | 'Song Detail' | 'Queue';
  setRightBarDisplay: React.Dispatch<
    React.SetStateAction<'' | 'Song Detail' | 'Queue'>
  >;
  playlists: Playlist[];
  setPlaylists: React.Dispatch<React.SetStateAction<Playlist[]>>;
  advertisementPath: string | null;
  getCurrentTrack: () => Track | undefined;
  play: () => void;
  pause: () => void;
  goPrevious: () => void;
  fastForward: () => void;
  seekSong: (e: React.MouseEvent) => void;
  seekVolume: (e: React.MouseEvent) => void;
  fetchPlaylists: () => void;
}

interface TrackTime {
  currentTime: {
    second: number;
    minute: number;
  };
  totalTime: {
    second: number;
    minute: number;
  };
}

export const MessageContext = createContext<MessageContextType>({
  displayError: () => {
    null;
  },
  displaySuccess: () => {
    null;
  },
});

export const PlayerContext = createContext<PlayerContextType>({
  audioRef: { current: null },
  seekBg: { current: null },
  seekBar: { current: null },
  volumeBg: { current: null },
  volumeBar: { current: null },
  queue: [],
  setQueue: () => {
    null;
  },
  currentPlayingIndex: 0,
  // setCurrentPlayingIndex: () => {
  //   null;
  // },
  getCurrentTrack: () => {
    return undefined;
  },
  isPlaying: false,
  setIsPlaying: () => {
    null;
  },
  time: {
    currentTime: {
      minute: 0,
      second: 0,
    },
    totalTime: {
      minute: 0,
      second: 0,
    },
  },
  setTime: () => {
    null;
  },
  rightBarDisplay: '',
  setRightBarDisplay: () => {
    null;
  },
  playlists: [],
  setPlaylists: () => {
    null;
  },
  advertisementPath: null,
  play: () => {
    null;
  },
  pause: () => {
    null;
  },
  goPrevious: () => {
    null;
  },
  fastForward: () => {
    null;
  },
  seekSong: () => {
    null;
  },
  seekVolume: () => {
    null;
  },
  fetchPlaylists: () => {
    null;
  },
});

const PlayerContextProvider = (props: PropsWithChildren) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const seekBg = useRef<HTMLDivElement>(null);
  const seekBar = useRef<HTMLHRElement>(null);
  const volumeBg = useRef<HTMLDivElement>(null);
  const volumeBar = useRef<HTMLHRElement>(null);

  const [queue, setQueue] = useState<Track[]>([]);
  const [currentPlayingIndex, setCurrentPlayingIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState<TrackTime>({
    currentTime: {
      minute: 0,
      second: 0,
    },
    totalTime: {
      minute: 0,
      second: 0,
    },
  });
  const [rightBarDisplay, setRightBarDisplay] = useState<
    '' | 'Song Detail' | 'Queue'
  >('Song Detail');
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [advertisementPath, setAdvertisementPath] = useState<string | null>(
    null,
  );

  const getCurrentTrack = () => {
    return queue[currentPlayingIndex];
  };

  const play = useCallback(() => {
    if (queue.length > 0) {
      void audioRef.current?.play();
      setIsPlaying(true);
    }
  }, [queue.length]);

  const handleTrackChange = useCallback(
    (trackId: number) => {
      axios
        .post<WebResponse<string>>(
          `${apiURL}/handle-track-change`,
          {
            trackId,
          },
          {
            withCredentials: true,
          },
        )
        .then((res) => {
          if (res.data.data) {
            setAdvertisementPath(res.data.data);
          }

          setTimeout(() => {
            play();
          });
        })
        .catch((err: unknown) => {
          console.error(err);
        });
    },
    [play],
  );

  const pause = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
  };

  const goPrevious = () => {
    if (advertisementPath) return;
    if (currentPlayingIndex <= 0 && audioRef.current) {
      audioRef.current.currentTime = 0;
    } else {
      setCurrentPlayingIndex((prev) => prev - 1);
    }

    setTimeout(() => {
      play();
    });
  };

  const fastForward = useCallback(() => {
    if (advertisementPath) return;
    if (queue.length <= 1) return;
    if (currentPlayingIndex >= queue.length - 1) {
      handleTrackChange(queue[0].id);
      setCurrentPlayingIndex(0);
    } else {
      setCurrentPlayingIndex((prev) => {
        handleTrackChange(queue[prev + 1].id);
        return prev + 1;
      });
    }
  }, [currentPlayingIndex, advertisementPath, handleTrackChange, queue]);

  const seekSong = (e: React.MouseEvent) => {
    if (!audioRef.current) return;
    if (advertisementPath) return;

    audioRef.current.currentTime =
      (e.nativeEvent.offsetX / (seekBg.current?.offsetWidth ?? 1)) *
      audioRef.current.duration;
  };

  const seekVolume = (e: React.MouseEvent) => {
    if (!audioRef.current) return;

    audioRef.current.volume =
      e.nativeEvent.offsetX / (volumeBg.current?.offsetWidth ?? 1);
  };

  const fetchPlaylists = useCallback(() => {
    axios
      .get<WebResponse<Playlist[]>>(`${apiURL}/get-user-playlists`, {
        withCredentials: true,
      })
      .then((res) => {
        setPlaylists(res.data.data ?? []);
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, []);

  useEffect(() => {
    fetchPlaylists();
  }, [fetchPlaylists]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.ontimeupdate = () => {
      const currentTime = audioRef.current?.currentTime ?? 0;
      const duration = audioRef.current?.duration ?? 0;
      if (seekBar.current) {
        seekBar.current.style.width =
          ((currentTime / duration) * 100).toString() + '%';
      }

      setTime({
        currentTime: {
          minute: Math.floor(currentTime / 60),
          second: Math.floor(currentTime % 60),
        },
        totalTime: {
          minute: Math.floor(duration / 60),
          second: Math.floor(duration % 60),
        },
      });
    };

    if (!volumeBar.current) return;
    volumeBar.current.style.width =
      (audioRef.current.volume * 100).toString() + '%';

    audioRef.current.onvolumechange = () => {
      const volume = audioRef.current?.volume ?? 1;
      if (volumeBar.current) {
        volumeBar.current.style.width = (volume * 100).toString() + '%';
      }
    };

    audioRef.current.onended = () => {
      if (advertisementPath) {
        setAdvertisementPath(null);
        // finish ad, reset song count and add listen count to current song
        axios
          .post<WebResponse<null>>(
            `${apiURL}/finish-ad`,
            {
              trackId: queue[currentPlayingIndex].id,
            },
            { withCredentials: true },
          )
          .then()
          .catch((err: unknown) => {
            console.error(err);
          });

        setTimeout(() => {
          play();
        });
      } else {
        fastForward();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioRef, fastForward]);

  useEffect(() => {
    setCurrentPlayingIndex(0);
    if (queue.length > 0) {
      handleTrackChange(queue[0].id);
    }
  }, [handleTrackChange, queue]);

  const value: PlayerContextType = {
    audioRef,
    seekBg,
    seekBar,
    volumeBg,
    volumeBar,
    queue,
    setQueue,
    currentPlayingIndex,
    // setCurrentPlayingIndex,
    isPlaying,
    setIsPlaying,
    time,
    setTime,
    rightBarDisplay,
    setRightBarDisplay,
    playlists,
    setPlaylists,
    advertisementPath,
    getCurrentTrack,
    play,
    pause,
    goPrevious,
    fastForward,
    seekSong,
    seekVolume,
    fetchPlaylists,
  };

  return (
    <PlayerContext.Provider value={value}>
      {props.children}
      <audio
        preload="auto"
        src={
          advertisementPath
            ? `${apiURL}/${encodeURIComponent(cleanPath(advertisementPath))}`
            : queue[currentPlayingIndex]
              ? getFileLinkInStorage(queue[currentPlayingIndex].audioPath)
              : ''
        }
        ref={audioRef}
      ></audio>
    </PlayerContext.Provider>
  );
};

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgottenAccountPage /> },
  { path: '/activate/:token', element: <AccountActivationPage /> },
  { path: '/reset-password/:token', element: <ResetPasswordPage /> },
  { path: '/artist-verification', element: <ArtistVerificationPage /> },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/search', element: <SearchPage /> },
      { path: '/your-posts', element: <YourPostsPage /> },
      { path: '/create-music', element: <CreateMusicPage /> },
      { path: '/album/:albumId', element: <AlbumPage /> },
      { path: '/track/:trackId', element: <TrackPage /> },
      { path: '/playlist/:playlistId', element: <PlaylistPage /> },
      { path: '/profile/:username', element: <ProfilePage /> },
      { path: '/show-more', element: <ShowMorePage /> },
    ],
  },
  {
    path: '/account',
    element: <AccountPageLayout />,
    children: [
      { path: '/account', element: <AccountSettingsPage /> },
      { path: '/account/edit-profile', element: <EditProfilePage /> },
      { path: '/account/get-verified', element: <GetVerifiedPage /> },
      {
        path: '/account/notification-settings',
        element: <NotificationSettingsPage />,
      },
    ],
  },
]);

function App() {
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const timerRef = useRef<number | null>(null);

  const clearExistingTimeout = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  const displayError = (message: string) => {
    clearExistingTimeout();

    setIsSuccess(false);
    setIsError(true);
    setMessage(message);

    timerRef.current = setTimeout(() => {
      setIsError(false);
    }, 5000);
  };

  const displaySuccess = (message: string) => {
    clearExistingTimeout();

    setIsError(false);
    setIsSuccess(true);
    setMessage(message);
    timerRef.current = setTimeout(() => {
      setIsSuccess(false);
    }, 5000);
  };

  return (
    <MessageContext.Provider
      value={{ displayError: displayError, displaySuccess: displaySuccess }}
    >
      <PlayerContextProvider>
        <RouterProvider router={router} />
        {isError && <ErrorPopup message={message} />}
        {isSuccess && <SuccessPopup message={message} />}
      </PlayerContextProvider>
    </MessageContext.Provider>
  );
}

export default App;
