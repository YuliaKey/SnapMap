import { Component, inject, AfterViewInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner,
  IonModal, IonButtons, IonButton, IonGrid, IonRow, IonCol,
} from '@ionic/angular/standalone';
import { GeolocationService } from '../../core/services/geolocation.service';
import { GeocodingService } from '../../core/services/geocoding.service';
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
  private geocodingService = inject(GeocodingService);
  mapService = inject(MapService);
  photoService = inject(PhotoService);

  mapLoaded = false;
  selectedPhoto: UserPhoto | null = null;
  selectedPhotoLocation = '';
  clusterPhotos: UserPhoto[] = [];
  showPhotoModal = false;
  showClusterModal = false;

  async ngAfterViewInit() {
    const defaultPos = { lat: 48.8566, lng: 2.3522 };
    try {
      await this.mapService.initMap('map', defaultPos.lat, defaultPos.lng);
    } catch (e) {
      console.error('[Map] init failed:', e);
    }

    const positionPromise = this.geolocationService.getCurrentPosition();
    const timeout = new Promise<null>(resolve => setTimeout(() => resolve(null), 5000));
    const position = await Promise.race([positionPromise, timeout]);

    if (position) {
      this.mapService.map?.setCenter([position.lng, position.lat]);
    } else {
      positionPromise.then(pos => {
        if (pos) this.mapService.map?.setCenter([pos.lng, pos.lat]);
      });
    }

    this.mapLoaded = true;
    setTimeout(() => this.mapService.map?.resize(), 100);

    await this.photoService.loadSaved();
    this.refreshMarkers();
    this.mapService.map?.on('click', () => this.mapService.clearSpiderMarkers());
  }

  refreshMarkers() {
    this.mapService.displayPhotosOnMap(
      this.photoService.photos,
      (photo) => this.openPhoto(photo),
      (photos, lat, lng) => {
        this.mapService.showSpider(photos, lat, lng, (photo) => this.openPhoto(photo));
      },
      (photos) => { this.clusterPhotos = photos; this.showClusterModal = true; }
    );
  }

  openPhoto(photo: UserPhoto) {
    this.selectedPhoto = photo;
    this.selectedPhotoLocation = photo.location ?? '';
    this.showPhotoModal = true;
    if (!photo.location && photo.latitude != null && photo.longitude != null) {
      this.selectedPhotoLocation = 'Chargement...';
      this.geocodingService.reverseGeocode(photo.latitude, photo.longitude).then(loc => {
        photo.location = loc;
        this.selectedPhotoLocation = loc;
      });
    } else if (!photo.location) {
      this.selectedPhotoLocation = 'Localisation inconnue';
    }
  }

  openFromCluster(photo: UserPhoto) {
    this.showClusterModal = false;
    setTimeout(() => this.openPhoto(photo), 300);
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}
