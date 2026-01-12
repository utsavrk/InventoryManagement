import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SpinnerService } from './core/services/spinner.service';
import { Spinner } from './core/components/spinner/spinner';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterModule, Spinner],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  title = 'InventoryManagement';
  spinnerService = inject(SpinnerService);
}
