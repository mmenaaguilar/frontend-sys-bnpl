import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { headerWorld, landingWorld } from '@core/utils/landing-world';
import { FooterComponent } from '../footer/footer.component';
import { HeaderComponent } from '../header/header.component';

/** Marco de las páginas de sys-bnpl. */
@Component({
  selector: 'app-shell',
  imports: [FooterComponent, HeaderComponent, RouterOutlet],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css',
  host: { '[attr.data-world]': 'world()' },
})
export class ShellComponent {
  protected readonly world = landingWorld();
  protected readonly headerWorld = headerWorld();
}
