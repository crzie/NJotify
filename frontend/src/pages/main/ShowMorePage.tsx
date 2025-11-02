import axios from 'axios';
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { MessageContext } from '../../App';
import { apiURL } from '../../utils';

function ShowMorePage() {
  const [searchParams] = useSearchParams();

  const [type, setType] = useState<string>('');
  const [userId, setUserId] = useState<number>(-1);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    setUserId(+(searchParams.get('userId') ?? '0'));
    setType(searchParams.get('type') ?? '');
    setLoading(false);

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
  }, [searchParams, navigate]);

  if (loading) {
    return <></>;
  }

  return (
    <>
      {type === 'playlist' ? (
        <ShowMorePlaylists userId={userId} />
      ) : type === 'following' ? (
        <ShowMoreFollowings userId={userId} />
      ) : type === 'followers' ? (
        <ShowMoreFollowers userId={userId} />
      ) : type === 'history' ? (
        <ShowMoreHistory />
      ) : type === 'recommendation' ? (
        <ShowMoreRecommendation />
      ) : type === 'music' ? (
        <ShowMoreMusic />
      ) : (
        <InvalidType />
      )}
    </>
  );
}

interface Props {
  userId: number;
}

function ShowMorePlaylists({ userId }: Props) {
  return <>ShowMorePlaylist: {userId}</>;
}

function ShowMoreFollowings({ userId }: Props) {
  return <>ShowMoreFollowings: {userId}</>;
}

function ShowMoreFollowers({ userId }: Props) {
  return <>ShowMoreFollowers: {userId}</>;
}

function ShowMoreHistory() {
  return <>ShowMoreHistory</>;
}

function ShowMoreRecommendation() {
  return <>ShowMoreRecommendation</>;
}

function ShowMoreMusic() {
  return <>ShowMoreMusic</>;
}

function InvalidType() {
  const { displayError } = useContext(MessageContext);

  displayError('Invalid Type');

  return <></>;
}

export default ShowMorePage;
