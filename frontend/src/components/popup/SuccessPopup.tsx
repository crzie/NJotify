import React from 'react';

interface Props {
  message: string;
}

function SuccessPopup({ message }: Props) {
  return (
    <div
      style={{
        position: 'fixed',
        top: 70,
        width: '60vw',
        left: '50%',
        backgroundColor: 'var(--green)',
        transform: 'translateX(-50%)',
        padding: '0.7rem 1rem',
        zIndex: 2,
      }}
    >
      <p style={{ color: 'darkgreen' }}>{message}</p>
    </div>
  );
}

export default SuccessPopup;
