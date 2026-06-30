import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  GooglePayEventsEnum,
  PaymentSheetEventsEnum,
  Stripe,
} from '@capacitor-community/stripe';
import { firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

interface PaymentSheetResponse {
  paymentIntent: string;
  ephemeralKey: string;
  customer: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);

  constructor() {
    Stripe.addListener(PaymentSheetEventsEnum.Completed, () =>
      console.log('PaymentSheet completed')
    );
    Stripe.addListener(GooglePayEventsEnum.Completed, () =>
      console.log('GooglePay completed')
    );
  }

  async buyPhoto(): Promise<boolean> {
    try {
      console.log('[Stripe] Appel backend:', environment.api + 'payment-sheet');
      const { paymentIntent, ephemeralKey, customer } = await firstValueFrom(
        this.http.post<PaymentSheetResponse>(environment.api + 'payment-sheet', {})
      );
      console.log('[Stripe] Réponse backend OK, création PaymentSheet...');
      await Stripe.createPaymentSheet({
        paymentIntentClientSecret: paymentIntent,
        customerId: customer,
        customerEphemeralKeySecret: ephemeralKey,
        merchantDisplayName: 'SnapMap Boutique',
        countryCode: 'FR',
      });
      console.log('[Stripe] Présentation PaymentSheet...');
      const result = await Stripe.presentPaymentSheet();
      console.log('[Stripe] Résultat:', result.paymentResult);
      return result.paymentResult === PaymentSheetEventsEnum.Completed;
    } catch (err) {
      console.error('[Stripe] Erreur buyPhoto:', err);
      return false;
    }
  }

  async buyPhotoWithGooglePay(): Promise<boolean> {
    try {
      console.log('[Stripe] GooglePay - Appel backend...');
      const { paymentIntent } = await firstValueFrom(
        this.http.post<PaymentSheetResponse>(environment.api + 'payment-sheet', {})
      );
      await Stripe.createGooglePay({
        paymentIntentClientSecret: paymentIntent,
        paymentSummaryItems: [{ label: 'Photo', amount: 5.0 }],
        countryCode: 'FR',
        currency: 'EUR',
      });
      const result = await Stripe.presentGooglePay();
      console.log('[Stripe] GooglePay résultat:', result.paymentResult);
      return result.paymentResult === GooglePayEventsEnum.Completed;
    } catch (err) {
      console.error('[Stripe] Erreur GooglePay:', err);
      return false;
    }
  }
}
