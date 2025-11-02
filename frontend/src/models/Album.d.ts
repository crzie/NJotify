interface Album {
  id: number;
  name: string;
  imagePath: string;
  owner: User;
  tracks: Track[];
  createdAt: Date;
}
