interface User {
  id: number;
  username: string;
  email: string;
  gender: string | null;
  dob: Date | null;
  country: string | null;
  isArtist: boolean;
  imagePath: string | null;
  bannerPath: string | null;
  aboutMe: string | null;
  artistNotification: string;
  followerNotification: string;
  albums: Album[];
  playlists: Playlist[];
  popularTracks: Track[];
}
