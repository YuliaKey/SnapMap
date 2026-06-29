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
    const { paymentIntent, ephemeralKey, customer } = await firstValueFrom(
      this.http.post<PaymentSheetResponse>(environment.api + 'payment-sheet', {})
    );
    await Stripe.createPaymentSheet({
      paymentIntentClientSecret: paymentIntent,
      customerId: customer,
      customerEphemeralKeySecret: ephemeralKey,
      merchantDisplayName: 'SnapMap Boutique',
      countryCode: 'FR',
    });
    const result = await Stripe.presentPaymentSheet();
    return result.paymentResult === PaymentSheetEventsEnum.Completed;
  }

  async buyPhotoWithGooglePay(): Promise<boolean> {
    const { paymentIntent } = await firstValueFrom(
      this.http.post<PaymentSheetResponse>(environment.api + 'payment-sheet', {})
    );
    try {
      await Stripe.createGooglePay({
        paymentIntentClientSecret: paymentIntent,
        paymentSummaryItems: [{ label: 'Photo', amount: 5.0 }],
        countryCode: 'FR',
        currency: 'EUR',
      });
    } catch (err) {
      console.error('createGooglePay failed:', err);
      return false;
    }
    const result = await Stripe.presentGooglePay();
    return result.paymentResult === GooglePayEventsEnum.Completed;
  }
}
