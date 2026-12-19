import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from './backend';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUser = new BehaviorSubject<User | null>(null);
  user$ = this.currentUser.asObservable();

  constructor() {
    onAuthStateChanged(auth, (user) => {
      this.currentUser.next(user);
    });
  }

  // Register a new user
  register(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  // Log in a user
  login(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // Log out the current user
  logout() {
    return signOut(auth);
  }
}
