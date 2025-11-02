interface ConfirmationProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmationPrompt({
  message,
  onConfirm,
  onCancel,
}: ConfirmationProps) {
  const pageStyle: React.CSSProperties = {
    position: 'fixed',
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 1,
    top: 0,
    left: 0,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  };

  return (
    <div style={pageStyle}>
      <div
        style={{
          backgroundColor: 'rgb(37, 37, 37)',
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.4rem',
        }}
      >
        <p>{message}</p>
        <div className="align-center flex gap-1 self-end">
          <button
            type="button"
            style={{
              color: 'black',
              backgroundColor: 'var(--green)',
              padding: '0.6rem 2rem',
              borderRadius: '2rem',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
            onClick={onConfirm}
          >
            Yes
          </button>
          <button
            type="button"
            style={{
              background: 'var(--red)',
              padding: '0.6rem 2rem',
              borderRadius: '2rem',
              fontWeight: 'bold',
              color: 'rgb(212, 212, 212)',
              cursor: 'pointer',
            }}
            onClick={onCancel}
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationPrompt;
