import { Component, inject, OnInit } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonGrid, IonRow, IonCol, IonIcon, IonButton,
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
    IonGrid, IonRow, IonCol, IonIcon, IonButton,
  ],
})
export class ShopPage implements OnInit {
  photoService = inject(PhotoService);
  private paymentService = inject(PaymentService);

  constructor() {
    addIcons({ lockClosed, lockOpen });
  }

  async ngOnInit() {
    await this.photoService.loadSaved();
  }

  async buyPhoto(filepath: string) {
    const success = await this.paymentService.buyPhoto();
    if (success) await this.photoService.markAsPurchased(filepath);
  }

  async buyPhotoWithGooglePay(filepath: string) {
    const success = await this.paymentService.buyPhotoWithGooglePay();
    if (success) await this.photoService.markAsPurchased(filepath);
  }
}
