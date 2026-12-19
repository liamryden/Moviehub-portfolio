import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-header',
  imports: [AsyncPipe, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule],
  styleUrl: '../src/app/header/header.css',
  template: `
    <mat-toolbar class="navbar">
      <a class="logo" routerLink="/watchlist"><span>Movie<span class="accent">Hub</span></span></a>
      <span style="font-size:14px;color:var(--muted)">Live · Firebase</span>
      <span class="spacer"></span>
      <nav>
        @if (session.user$ | async) {
          <a mat-button routerLink="/watchlist" routerLinkActive="active">Watchlist</a>
          <a mat-button routerLink="/add-movie" routerLinkActive="active">Add Movie</a>
          <button mat-button (click)="logout()">Sign out</button>
        } @else {
          <a mat-button routerLink="/login">Login</a>
          <a mat-button routerLink="/register">Register</a>
        }
      </nav>
    </mat-toolbar>
  `,
})
export class Header {
  session = inject(AuthService);
  private router = inject(Router);
  async logout() {
    await this.session.logout();
    await this.router.navigateByUrl('/login');
  }
}
