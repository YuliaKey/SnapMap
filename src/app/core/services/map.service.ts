import { Injectable } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { environment } from 'src/environments/environment';
import { UserPhoto } from '../models/user-photo.model';

@Injectable({ providedIn: 'root' })
export class MapService {
  map: mapboxgl.Map | undefined;
  private readonly style = 'mapbox://styles/mapbox/streets-v11';
  private photoMarkers: mapboxgl.Marker[] = [];
  private spiderMarkers: mapboxgl.Marker[] = [];

  initMap(container: string, lat: number, lng: number): Promise<void> {
    return new Promise((resolve) => {
      this.map = new mapboxgl.Map({
        accessToken: environment.mapBox.accessToken,
        container,
        style: this.style,
        zoom: 13,
        center: [lng, lat],
      });
      this.map.once('load', () => {
        this.addMarker(lng, lat);
        resolve();
      });
      this.map.on('error', (e) => console.warn('[Map] error:', e.error?.message));
    });
  }

  addMarker(lng: number, lat: number): void {
    new mapboxgl.Marker({ color: '#810adc' })
      .setLngLat([lng, lat])
      .addTo(this.map!);
  }

  displayPhotosOnMap(
    photos: UserPhoto[],
    onPhotoClick: (photo: UserPhoto) => void,
    onClusterExpand: (photos: UserPhoto[], lat: number, lng: number) => void,
    onClusterModal: (photos: UserPhoto[]) => void
  ): void {
    this.clearPhotoMarkers();
    const geoPhotos = photos.filter((p) => p.latitude != null && p.longitude != null);
    const groups = this.groupPhotos(geoPhotos);

    for (const group of groups) {
      const lat = group[0].latitude!;
      const lng = group[0].longitude!;
      const el = group.length === 1
        ? this.createSingleMarkerEl(group[0])
        : this.createClusterEl(group);

      if (group.length === 1) {
        el.addEventListener('click', (e) => { e.stopPropagation(); onPhotoClick(group[0]); });
      } else {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          if (group.length <= 5) {
            onClusterExpand(group, lat, lng);
          } else {
            onClusterModal(group);
          }
        });
      }

      const marker = new mapboxgl.Marker({ element: el, anchor: 'center' })
        .setLngLat([lng, lat])
        .addTo(this.map!);
      this.photoMarkers.push(marker);
    }
  }

  showSpider(
    photos: UserPhoto[],
    lat: number,
    lng: number,
    onPhotoClick: (photo: UserPhoto) => void
  ): void {
    this.clearSpiderMarkers();
    const center = this.map!.project([lng, lat]);
    const RADIUS = 80;

    photos.forEach((photo, i) => {
      const angle = (2 * Math.PI * i) / photos.length - Math.PI / 2;
      const x = center.x + RADIUS * Math.cos(angle);
      const y = center.y + RADIUS * Math.sin(angle);
      const pos = this.map!.unproject([x, y]);

      const el = this.createSingleMarkerEl(photo, true);
      el.addEventListener('click', (e) => { e.stopPropagation(); onPhotoClick(photo); });

      const marker = new mapboxgl.Marker({ element: el, anchor: 'center' })
        .setLngLat([pos.lng, pos.lat])
        .addTo(this.map!);
      this.spiderMarkers.push(marker);
    });
  }

  clearSpiderMarkers(): void {
    this.spiderMarkers.forEach((m) => m.remove());
    this.spiderMarkers = [];
  }

  clearPhotoMarkers(): void {
    this.clearSpiderMarkers();
    this.photoMarkers.forEach((m) => m.remove());
    this.photoMarkers = [];
  }

  private createSingleMarkerEl(photo: UserPhoto, small = false): HTMLElement {
    const size = small ? '44px' : '58px';
    const el = document.createElement('div');
    el.style.cssText = [
      `width:${size}`, `height:${size}`,
      'border-radius:50%', 'overflow:hidden',
      'border:3px solid white',
      'box-shadow:0 2px 8px rgba(0,0,0,0.5)',
      'cursor:pointer', 'background:#810adc',
    ].join(';');
    const img = document.createElement('img');
    img.src = photo.webviewPath;
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
    el.appendChild(img);
    return el;
  }

  private createClusterEl(photos: UserPhoto[]): HTMLElement {
    const count = photos.length;
    const el = document.createElement('div');
    el.style.cssText = 'position:relative;width:64px;height:64px;border-radius:50%;cursor:pointer;';

    const imgContainer = document.createElement('div');
    imgContainer.style.cssText = [
      'width:64px', 'height:64px', 'border-radius:50%',
      'overflow:hidden', 'border:3px solid white',
      'box-shadow:0 2px 8px rgba(0,0,0,0.5)',
    ].join(';');
    const img = document.createElement('img');
    img.src = photos[0].webviewPath;
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
    imgContainer.appendChild(img);

    const badge = document.createElement('div');
    badge.innerText = count > 99 ? '99+' : String(count);
    badge.style.cssText = [
      'position:absolute', 'top:-4px', 'right:-4px',
      'background:#810adc', 'color:white',
      'font-size:10px', 'font-weight:bold',
      'border-radius:12px', 'padding:2px 6px',
      'border:2px solid white', 'min-width:20px', 'text-align:center',
    ].join(';');

    el.appendChild(imgContainer);
    el.appendChild(badge);
    return el;
  }

  private groupPhotos(photos: UserPhoto[]): UserPhoto[][] {
    const THRESHOLD = 0.001;
    const groups: UserPhoto[][] = [];
    const assigned = new Set<string>();

    for (const photo of photos) {
      if (assigned.has(photo.filepath)) continue;
      assigned.add(photo.filepath);
      const group = [photo];

      for (const other of photos) {
        if (assigned.has(other.filepath)) continue;
        const dlat = Math.abs((photo.latitude ?? 0) - (other.latitude ?? 0));
        const dlng = Math.abs((photo.longitude ?? 0) - (other.longitude ?? 0));
        if (dlat < THRESHOLD && dlng < THRESHOLD) {
          group.push(other);
          assigned.add(other.filepath);
        }
      }
      groups.push(group);
    }
    return groups;
  }
}
