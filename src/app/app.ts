import { Component } from '@angular/core';
import { AutoDraftComponent } from './auto-draft/auto-draft.component';

@Component({
  selector: 'app-root',
  imports: [AutoDraftComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}
