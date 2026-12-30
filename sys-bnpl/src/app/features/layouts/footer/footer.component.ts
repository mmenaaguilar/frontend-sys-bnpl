import { Component } from '@angular/core';

/** Pie de todas las páginas, con los derechos. */
@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  protected readonly year = new Date().getFullYear();
}
