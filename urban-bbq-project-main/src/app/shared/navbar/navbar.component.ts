import { Component, HostListener, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  dropdownOpen = signal(false);

  constructor(readonly auth: AuthService) {}

  get userInitial(): string {
    const user = this.auth.currentUser();
    if (!user) return '?';
    const name = user.displayName ?? user.email ?? '';
    return name[0]?.toUpperCase() ?? '?';
  }

  toggleDropdown(event: Event): void {
    event.stopPropagation();
    this.dropdownOpen.update(v => !v);
  }

  @HostListener('document:click')
  closeDropdown(): void {
    this.dropdownOpen.set(false);
  }

  async sair(): Promise<void> {
    this.dropdownOpen.set(false);
    await this.auth.logout();
  }
}
