import { Component, inject, AfterViewInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner,
  IonModal, IonButtons, IonButton, IonGrid, IonRow, IonCol,
} from '@ionic/angular/standalone';
import { GeolocationService } from '../../core/services/geolocation.service';
import { MapService } from '../../core/services/map.service';
import { PhotoService } from '../../core/services/photo.service';
import { UserPhoto } from '../../core/models/user-photo.model';

@Component({
  selector: 'app-map',
  templateUrl: 'map.page.html',
  styleUrls: ['map.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner,
    IonModal, IonButtons, IonButton, IonGrid, IonRow, IonCol,
  ],
})
export class MapPage implements AfterViewInit {
  private geolocationService = inject(GeolocationService);
  mapService = inject(MapService);
  photoService = inject(PhotoService);

  mapLoaded = false;
  selectedPhoto: UserPhoto | null = null;
  clusterPhotos: UserPhoto[] = [];
  showPhotoModal = false;
  showClusterModal = false;

  async ngAfterViewInit() {
    const position = await this.geolocationService.getCurrentPosition();
    const pos = position ?? { lat: 48.8566, lng: 2.3522 };
    await this.mapService.initMap('map', pos.lat, pos.lng);
    this.mapLoaded = true;

    await this.photoService.loadSaved();
    this.refreshMarkers();

    this.mapService.map?.on('click', () => this.mapService.clearSpiderMarkers());
  }

  refreshMarkers() {
    this.mapService.displayPhotosOnMap(
      this.photoService.photos,
      (photo) => { this.selectedPhoto = photo; this.showPhotoModal = true; },
      (photos, lat, lng) => {
        this.mapService.showSpider(photos, lat, lng, (photo) => {
          this.selectedPhoto = photo;
          this.showPhotoModal = true;
        });
      },
      (photos) => { this.clusterPhotos = photos; this.showClusterModal = true; }
    );
  }

  openFromCluster(photo: UserPhoto) {
    this.showClusterModal = false;
    setTimeout(() => {
      this.selectedPhoto = photo;
      this.showPhotoModal = true;
    }, 300);
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  formatCoords(lat?: number, lng?: number): string {
    if (lat == null || lng == null) return 'Localisation inconnue';
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}
