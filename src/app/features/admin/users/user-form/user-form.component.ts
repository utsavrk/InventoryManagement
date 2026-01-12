import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../../core/models/user.model';
import { SpinnerService } from '../../../../core/services/spinner.service';
import { take } from 'rxjs';

@Component({
    selector: 'app-user-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './user-form.component.html',
    styleUrl: './user-form.component.scss'
})
export class UserFormComponent implements OnInit {
    private fb = inject(FormBuilder);
    private userService = inject(UserService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private spinnerService = inject(SpinnerService);

    userForm: FormGroup;
    userId = signal<string | null>(null);
    isEditMode = signal(false);
    isSubmitting = signal(false);

    roles = toSignal(this.userService.getRoles(), { initialValue: [] });

    constructor() {
        this.userForm = this.fb.group({
            fullName: ['', Validators.required],
            username: ['', Validators.required],
            password: ['', [Validators.required, Validators.minLength(4)]],
            roleId: ['', Validators.required]
        });
    }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.userId.set(id);
            this.isEditMode.set(true);
            this.spinnerService.show('Loading user...');

            this.userService.getUser(id).pipe(take(1)).subscribe({
                next: (user) => {
                    if (user) {
                        this.userForm.patchValue(user);
                    }
                    this.spinnerService.hide();
                },
                error: () => this.spinnerService.hide()
            });
        }
    }

    onSubmit(): void {
        if (this.userForm.valid) {
            this.isSubmitting.set(true);
            const user: User = { ...this.userForm.value, id: this.userId() || '' };

            const request$ = this.isEditMode()
                ? this.userService.updateUser(user)
                : this.userService.createUser(user);

            request$.pipe(take(1)).subscribe({
                next: () => {
                    this.isSubmitting.set(false);
                    this.router.navigate(['/main/users']);
                },
                error: (err) => {
                    console.error(err);
                    this.isSubmitting.set(false);
                    alert(err);
                }
            });
        }
    }
}