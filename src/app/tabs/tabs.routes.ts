import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'camera',
        loadComponent: () =>
          import('../features/camera/camera.page').then((m) => m.CameraPage),
      },
      {
        path: 'map',
        loadComponent: () =>
          import('../features/map/map.page').then((m) => m.MapPage),
      },
      {
        path: 'shop',
        loadComponent: () =>
          import('../features/shop/shop.page').then((m) => m.ShopPage),
      },
      {
        path: '',
        redirectTo: '/tabs/camera',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/camera',
    pathMatch: 'full',
  },
];
