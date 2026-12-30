import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MessagesService } from '@core/services/messages.service';
import { MessageGenericComponent } from '@shared/components-generic/message-generic/message-generic.component';

@Component({
  selector: 'app-root',
  imports: [MessageGenericComponent, RouterOutlet],
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly messages = inject(MessagesService);
}
