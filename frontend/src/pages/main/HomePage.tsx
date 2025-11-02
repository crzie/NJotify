import '../../styles/main/homePage.css';

import axios from 'axios';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// import AudioRecorder from '../components/AudioRecorder';
// import LeftBar from '../components/LeftBar';
// import RightBar from '../components/RightBar';
// import TopBar from '../components/TopBar';
import { apiURL } from '../../utils';

function HomePage() {
  const navigate = useNavigate();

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
  }, [navigate]);

  return <p>home</p>;
}

export default HomePage;
