import '../../styles/main/createMusicPage.css';

import axios from 'axios';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { AiFillMinusCircle, AiFillPlusCircle } from 'react-icons/ai';
import { CiCamera } from 'react-icons/ci';
import { FaChevronDown } from 'react-icons/fa';
import { SlMusicToneAlt } from 'react-icons/sl';
import { useNavigate } from 'react-router-dom';

import { MessageContext } from '../../App';
import { apiURL } from '../../utils';

interface InputTrack {
  key: number;
  name: string;
  audioFile: File | null;
  audioName: string | null;
}

function CreateMusicPage() {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [inputtedTracks, setInputtedTracks] = useState<InputTrack[]>([
    {
      key: 1,
      name: '',
      audioFile: null,
      audioName: null,
    },
  ]);
  const [title, setTitle] = useState('');

  const { displayError, displaySuccess } = useContext(MessageContext);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!res.data.data?.isArtist) {
          navigate('/login');
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate]);

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (files && files.length > 0) {
      const file = files[0];

      setUploadedImage(file);

      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const fileContent: ArrayBuffer | string = e.target.result;
          setImageUrl(fileContent as string);
        }
      };

      reader.onerror = (e) => {
        console.error(e);
      };

      reader.readAsDataURL(file);
    }
  };

  const getAlbumType = () => {
    if (inputtedTracks.length > 6) {
      return 'Album';
    } else if (inputtedTracks.length >= 4) {
      return 'Ep';
    } else if (inputtedTracks.length >= 1) {
      return 'Single';
    }
    return 'Unknown';
  };

  const handleTrackNameChange = (key: number, newName: string) => {
    setInputtedTracks((prev) =>
      prev.map((track) =>
        track.key === key ? { ...track, name: newName } : track,
      ),
    );
  };

  const handleTrackAudioChange = (
    key: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = e.target.files;

    if (files && files.length > 0) {
      const file = files[0];

      setInputtedTracks((prev) =>
        prev.map((track) =>
          track.key == key
            ? { ...track, audioFile: file, audioName: file.name }
            : track,
        ),
      );
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!uploadedImage || !title) {
      displayError('Please insert the image and title');
      return;
    }

    const formData = new FormData();

    formData.append('albumImage', uploadedImage);
    formData.append('albumName', title);

    for (const track of inputtedTracks) {
      if (!track.name || !track.audioFile) {
        displayError('Please insert name and audio file for every track');
        return;
      }

      formData.append('trackName', track.name);
      formData.append('audioFile', track.audioFile);
    }

    axios
      .post(`${apiURL}/create-album`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      })
      .then(() => {
        displaySuccess('Create Music Success');
        navigate('/your-posts');
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  return (
    <div>
      <div className="create-music-top">
        <h1 className="create-music-title">Create New Music</h1>
      </div>
      <form className="create-music-form-container" onSubmit={handleSubmit}>
        <div
          className="create-music-album-picture flex-column align-center justify-center gap-1 p-1"
          onClick={() => {
            fileInputRef.current?.click();
          }}
          style={{
            backgroundImage: imageUrl ? `url(${imageUrl})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {!imageUrl && (
            <>
              <CiCamera fontSize="4rem" />
              <p>Upload Album Image</p>
              <input
                type="file"
                accept="image/*"
                hidden
                ref={fileInputRef}
                onChange={handleUploadImage}
              />
            </>
          )}
        </div>
        <div className="flex-column grow">
          <div className="gap-half flex">
            <div className="flex-column grow">
              <label htmlFor="title">Title</label>
              <input
                className="create-music-textbox"
                id="title"
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                }}
              />
            </div>
            <div className="flex-column">
              <label>Album Type</label>
              <div className="create-music-textbox align-center flex justify-between">
                <p style={{ color: 'gray' }}>{getAlbumType()}</p>
                <FaChevronDown />
              </div>
            </div>
          </div>
          <div className="flex-column mt-1 gap-1">
            <p>Tracks</p>
            {inputtedTracks.map((inputTrack) => (
              // <TrackInputItem key={inputTrack.key} track={inputTrack} />
              <div key={inputTrack.key} className="align-center gap-half flex">
                <p>#{inputTrack.key}.</p>
                <input
                  className="create-music-textbox grow"
                  type="text"
                  placeholder={`Track #${inputTrack.key.toString()}`}
                  value={inputTrack.name}
                  onChange={(e) => {
                    handleTrackNameChange(inputTrack.key, e.target.value);
                  }}
                />
                <label className="align-center create-music-audio-upload flex justify-between">
                  <p className="create-music-file-name">
                    {inputTrack.audioName ?? 'Upload MP3'}
                  </p>
                  <SlMusicToneAlt />
                  <input
                    type="file"
                    hidden
                    accept="audio/mp3"
                    onChange={(e) => {
                      handleTrackAudioChange(inputTrack.key, e);
                    }}
                  />
                </label>
              </div>
            ))}
            <div className="align-center flex self-end">
              <AiFillMinusCircle
                fontSize="3rem"
                cursor="pointer"
                onClick={() => {
                  setInputtedTracks((prevTracks) => {
                    if (prevTracks.length > 1) {
                      const updatedTracks = prevTracks.slice(0, -1);
                      return updatedTracks;
                    }
                    return prevTracks;
                  });
                }}
              />
              <AiFillPlusCircle
                fontSize="3rem"
                cursor="pointer"
                onClick={() => {
                  setInputtedTracks((prevTracks) => [
                    ...prevTracks,
                    {
                      key: prevTracks.length + 1,
                      name: '',
                      audioFile: null,
                      audioName: null,
                    },
                  ]);
                }}
              />
            </div>
            <div className="mt-1 flex gap-1 self-end">
              <button
                className={'create-music-cancel-button' + ' bold'}
                type="button"
                onClick={() => {
                  navigate(-1);
                }}
              >
                Cancel
              </button>
              <button
                className={'create-music-submit-button' + ' bold'}
                type="submit"
              >
                Post Music
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CreateMusicPage;
