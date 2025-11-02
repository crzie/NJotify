const apiURL = import.meta.env.VITE_API_URL as string;

const cleanPath = (path: string) => {
  return path.trim().replace(/\\/g, '/');
};

const truncateText = (text: string, length: number) => {
  return text.length > length ? text.substring(0, length) + '...' : text;
};

const getFileLinkInStorage = (path: string | undefined) => {
  return path ? `${apiURL}/${cleanPath(path)}` : '';
};

export { apiURL, cleanPath, getFileLinkInStorage, truncateText };
