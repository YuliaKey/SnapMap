import { Component, inject, OnInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonGrid, IonRow, IonCol, IonImg,
  IonFab, IonFabButton, IonIcon, IonSkeletonText,
  IonModal, IonButtons, IonButton,
  AlertController, ToastController,
} from '@ionic/angular/standalone';
import { Camera } from '@capacitor/camera';
import { addIcons } from 'ionicons';
import { camera, heart, heartOutline, trash, chevronBack, chevronForward } from 'ionicons/icons';
import { PhotoService } from '../../core/services/photo.service';
import { GeolocationService } from '../../core/services/geolocation.service';
import { GeocodingService } from '../../core/services/geocoding.service';
import { UserPhoto } from '../../core/models/user-photo.model';

@Component({
  selector: 'app-camera',
  templateUrl: 'camera.page.html',
  styleUrls: ['camera.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonGrid, IonRow, IonCol, IonImg,
    IonFab, IonFabButton, IonIcon, IonSkeletonText,
    IonModal, IonButtons, IonButton,
  ],
})
export class CameraPage implements OnInit {
  photoService = inject(PhotoService);
  private geolocationService = inject(GeolocationService);
  private geocodingService = inject(GeocodingService);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);

  isLoading = false;
  showDetail = false;
  detailIndex = 0;
  detailLocation = '';
  private touchStartX = 0;

  get detailPhoto(): UserPhoto | null {
    return this.photoService.photos[this.detailIndex] ?? null;
  }

  constructor() {
    addIcons({ camera, heart, heartOutline, trash, chevronBack, chevronForward });
  }

  async ngOnInit() {
    await this.photoService.loadSaved();
  }

  async takePhoto() {
    const perm = await Camera.checkPermissions();
    if (perm.camera === 'denied') {
      await this.showPermissionAlert('caméra');
      return;
    }

    this.isLoading = true;
    try {
      const position = await this.geolocationService.getCurrentPosition();
      if (position === null) {
        const geoStatus = await this.geolocationService.checkPermission();
        if (geoStatus === 'denied') {
          await this.toast('Géolocalisation refusée : photo sans position', 'warning');
        }
      }
      await this.photoService.takePhoto(position ?? undefined);
      await this.toast('Photo enregistrée !', 'success');
    } catch (e: any) {
      const msg: string = e?.message ?? '';
      if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('denied')) {
        await this.showPermissionAlert('caméra');
      } else if (!msg.includes('cancelled') && !msg.includes('canceled')) {
        await this.toast('Impossible de prendre la photo', 'danger');
      }
    } finally {
      this.isLoading = false;
    }
  }

  async toggleLike(photo: UserPhoto) {
    await this.photoService.toggleLike(photo.filepath);
    await this.toast(photo.liked ? 'Photo aimée ♥' : 'J\'aime retiré');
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
          handler: async () => {
            await this.photoService.deletePhoto(photo.filepath);
            await this.toast('Photo supprimée', 'danger');
          },
        },
      ],
    });
    await alert.present();
  }

  openDetail(photo: UserPhoto) {
    this.detailIndex = this.photoService.photos.indexOf(photo);
    this.detailLocation = '';
    this.showDetail = true;
    this.loadLocation();
  }

  prevPhoto() {
    if (this.detailIndex > 0) {
      this.detailIndex--;
      this.detailLocation = '';
      this.loadLocation();
    }
  }

  nextPhoto() {
    if (this.detailIndex < this.photoService.photos.length - 1) {
      this.detailIndex++;
      this.detailLocation = '';
      this.loadLocation();
    }
  }

  onTouchStart(event: TouchEvent) {
    this.touchStartX = event.touches[0].clientX;
  }

  onTouchEnd(event: TouchEvent) {
    const dx = event.changedTouches[0].clientX - this.touchStartX;
    if (Math.abs(dx) > 50) {
      if (dx < 0) this.nextPhoto();
      else this.prevPhoto();
    }
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  private async loadLocation() {
    const photo = this.detailPhoto;
    if (!photo) return;
    if (photo.location) {
      this.detailLocation = photo.location;
      return;
    }
    if (photo.latitude != null && photo.longitude != null) {
      this.detailLocation = 'Chargement...';
      const loc = await this.geocodingService.reverseGeocode(photo.latitude, photo.longitude);
      photo.location = loc;
      this.detailLocation = loc;
    } else {
      this.detailLocation = 'Localisation inconnue';
    }
  }

  private async showPermissionAlert(type: string) {
    const alert = await this.alertCtrl.create({
      header: 'Permission refusée',
      message: `L'accès à la ${type} a été refusé. Activez-le dans les réglages de votre appareil.`,
      buttons: ['OK'],
    });
    await alert.present();
  }

  private async toast(message: string, color?: string) {
    const t = await this.toastCtrl.create({ message, duration: 2000, position: 'bottom', color });
    await t.present();
  }
}
