import React from 'react';

interface Props {
  message: string;
}

function ErrorPopup({ message }: Props) {
  return (
    <div
      style={{
        position: 'fixed',
        top: 70,
        width: '60vw',
        left: '50%',
        backgroundColor: 'rgb(225, 87, 109)',
        transform: 'translateX(-50%)',
        padding: '0.7rem 1rem',
        zIndex: 2,
      }}
    >
      <p style={{ color: 'darkred' }}>{message}</p>
    </div>
  );
}

export default ErrorPopup;
