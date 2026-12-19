import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import type { Movie } from '../models/movie';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private movies = new BehaviorSubject<Movie[]>([
    { id: '1', userId: 'demo', title: 'Arrival', year: 2016, genre: 'Sci-fi', rating: 5 },
    { id: '2', userId: 'demo', title: 'Spirited Away', year: 2001, genre: 'Animation', rating: 0 },
    { id: '3', userId: 'demo', title: 'The Grand Budapest Hotel', year: 2014, genre: 'Comedy', rating: 4 },
  ]);
  private nextId = 4;

  watchMovies(_uid: string, next: (movies: Movie[]) => void, error: (e: Error) => void) {
    const subscription = this.movies.subscribe({ next, error });
    return () => subscription.unsubscribe();
  }
  async addMovie(movie: Omit<Movie, 'userId'>) {
    this.movies.next([...this.movies.value, { ...movie, userId: 'demo', id: String(this.nextId++) }]);
  }
  async updateRating(id: string, rating: number) {
    this.movies.next(this.movies.value.map(m => m.id === id ? { ...m, rating } : m));
  }
  async deleteMovie(id: string) {
    this.movies.next(this.movies.value.filter(m => m.id !== id));
  }
}
