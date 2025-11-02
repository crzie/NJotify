interface Playlist {
  id: number;
  name: string;
  description: string;
  owner: User;
  details: PlaylistDetail[];
}
