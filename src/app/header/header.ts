import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule],
  styleUrl: './header.css',
  template: `
    <mat-toolbar class="navbar">
      <a class="logo" routerLink="/watchlist"><span>Movie<span class="accent">Hub</span></span></a>
      <span style="font-size: 14px; color: var(--muted)">Demo · Refresh to reset</span>
      <span class="spacer"></span>
      <nav>
        <a mat-button routerLink="/watchlist" routerLinkActive="active">Watchlist</a>
        <a mat-button routerLink="/add-movie" routerLinkActive="active">Add Movie</a>
      </nav>
    </mat-toolbar>
  `,
})
export class Header {}
