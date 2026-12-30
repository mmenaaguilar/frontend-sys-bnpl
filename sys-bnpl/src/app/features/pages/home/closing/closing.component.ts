import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '@shared/directives/reveal.directive';

/** Última invitación a registrar la tienda. */
@Component({
  selector: 'app-closing',
  imports: [RevealDirective, RouterLink],
  templateUrl: './closing.component.html',
  styleUrl: './closing.component.css',
})
export class ClosingComponent {}
