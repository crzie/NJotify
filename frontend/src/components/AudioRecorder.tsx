import React, { useRef, useState } from 'react';

interface AudioRecorderProps {
  onTranscription: (transcription: string) => void;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onTranscription }) => {
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  // const [transcription, setTranscription] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = () => {
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (event) => {
          setAudioBlob(event.data);
        };
        mediaRecorder.start();
        setTimeout(() => {
          mediaRecorder.stop();
        }, 5000); // Record for 5 seconds
      })
      .catch((error: unknown) => {
        console.error('Error accessing microphone:', error);
      });
  };

  const uploadAudio = () => {
    if (audioBlob) {
      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.flac');
      fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData,
      })
        .then((response) => response.json())
        .then((data) => {
          console.log('Transcription:', data);
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
          onTranscription(data.transcription); // Assuming 'data.transcription' contains the transcription result
        })
        .catch((error: unknown) => {
          console.error('Error uploading audio:', error);
        });
    }
  };

  const playAudio = () => {
    if (audioBlob && audioRef.current) {
      const audioURL = URL.createObjectURL(audioBlob);
      audioRef.current.src = audioURL;
      void audioRef.current.play();
    }
  };

  return (
    <div>
      <button onClick={startRecording} style={{ color: 'white' }}>
        Start Recording
      </button>
      <button
        onClick={uploadAudio}
        disabled={!audioBlob}
        style={{ color: 'white' }}
      >
        Upload Audio
      </button>
      <button
        onClick={playAudio}
        disabled={!audioBlob}
        style={{ color: 'white' }}
      >
        Play Audio
      </button>
      <audio ref={audioRef} controls style={{ display: 'none' }} />
      {/* {transcription && (
        <div>
          <h3>Transcription Result:</h3>
          <p>{transcription}</p>
        </div>
      )} */}
    </div>
  );
};

export default AudioRecorder;
