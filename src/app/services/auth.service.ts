import { Injectable } from '@angular/core';
import { of } from 'rxjs';

// One in-memory viewer. No sign-in or stored credentials.
@Injectable({ providedIn: 'root' })
export class AuthService {
  user$ = of({ uid: 'demo' });
}
