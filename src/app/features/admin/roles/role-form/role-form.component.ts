import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { Role, PERMISSIONS } from '../../../../core/models/role.model';
import { SpinnerService } from '../../../../core/services/spinner.service';
import { take } from 'rxjs';

@Component({
    selector: 'app-role-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './role-form.component.html',
    styleUrl: './role-form.component.scss'
})
export class RoleFormComponent implements OnInit {
    roleForm: FormGroup;
    isEditMode = false;
    isSubmitting = false;
    roleId: string | null = null;
    private spinnerService = inject(SpinnerService);

    availablePermissions = Object.entries(PERMISSIONS).map(([key, value]) => ({
        id: value,
        name: key.replace(/_/g, ' '),
        description: value
    }));

    constructor(
        private fb: FormBuilder,
        private userService: UserService,
        private route: ActivatedRoute,
        private router: Router
    ) {
        this.roleForm = this.fb.group({
            name: ['', Validators.required],
            permissions: this.fb.array([], [Validators.required])
        });
        this.roleForm.get('permissions')?.addValidators((control) => {
            const arr = control as FormArray;
            return arr.length > 0 ? null : { required: true };
        });
    }

    ngOnInit(): void {
        this.roleId = this.route.snapshot.paramMap.get('id');
        if (this.roleId) {
            this.isEditMode = true;
            this.spinnerService.show('Loading role...');
            this.userService.getRole(this.roleId).pipe(take(1)).subscribe({
                next: (role) => {
                    if (role) {
                        this.roleForm.patchValue({ name: role.name });
                        this.updatePermissionFormArray(role.permissions);
                    }
                    this.spinnerService.hide();
                },
                error: (err) => {
                    console.error('Error loading role', err);
                    this.spinnerService.hide();
                }
            });
        }
    }

    hasPermission(permId: string): boolean {
        const currentPerms = this.roleForm.value.permissions as string[];

        const formArray = this.roleForm.get('permissions') as FormArray;
        return formArray.value.includes(permId);
    }

    onPermissionChange(event: any, permId: string) {
        const formArray = this.roleForm.get('permissions') as FormArray;
        const isChecked = event.target.checked;

        if (isChecked) {
            formArray.push(this.fb.control(permId));
        } else {
            const index = formArray.controls.findIndex(x => x.value === permId);
            if (index !== -1) {
                formArray.removeAt(index);
            }
        }
    }

    updatePermissionFormArray(permissions: string[]) {
        const formArray = this.roleForm.get('permissions') as FormArray;
        formArray.clear();
        permissions.forEach(p => formArray.push(this.fb.control(p)));
    }

    selectAllPermissions() {
        const formArray = this.roleForm.get('permissions') as FormArray;
        const allPermissionIds = this.availablePermissions.map(p => p.id);
        const currentPermissions = formArray.value as string[];

        if (currentPermissions.length === allPermissionIds.length) {
            formArray.clear();
        } else {
            formArray.clear();
            allPermissionIds.forEach(p => formArray.push(this.fb.control(p)));
        }
    }

    onSubmit(): void {
        this.roleForm.markAllAsTouched();
        if (this.roleForm.valid) {
            this.isSubmitting = true;
            const role: Role = {
                ...this.roleForm.value,
                id: this.roleId || ''
            };

            const request$ = this.isEditMode
                ? this.userService.updateRole(role)
                : this.userService.createRole(role);

            request$.pipe(take(1)).subscribe({
                next: () => {
                    this.isSubmitting = false;
                    this.router.navigate(['/main/roles']);
                },
                error: (err) => {
                    console.error(err);
                    alert(err);
                    this.isSubmitting = false;
                }
            });
        }
    }
}
