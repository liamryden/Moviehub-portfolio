import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../../services/auth.service';
import { MovieService } from '../../services/movie.service';
import { Watchlist } from './watchlist';

function setup() {
  const user$ = new BehaviorSubject<{ uid: string } | null>({ uid: 'demo' });
  const unsubscribe = vi.fn();
  const movies = {
    watchMovies: vi.fn().mockReturnValue(unsubscribe),
    updateRating: vi.fn().mockResolvedValue(undefined),
    deleteMovie: vi.fn().mockResolvedValue(undefined),
  };
  TestBed.configureTestingModule({
    imports: [Watchlist],
    providers: [
      provideRouter([]),
      { provide: AuthService, useValue: { user$ } },
      { provide: MovieService, useValue: movies },
    ],
  });
  const fixture = TestBed.createComponent(Watchlist);
  fixture.detectChanges();
  return { fixture, user$, movies, unsubscribe, component: fixture.componentInstance };
}

describe('Watchlist', () => {
  it('displays the current snapshot and sends star clicks to the correct movie', () => {
    const { movies, fixture } = setup();
    expect(movies.watchMovies.mock.calls[0][0]).toBe('demo');
    const onMovies = movies.watchMovies.mock.calls[0][1];
    onMovies([{ id: 'm1', title: 'Moon', genre: 'Sci-fi', year: 2009, rating: 0 }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Not rated');
    fixture.nativeElement.querySelector('[aria-label="Rate 4 out of 5"]').click();
    expect(movies.updateRating).toHaveBeenCalledWith('m1', 4);
  });

  it('skips invalid ratings and missing deletion IDs', async () => {
    const { component, movies } = setup();
    await component.rateMovie('m1', 0);
    await component.rateMovie('m1', 6);
    await component.deleteMovie(undefined);
    expect(movies.updateRating).not.toHaveBeenCalled();
    expect(movies.deleteMovie).not.toHaveBeenCalled();
  });

  it('clears the previous list at sign-out and stops listening on teardown', () => {
    const { component, user$, movies, unsubscribe, fixture } = setup();
    movies.watchMovies.mock.calls[0][1]([{ id: 'm1' }]);
    user$.next(null);
    expect(component.movies).toEqual([]);
    expect(unsubscribe).toHaveBeenCalledTimes(1);
    user$.next({ uid: 'second' });
    fixture.destroy();
    user$.next({ uid: 'third' });
    expect(movies.watchMovies).toHaveBeenCalledTimes(2);
  });
});
