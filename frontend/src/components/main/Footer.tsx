import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  const style = {
    textDecoration: 'none',
    marginTop: '0.5rem',
    color: 'rgb(160, 160, 160)',
  };

  return (
    <div className="flex gap-1 p-1">
      <div className="flex-column p-1">
        <p className="bold">Spotify</p>
        <Link
          to="https://www.spotify.com/id-id/about-us/contact/"
          style={style}
        >
          About
        </Link>
        <Link to="https://www.lifeatspotify.com/" style={style}>
          Jobs
        </Link>
        <Link to="https://newsroom.spotify.com/" style={style}>
          For the Record
        </Link>
        <Link to="https://support.spotify.com/id-id/" style={style}>
          Support
        </Link>
        <Link to="https://www.spotify.com/id-id/free/" style={style}>
          Free Mobile App
        </Link>
      </div>
    </div>
  );
}

export default Footer;
