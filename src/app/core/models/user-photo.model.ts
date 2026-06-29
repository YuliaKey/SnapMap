export interface UserPhoto {
  filepath: string;
  webviewPath: string;
  purchased: boolean;
  liked: boolean;
  capturedAt: string;
  latitude?: number;
  longitude?: number;
  location?: string;
}
