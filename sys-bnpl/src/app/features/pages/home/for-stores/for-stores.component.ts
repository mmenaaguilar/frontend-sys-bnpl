import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RULES } from '../home.variable';

/** Lo que gana una tienda y cómo empezar. */
@Component({
  selector: 'app-for-stores',
  imports: [RouterLink],
  templateUrl: './for-stores.component.html',
  styleUrl: './for-stores.component.css',
})
export class ForStoresComponent {
  protected readonly rules = RULES;
}
