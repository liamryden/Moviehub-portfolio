import { Injectable } from '@angular/core';

import {
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  query,
  where,
  onSnapshot
} from 'firebase/firestore';

import { auth, db } from './backend';
import { Movie } from '../src/app/models/movie';

@Injectable({
  providedIn: 'root',
})
export class MovieService {

  // Lägg till en film i Firestore
  async addMovie(movie: Omit<Movie, 'userId'>): Promise<void> {
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user) throw new Error("Sign in to save movies.");
    await addDoc(collection(db, 'movies'), {
      title: movie.title,
      year: movie.year,
      genre: movie.genre,
      rating: movie.rating,
      userId: user.uid,
      posterUrl: movie.posterUrl || '',
    });
  }

  async deleteMovie(movieId: string): Promise<void> {
    await deleteDoc(doc(db, 'movies', movieId));
  }

  async updateRating(movieId: string, rating: number): Promise<void> {
    await updateDoc(doc(db, 'movies', movieId), {
      rating: rating,
    });
  }
  watchMovies(
    userId: string,
    onMovies: (movies: Movie[]) => void,
    onError: (error: Error) => void,
  ): () => void {
    const moviesRef = collection(db, 'movies');

    const moviesQuery = query(moviesRef, where('userId', '==', userId));

    return onSnapshot(
      moviesQuery,
      (snapshot) => {
        const movies = snapshot.docs.map(
          (movieDoc) =>
            ({
              ...movieDoc.data(),
              id: movieDoc.id,
            }) as Movie,
        );

        onMovies(movies);
      },
      onError,
    );
  }
}
