import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';

import { Auth } from './auth';

describe('Auth', () => {
  let service: Auth;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],});
    service = TestBed.inject(Auth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  it('clears local session data before the logout request completes', () => {
    const keys = ['token_ngan_han', 'refreshToken', 'username', 'actions', 'userId'];
    keys.forEach(key => localStorage.setItem(key, 'sample'));
    service.logout();
    keys.forEach(key => expect(localStorage.getItem(key)).toBeNull());
    const req = TestBed.inject(HttpTestingController).expectOne(r => r.url.endsWith('/auth/logout'));
    expect(req.request.body).toEqual({refreshToken: 'sample'});
    req.flush({});
  });
});
