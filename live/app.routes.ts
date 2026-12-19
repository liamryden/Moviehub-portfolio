import { inject } from '@angular/core';
import { type Routes, Router, type CanActivateFn } from '@angular/router';
import { auth } from './backend';
import { Login } from './login/login';
import { Register } from './register/register';
import { Watchlist } from '../src/app/components/watchlist/watchlist';
import { AddMovie } from '../src/app/components/add-movie/add-movie';

const signedIn: CanActivateFn = async () => {
  const router = inject(Router);
  await auth.authStateReady();
  return auth.currentUser ? true : router.createUrlTree(['/login']);
};

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'watchlist', component: Watchlist, canActivate: [signedIn] },
  { path: 'add-movie', component: AddMovie, canActivate: [signedIn] },
  { path: '**', redirectTo: 'watchlist' },
];
