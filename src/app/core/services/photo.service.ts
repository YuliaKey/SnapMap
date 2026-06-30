import { Injectable } from '@angular/core';
import { Camera, MediaResult } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { UserPhoto } from '../models/user-photo.model';

@Injectable({ providedIn: 'root' })
export class PhotoService {
  public photos: UserPhoto[] = [];
  private readonly PHOTO_STORAGE = 'photos';

  public async takePhoto(position?: { lat: number; lng: number }): Promise<void> {
    const result = await Camera.takePhoto({ quality: 100 });
    const savedPhoto = await this.savePhoto(result, position);
    this.photos.unshift(savedPhoto);
    await this.persist();
  }

  public async deletePhoto(filepath: string): Promise<void> {
    try {
      await Filesystem.deleteFile({ path: filepath, directory: Directory.Data });
    } catch {}
    this.photos = this.photos.filter((p) => p.filepath !== filepath);
    await this.persist();
  }

  public async toggleLike(filepath: string): Promise<void> {
    const photo = this.photos.find((p) => p.filepath === filepath);
    if (photo) {
      photo.liked = !photo.liked;
      await this.persist();
    }
  }

  public async markAsPurchased(filepath: string): Promise<void> {
    const photo = this.photos.find((p) => p.filepath === filepath);
    if (photo) {
      photo.purchased = true;
      await this.persist();
    }
  }

  public async loadSaved(): Promise<void> {
    const { value } = await Preferences.get({ key: this.PHOTO_STORAGE });
    const stored = (value ? JSON.parse(value) : []) as UserPhoto[];

    const loaded: UserPhoto[] = [];
    for (const photo of stored) {
      try {
        const file = await Filesystem.readFile({ path: photo.filepath, directory: Directory.Data });
        photo.webviewPath = `data:image/jpeg;base64,${file.data}`;
        loaded.push(photo);
      } catch {
        // fichier disparu, on ignore
      }
    }
    this.photos = loaded;
  }

  private async savePhoto(
    cameraPhoto: MediaResult,
    position?: { lat: number; lng: number }
  ): Promise<UserPhoto> {
    const base64Data = await this.readAsBase64(cameraPhoto);
    const fileName = `${new Date().getTime()}.jpeg`;
    await Filesystem.writeFile({ path: fileName, data: base64Data, directory: Directory.Data });
    return {
      filepath: fileName,
      webviewPath: base64Data,
      purchased: false,
      liked: false,
      capturedAt: new Date().toISOString(),
      latitude: position?.lat,
      longitude: position?.lng,
    };
  }

  private async readAsBase64(cameraPhoto: MediaResult): Promise<string> {
    const response = await fetch(cameraPhoto.webPath!);
    const blob = await response.blob();
    return await this.convertBlobToBase64(blob) as string;
  }

  private convertBlobToBase64 = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });

  private async persist(): Promise<void> {
    await Preferences.set({ key: this.PHOTO_STORAGE, value: JSON.stringify(this.photos) });
  }
}
