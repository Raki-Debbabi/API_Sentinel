import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavigationLoadingService } from './core/navigation-loading.service';
import { LoaderOverlayComponent } from './shared/loader-overlay/loader-overlay.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LoaderOverlayComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly nav = inject(NavigationLoadingService);
}
