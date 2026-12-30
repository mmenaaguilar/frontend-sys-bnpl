import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MessagesService } from '@core/services/messages.service';
import { SessionService } from '@core/services/session.service';
import { errorMessage } from '@core/utils/api-error';
import { landingWorld } from '@core/utils/landing-world';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-header',
  imports: [RouterLink, ThemeToggleComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  host: { '[class.on-field]': 'world()' },
})
export class HeaderComponent {
  private readonly messages = inject(MessagesService);
  protected readonly session = inject(SessionService);
  /** En pantallas angostas, los enlaces se abren con un botón. */
  protected readonly isOpen = signal(false);
  private readonly router = inject(Router);
  protected readonly world = landingWorld();

  constructor() {
    void this.session.load();
  }

  protected async signOut(): Promise<void> {
    this.messages.clear();
    try {
      await this.session.signOut();
      await this.router.navigateByUrl('/login');
    } catch (error) {
      this.messages.error(errorMessage(error));
    }
  }
}
