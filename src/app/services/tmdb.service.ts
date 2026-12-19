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
  readonly hint = 'Try Interstellar or Moonrise Kingdom, or enter any movie manually.';
  async searchMovies(query: string): Promise<TmdbMovie[]> {
    return [
      { id: 1, title: 'Interstellar', release_date: '2014-11-07', poster_path: null, genre_ids: [878] },
      { id: 2, title: 'Moonrise Kingdom', release_date: '2012-05-25', poster_path: null, genre_ids: [35] },
    ].filter(movie => movie.title.toLowerCase().includes(query.toLowerCase()));
  }

  getPosterUrl(_path: string | null) {
    return '';
  }
}
