import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { provideHttpClient } from '@angular/common/http';
import { defineCustomElements as defineStripeElements } from 'stripe-pwa-elements/loader';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

import './app/shared/components/camera-modal/camera-modal.element';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideHttpClient(),
  ],
}).then(() => {
  defineStripeElements(window);
});
