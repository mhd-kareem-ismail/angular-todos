import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-root',
  template: `
    <h1>Todo App</h1>
    <router-outlet></router-outlet>
  `,
  imports: [RouterOutlet],
})
export class App {}
