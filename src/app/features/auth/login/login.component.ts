import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { take } from 'rxjs';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule],
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss'
})
export class LoginComponent {
    private authService = inject(AuthService);
    private router = inject(Router);
    private fb = inject(FormBuilder);

    isLoading = signal(false);
    errorMsg = signal('');
    showPassword = signal(false);

    loginForm: FormGroup = this.fb.group({
        username: ['', [Validators.required]],
        password: ['', [Validators.required]]
    });

    constructor() {
        if (this.authService.isLoggedIn()) {
            this.router.navigate(['/main']);
        }
    }

    togglePasswordVisibility(): void {
        this.showPassword.update(v => !v);
    }

    onSubmit(): void {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.isLoading.set(true);
        this.errorMsg.set('');

        const { username, password } = this.loginForm.value;

        this.authService.login(username, password).pipe(take(1)).subscribe({
            next: () => {
                this.isLoading.set(false);
                this.navigateUser();
            },
            error: (err) => {
                this.isLoading.set(false);
                this.errorMsg.set(err || 'Invalid credentials');
            }
        });
    }

    private navigateUser(): void {
        if (this.authService.hasPermission('view_dashboard')) {
            this.router.navigate(['/main/dashboard']);
        } else if (this.authService.hasPermission('make_sales')) {
            this.router.navigate(['/main/sales/entry']);
        } else if (this.authService.hasPermission('view_sales')) {
            this.router.navigate(['/main/sales/history']); // Update sales path directly to history for clarity
        } else if (this.authService.hasPermission('view_items')) {
            this.router.navigate(['/main/inventory']);
        } else {
            this.router.navigate(['/main']);
        }
    }
}
