import { Component, inject, signal } from '@angular/core';
import { isActive, Router, RouterLink } from '@angular/router';
import { SessionService } from '@core/services/session.service';
import { errorMessage } from '@core/utils/api-error';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-header',
  imports: [RouterLink, ThemeToggleComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  protected readonly session = inject(SessionService);
  protected readonly problem = signal('');
  /** En pantallas angostas, los enlaces se abren con un botón. */
  protected readonly isOpen = signal(false);
  private readonly router = inject(Router);
  /** La página de tiendas tiene sus propios enlaces. */
  protected readonly isInStores = isActive('/stores', this.router, {
    paths: 'exact',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  });

  constructor() {
    void this.session.load();
  }

  protected async signOut(): Promise<void> {
    this.problem.set('');
    try {
      await this.session.signOut();
      await this.router.navigateByUrl('/login');
    } catch (error) {
      this.problem.set(errorMessage(error));
    }
  }
}
