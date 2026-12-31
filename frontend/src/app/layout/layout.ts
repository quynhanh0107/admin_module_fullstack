import { Component, inject } from '@angular/core';
import { RouterLinkActive, RouterLink, RouterOutlet, Router } from '@angular/router';
import { Auth } from '../auth';
import { navigation } from '../navigation';

@Component({
  selector: 'app-layout',
  imports: [RouterLinkActive, RouterLink, RouterOutlet],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  username = localStorage.getItem('username') || 'User';
  links = navigation();
  private auth = inject(Auth);
  private router = inject(Router);

  onLogout() {
    this.auth.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
