import { Routes } from '@angular/router';

// The router uses the first route that matches, so the order matters.
// loadComponent downloads a page's code only when the user first opens it.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard | StyleSync',
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'wardrobe',
    title: 'Wardrobe | StyleSync',
    loadComponent: () => import('./wardrobe/wardrobe-page').then((m) => m.WardrobePage),
  },
  {
    // Must stay above wardrobe/:id, or "new" would be read as an item id.
    path: 'wardrobe/new',
    title: 'Add an item | StyleSync',
    loadComponent: () => import('./wardrobe/item-form').then((m) => m.ItemForm),
  },
  {
    path: 'wardrobe/:id',
    title: 'Item | StyleSync',
    loadComponent: () => import('./wardrobe/item-detail').then((m) => m.ItemDetail),
  },
  {
    path: 'outfits',
    title: 'Outfits | StyleSync',
    loadComponent: () => import('./outfits/outfits-page').then((m) => m.OutfitsPage),
  },
  {
    path: 'favorites',
    title: 'Favorites | StyleSync',
    loadComponent: () => import('./favorites/favorites-page').then((m) => m.FavoritesPage),
  },
  {
    // Matches every address, so it must be last.
    path: '**',
    title: 'Page not found | StyleSync',
    loadComponent: () => import('./not-found/not-found').then((m) => m.NotFound),
  },
];
