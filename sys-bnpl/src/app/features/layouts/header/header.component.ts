import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AccountRolePipe } from '@core/pipes/account-role.pipe';
import { SessionService } from '@core/services/session.service';
import { landingWorld } from '@core/utils/landing-world';
import { createSignOut } from '@core/utils/sign-out';
import { AvatarGenericComponent } from '@shared/components-generic/avatar-generic/avatar-generic.component';
import { MenuGenericComponent } from '@shared/components-generic/menu-generic/menu-generic.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

/** Barra de arriba: páginas principales y, a la derecha, el menú de la cuenta. */
@Component({
  selector: 'app-header',
  imports: [
    AccountRolePipe,
    AvatarGenericComponent,
    MenuGenericComponent,
    RouterLink,
    RouterLinkActive,
    ThemeToggleComponent,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  host: { '[class.on-field]': 'world()' },
})
export class HeaderComponent {
  protected readonly session = inject(SessionService);
  protected readonly world = landingWorld();
  protected readonly signOut = createSignOut();
  /** Páginas principales de quien entró, según lo que puede hacer. */
  protected readonly links = computed(() => [
    ...(this.session.customer() ? [{ path: '/credits', label: 'Mis compras' }] : []),
    ...(this.session.managesStores() ? [{ path: '/business', label: 'Mis tiendas' }] : []),
    ...(this.session.admin() ? [{ path: '/admin', label: 'Gestión' }] : []),
  ]);

  constructor() {
    void this.session.load();
  }
}
