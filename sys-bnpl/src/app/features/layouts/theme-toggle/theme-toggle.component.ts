import { Component, computed, inject } from '@angular/core';
import { ThemeService } from '@core/services/theme.service';

/** Botón que cambia entre el modo noche y el modo luz. */
@Component({
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.css',
})
export class ThemeToggleComponent {
  protected readonly service = inject(ThemeService);
  protected readonly isDark = computed(() => this.service.theme() === 'dark');
}
