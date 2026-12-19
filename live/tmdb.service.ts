import { Injectable } from '@angular/core';

export interface TmdbMovie {
  id: number;
  title: string;
  release_date: string;
  poster_path: string | null;
  genre_ids: number[];
}

@Injectable({ providedIn: 'root' })
export class TmdbService {
  readonly hint = 'Search TMDB or enter a film manually. This product uses the TMDB API but is not endorsed or certified by TMDB.';

  async searchMovies(query: string): Promise<TmdbMovie[]> {
    const response = await fetch('/api/movies?' + new URLSearchParams({ q: query }));
    if (!response.ok) throw new Error('Search unavailable');
    return (await response.json()).results;
  }

  getPosterUrl(path: string | null) {
    return path && /^\/[a-zA-Z0-9_-]+\.(jpg|png)$/.test(path)
      ? 'https://image.tmdb.org/t/p/w500' + path : '';
  }
}
