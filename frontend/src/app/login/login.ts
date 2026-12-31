import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  username = '';
  password = '';
  visible = false;
  pending = signal(false);
  error = signal('');
  private auth = inject(Auth);
  private router = inject(Router);

  onSubmit() {
    if (this.pending()) return;
    if (!this.username.trim() || !this.password) {
      this.error.set('Enter your username and password.');
      return;
    }
    this.error.set('');
    this.pending.set(true);
    this.auth.login({username: this.username.trim(), password: this.password})
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/dashboard']),
        error: err => this.error.set([400,401,403].includes(err.status)
          ? 'Check your username and password and try again.'
          : 'Unable to sign in. Please try again later.')
      });
  }
}
