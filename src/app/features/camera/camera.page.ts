import { Component, inject, OnInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonGrid, IonRow, IonCol, IonImg,
  IonFab, IonFabButton, IonIcon,
  AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { camera, heart, heartOutline, trash } from 'ionicons/icons';
import { PhotoService } from '../../core/services/photo.service';
import { GeolocationService } from '../../core/services/geolocation.service';
import { UserPhoto } from '../../core/models/user-photo.model';

@Component({
  selector: 'app-camera',
  templateUrl: 'camera.page.html',
  styleUrls: ['camera.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonGrid, IonRow, IonCol, IonImg,
    IonFab, IonFabButton, IonIcon,
  ],
})
export class CameraPage implements OnInit {
  photoService = inject(PhotoService);
  private geolocationService = inject(GeolocationService);
  private alertCtrl = inject(AlertController);

  constructor() {
    addIcons({ camera, heart, heartOutline, trash });
  }

  async ngOnInit() {
    await this.photoService.loadSaved();
  }

  async takePhoto() {
    const position = await this.geolocationService.getCurrentPosition();
    await this.photoService.takePhoto(position ?? undefined);
  }

  async toggleLike(photo: UserPhoto) {
    await this.photoService.toggleLike(photo.filepath);
  }

  async confirmDelete(photo: UserPhoto) {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer la photo',
      message: 'Cette action est irréversible.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: () => this.photoService.deletePhoto(photo.filepath),
        },
      ],
    });
    await alert.present();
  }
}
