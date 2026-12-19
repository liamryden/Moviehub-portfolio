import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { MovieService } from '../../services/movie.service';
import { TmdbService, TmdbMovie } from '../../services/tmdb.service';
import { Movie } from '../../models/movie';


@Component({
  selector: 'app-add-movie',
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  templateUrl: './add-movie.html',
  styleUrl: './add-movie.css',
})
export class AddMovie {
  title = '';
  year: number | null = null;
  genre = '';
  posterUrl = '';

  searchQuery = '';
  searchResults: TmdbMovie[] = [];
  isLoading = false;
  isSaving = false;
  searchMessage = '';
  errorMessage = '';

  private genreMap: Record<number, string> = {
    28: 'Action',
    12: 'Adventure',
    16: 'Animation',
    35: 'Comedy',
    80: 'Crime',
    99: 'Documentary',
    18: 'Drama',
    10751: 'Family',
    14: 'Fantasy',
    36: 'History',
    27: 'Horror',
    10402: 'Music',
    9648: 'Mystery',
    10749: 'Romance',
    878: 'Sci-fi',
    10770: 'TV Movie',
    53: 'Thriller',
    10752: 'War',
    37: 'Western',
  };

  genres = [...Object.values(this.genreMap), 'Other'].sort();

  constructor(
    private movieService: MovieService,
    public tmdbService: TmdbService,
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}

  // Sök efter filmer via TMDB
  async searchMovies(): Promise<void> {
    if (!this.searchQuery.trim() || this.isLoading) {
      return;
    }

    this.isLoading = true;
    this.searchMessage = '';
    this.searchResults = [];

    try {
      this.searchResults = await this.tmdbService.searchMovies(this.searchQuery.trim());

      if (this.searchResults.length === 0) {
        this.searchMessage = 'No movies found.';
      }
    } catch (error) {
      this.searchMessage = 'Could not search for movies.';
    } finally {
      this.isLoading = false;
      this.cdr.markForCheck();
    }
  }

  // Fyll i formuläret med den valda filmen
  selectMovie(movie: TmdbMovie): void {
    this.title = movie.title;

    this.year = movie.release_date ? Number(movie.release_date.substring(0, 4)) : null;

    this.genre = this.genreMap[movie.genre_ids[0]] || 'Other';

    this.posterUrl = this.tmdbService.getPosterUrl(movie.poster_path);

    this.searchResults = [];
    this.searchQuery = '';
    this.errorMessage = '';
  }

  // Spara filmen
  async saveMovie(): Promise<void> {
    this.errorMessage = '';

    if (!this.title.trim() || this.year === null || !this.genre || this.isSaving) {
      return;
    }

    if (
      !Number.isInteger(this.year) ||
      this.year < 1888 ||
      this.year > new Date().getFullYear() + 1
    ) {
      this.errorMessage = 'Please enter a valid release year.';
      return;
    }

    this.isSaving = true;

    try {
      const movie: Omit<Movie, 'userId'> = {
        title: this.title.trim(),
        year: this.year,
        genre: this.genre,
        rating: 0,
        posterUrl: this.posterUrl,
      };

      await this.movieService.addMovie(movie);

      this.router.navigate(['/watchlist']);
    } catch (error) {
      this.errorMessage = 'Could not save movie.';
    } finally {
      this.isSaving = false;
      this.cdr.markForCheck();
    }
  }
}
