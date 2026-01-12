import { Component, OnInit, inject, signal, ViewChild, TemplateRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { Role } from '../../../../core/models/role.model';
import { TableComponent, TableColumn } from '../../../../core/components/table/table.component';
import { take } from 'rxjs';

@Component({
    selector: 'app-role-list',
    standalone: true,
    imports: [CommonModule, RouterModule, TableComponent],
    templateUrl: './role-list.component.html',
    styleUrl: './role-list.component.scss'
})
export class RoleListComponent implements OnInit, AfterViewInit {
    private userService = inject(UserService);

    @ViewChild('permissionsTpl') permissionsTpl!: TemplateRef<any>;
    @ViewChild('actionsTpl') actionsTpl!: TemplateRef<any>;

    columns: TableColumn[] = [];

    roles = signal<Role[]>([]);
    isLoading = signal<boolean>(true);

    ngOnInit(): void {
        this.loadRoles();
    }

    ngAfterViewInit() {
        setTimeout(() => {
            this.columns = [
                { header: 'Name', key: 'name' },
                { header: 'Number of Permissions', template: this.permissionsTpl },
                { header: 'Actions', template: this.actionsTpl }
            ];
        });
    }

    loadRoles(): void {
        this.isLoading.set(true);
        this.userService.getRoles().pipe(take(1)).subscribe({
            next: (data) => {
                this.roles.set(data);
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false)
        });
    }

    deleteRole(role: Role): void {
        if (confirm(`Are you sure you want to delete ${role.name}?`)) {
            this.userService.deleteRole(role.id).pipe(take(1)).subscribe({
                next: () => {
                    this.roles.update(currentRoles => currentRoles.filter(r => r.id !== role.id));
                },
                error: (err) => {
                    alert(err);
                }
            });
        }
    }
}