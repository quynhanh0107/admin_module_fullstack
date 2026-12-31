import { TestBed } from '@angular/core/testing';
import { HttpRequest, HttpResponse, provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { AuthInterceptor } from './auth-interceptor';
import { Auth } from './auth';

describe('AuthInterceptor', () => {
  it('attaches a session to course requests and skips login', () => {
    TestBed.configureTestingModule({providers: [provideHttpClient()]});
    const auth = TestBed.inject(Auth);
    vi.spyOn(auth, 'getAccessToken').mockReturnValue('example');
    const interceptor = TestBed.inject(AuthInterceptor);
    for (const url of ['/api/courses', '/api/auth/login']) {
      const handle = vi.fn((_req: HttpRequest<unknown>) => of(new HttpResponse()));
      interceptor.intercept(new HttpRequest('GET', url), {handle}).subscribe();
      expect(handle.mock.calls[0][0].headers.get('Authorization')).toBe(url.endsWith('login') ? null : 'Bearer example');
    }
  });
});
