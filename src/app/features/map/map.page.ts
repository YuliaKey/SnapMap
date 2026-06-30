import { Component, inject, AfterViewInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner,
} from '@ionic/angular/standalone';
import { GeolocationService } from '../../core/services/geolocation.service';
import { MapService } from '../../core/services/map.service';

@Component({
  selector: 'app-map',
  templateUrl: 'map.page.html',
  styleUrls: ['map.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner],
})
export class MapPage implements AfterViewInit {
  private geolocationService = inject(GeolocationService);
  private mapService = inject(MapService);
  protected mapLoaded = false;

  ngAfterViewInit() {
    this.geolocationService.getCurrentPosition().then(async (position) => {
      const pos = position ?? { lat: 48.8566, lng: 2.3522 };
      await this.mapService.initMap('map', pos.lat, pos.lng);
      this.mapLoaded = true;
    });
  }
}
