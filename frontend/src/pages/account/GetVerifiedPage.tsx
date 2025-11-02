import '../../styles/account/getVerifiedPage.css';

import axios from 'axios';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { CiCamera } from 'react-icons/ci';
import { IoChevronBack } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';

import { MessageContext } from '../../App';
import { apiURL, cleanPath } from '../../utils';

function GetVerifiedPage() {
  const [user, setUser] = useState<User | null>(null);

  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [aboutMe, setAboutMe] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();
  const { displayError, displaySuccess } = useContext(MessageContext);

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (!res.data.data) {
          navigate('/login');
        } else {
          const currUser = res.data.data;
          if (currUser.dob) {
            currUser.dob = new Date(currUser.dob);
          }
          setUser(currUser);
          setImageUrl(
            currUser.bannerPath
              ? `${apiURL}/${cleanPath(currUser.bannerPath)}`
              : null,
          );
          setAboutMe(currUser.aboutMe ?? '');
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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!uploadedImage || !aboutMe) {
      displayError('Please fill the banner and about');
      return;
    }

    const formData = new FormData();
    formData.append('image', uploadedImage);
    formData.append('about', aboutMe);

    axios
      .post(`${apiURL}/get-verified`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,
      })
      .then(() => {
        displaySuccess('Success');
        navigate('/account');
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  };

  return (
    <div className="m-1 flex grow justify-center p-1">
      <div className="get-verified-page-container">
        <IoChevronBack
          className="get-verified-back-button"
          onClick={() => {
            navigate(-1);
          }}
        />
        <h1 className="my-1">Get Verified</h1>
        <form className="mt-1 flex gap-1" onSubmit={handleSubmit}>
          <div
            className="get-verified-banner-picture flex-column align-center justify-center gap-1 p-1"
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
                <CiCamera />
                <p>Upload Banner Image</p>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  ref={fileInputRef}
                  onChange={handleUploadImage}
                  disabled={
                    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
                    user?.isArtist ||
                    (user?.aboutMe != null && user.bannerPath != null)
                  }
                />
              </>
            )}
          </div>
          <div className={'get-verified-right-form' + ' grow flex-column'}>
            <div className="flex-column">
              <label className="get-verified-role" htmlFor="role">
                Current Role
              </label>
              <p id="role">{user?.isArtist ? 'Verified Artist' : 'Listener'}</p>
            </div>
            <div className="flex-column mt-1">
              <label htmlFor="about">About You</label>
              <textarea
                id="about"
                className="get-verified-textbox"
                maxLength={1000}
                placeholder="About"
                value={aboutMe}
                onChange={(e) => {
                  setAboutMe(e.target.value);
                }}
                disabled={
                  // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
                  user?.isArtist ||
                  (user?.aboutMe != null && user.bannerPath != null)
                }
              ></textarea>
            </div>
            <div className="align-center mt-1 flex gap-1 self-end">
              {user?.isArtist ? (
                <p className="c-green">You are already an artist</p>
              ) : user?.aboutMe && user.bannerPath ? (
                <p className="c-green">You already requested to be verified</p>
              ) : (
                <>
                  <button
                    className={'get-verified-cancel-button' + ' bold'}
                    type="button"
                    onClick={() => {
                      navigate(-1);
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    className={'get-verified-submit-button' + ' bold'}
                    type="submit"
                  >
                    Get Verified
                  </button>
                </>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GetVerifiedPage;
