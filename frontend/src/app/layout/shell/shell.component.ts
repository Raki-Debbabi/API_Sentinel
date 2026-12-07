import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';

/** Layout for logged-in pages (projects, APIs, stats): navbar on top. Login/signup never use it. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, NavbarComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css',
})
export class ShellComponent {}
