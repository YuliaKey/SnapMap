import { Component, inject, OnInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonGrid, IonRow, IonCol, IonIcon, IonButton, IonSpinner,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { lockClosed, lockOpen } from 'ionicons/icons';
import { PhotoService } from '../../core/services/photo.service';
import { PaymentService } from '../../core/services/payment.service';

@Component({
  selector: 'app-shop',
  templateUrl: 'shop.page.html',
  styleUrls: ['shop.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonGrid, IonRow, IonCol, IonIcon, IonButton, IonSpinner,
  ],
})
export class ShopPage implements OnInit {
  photoService = inject(PhotoService);
  private paymentService = inject(PaymentService);
  private toastCtrl = inject(ToastController);

  isPaying = false;

  constructor() {
    addIcons({ lockClosed, lockOpen });
  }

  async ngOnInit() {
    await this.photoService.loadSaved();
  }

  async buyPhoto(filepath: string) {
    this.isPaying = true;
    try {
      const success = await this.paymentService.buyPhoto();
      if (success) {
        await this.photoService.markAsPurchased(filepath);
        await this.toast('Paiement réussi ! Photo débloquée.', 'success');
      } else {
        await this.toast('Paiement annulé', 'warning');
      }
    } finally {
      this.isPaying = false;
    }
  }

  async buyPhotoWithGooglePay(filepath: string) {
    this.isPaying = true;
    try {
      const success = await this.paymentService.buyPhotoWithGooglePay();
      if (success) {
        await this.photoService.markAsPurchased(filepath);
        await this.toast('Paiement réussi ! Photo débloquée.', 'success');
      } else {
        await this.toast('Paiement annulé', 'warning');
      }
    } finally {
      this.isPaying = false;
    }
  }

  private async toast(message: string, color?: string) {
    const t = await this.toastCtrl.create({
      message,
      duration: 2500,
      position: 'bottom',
      color,
    });
    await t.present();
  }
}
