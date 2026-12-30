import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Pie de todas las páginas, con el aviso de que el dinero es de prueba. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {}
