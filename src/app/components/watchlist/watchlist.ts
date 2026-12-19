import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

import { RouterLink } from '@angular/router';

import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';

import { Subscription } from 'rxjs';

import { MovieService } from '../../services/movie.service';
import { AuthService } from '../../services/auth.service';
import { Movie } from '../../models/movie';

@Component({
  selector: 'app-watchlist',
  imports: [MatCardModule, MatButtonModule, RouterLink],
  templateUrl: './watchlist.html',
  styleUrl: './watchlist.css',
})
export class Watchlist implements OnInit, OnDestroy {
  movies: Movie[] = [];
  errorMessage = '';
  isLoading = true;

  private authSubscription?: Subscription;
  private unsubscribeMovies?: () => void;

  constructor(
    private movieService: MovieService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.authSubscription = this.authService.user$.subscribe((user) => {
      this.unsubscribeMovies?.();
      this.unsubscribeMovies = undefined;

      this.movies = [];
      this.errorMessage = '';
      this.isLoading = !!user;

      if (user) {
        this.unsubscribeMovies = this.movieService.watchMovies(
          user.uid,

          (movies) => {
            this.movies = movies;
            this.isLoading = false;
            this.cdr.markForCheck();
          },

          (error) => {
            this.errorMessage = 'Could not load movies.';
            this.isLoading = false;
            this.cdr.markForCheck();
          },
        );
      }

      this.cdr.markForCheck();
    });
  }

  async deleteMovie(movieId?: string) {
    if (!movieId) {
      return;
    }

    try {
      this.errorMessage = '';
      await this.movieService.deleteMovie(movieId);
    } catch (error) {
      this.errorMessage = 'Could not delete movie.';
    } finally {
      this.cdr.markForCheck();
    }
  }

  async rateMovie(movieId: string, rating: number) {
    if (rating < 1 || rating > 5) {
      return;
    }

    try {
      this.errorMessage = '';
      await this.movieService.updateRating(movieId, rating);
    } catch (error) {
      this.errorMessage = 'Could not update rating.';
    } finally {
      this.cdr.markForCheck();
    }
  }

  ngOnDestroy() {
    this.authSubscription?.unsubscribe();
    this.unsubscribeMovies?.();
    this.unsubscribeMovies = undefined;
  }
}
