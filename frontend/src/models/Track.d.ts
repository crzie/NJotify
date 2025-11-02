interface Track {
  id: number;
  name: string;
  listenCount: number;
  audioPath: string;
  duration: number;
  album: Album;
}
