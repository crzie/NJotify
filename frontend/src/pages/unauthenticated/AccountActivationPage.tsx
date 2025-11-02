import axios from 'axios';
import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { apiURL } from '../../utils';

function AccountActivationPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get<WebResponse<User>>(`${apiURL}/get-auth`, {
        withCredentials: true,
      })
      .then((res) => {
        if (res.data.data) {
          navigate('/');
        } else {
          // If guest
          axios
            .post(`${apiURL}/activate`, {
              token: token,
            })
            .then((_) => {
              navigate('/login');
            })
            .catch((err: unknown) => {
              console.error(err);
            });
        }
      })
      .catch((err: unknown) => {
        console.error(err);
      });
  }, [navigate, token]);

  return <></>;
}

export default AccountActivationPage;
