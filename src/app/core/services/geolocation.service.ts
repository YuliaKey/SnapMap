import { Injectable } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';

@Injectable({ providedIn: 'root' })
export class GeolocationService {
  async checkPermission(): Promise<'granted' | 'denied' | 'prompt'> {
    try {
      const status = await Geolocation.checkPermissions();
      // Android can return 'coarseLocation' as granted even when 'location' is prompt
      if (status.location === 'granted' || (status as any).coarseLocation === 'granted') {
        return 'granted';
      }
      return status.location as 'granted' | 'denied' | 'prompt';
    } catch {
      return 'prompt';
    }
  }

  async requestPermission(): Promise<boolean> {
    try {
      const result = await Geolocation.requestPermissions();
      return result.location === 'granted' || (result as any).coarseLocation === 'granted';
    } catch {
      return false;
    }
  }

  async getCurrentPosition(): Promise<{ lat: number; lng: number } | null> {
    try {
      const position = await Geolocation.getCurrentPosition({
        timeout: 15000,
        enableHighAccuracy: true,
      });
      console.log('[Geolocation] position:', position.coords.latitude, position.coords.longitude);
      return { lat: position.coords.latitude, lng: position.coords.longitude };
    } catch (e) {
      console.warn('[Geolocation] failed:', e);
      return null;
    }
  }
}
