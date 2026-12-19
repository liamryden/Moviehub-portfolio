import type { Routes } from '@angular/router';
import { Watchlist } from './components/watchlist/watchlist';
import { AddMovie } from './components/add-movie/add-movie';

export const routes: Routes = [
  { path: 'watchlist', component: Watchlist },
  { path: 'add-movie', component: AddMovie },
  { path: '**', redirectTo: 'watchlist' },
];
