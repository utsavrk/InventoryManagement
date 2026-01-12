import { Component, inject, computed, signal, ViewChild, TemplateRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../../core/models/user.model';
import { Role } from '../../../../core/models/role.model';
import { AuthService } from '../../../../core/services/auth.service';
import { TableComponent, TableColumn } from '../../../../core/components/table/table.component';
import { forkJoin } from 'rxjs';
import { take } from 'rxjs';

@Component({
    selector: 'app-user-list',
    standalone: true,
    imports: [CommonModule, RouterModule, TableComponent],
    templateUrl: './user-list.component.html',
    styleUrl: './user-list.component.scss'
})
export class UserListComponent implements AfterViewInit {
    private userService = inject(UserService);
    public authService = inject(AuthService);

    @ViewChild('actionsTpl') actionsTpl!: TemplateRef<any>;

    columns: TableColumn[] = [];

    users = signal<User[]>([]);
    roles = signal<Role[]>([]);
    isLoading = signal<boolean>(true);

    constructor() {
        this.loadData();
    }

    loadData() {
        this.isLoading.set(true);
        forkJoin({
            users: this.userService.getUsers(),
            roles: this.userService.getRoles()
        }).pipe(take(1)).subscribe({
            next: (data) => {
                this.users.set(data.users);
                this.roles.set(data.roles);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error(err);
                this.isLoading.set(false);
            }
        });
    }

    ngAfterViewInit() {
        setTimeout(() => {
            this.columns = [
                { header: 'Full Name', key: 'fullName' },
                { header: 'Username', key: 'username' },
                { header: 'Role', key: 'roleName' },
                { header: 'Actions', template: this.actionsTpl }
            ];
        }, 0);
    }

    usersWithRoles = computed(() => {
        const currentRoles = this.roles();
        return this.users().map(user => ({
            ...user,
            roleName: currentRoles.find(r => r.id === user.roleId)?.name || 'Unknown'
        }));
    });

    deleteUser(user: User): void {
        const currentUser = this.authService.currentUser();
        if (currentUser && user.id === currentUser.id) {
            return; // Safety check
        }
        if (confirm(`Are you sure you want to delete ${user.fullName}?`)) {
            this.userService.deleteUser(user.id).pipe(take(1)).subscribe(() => {
                this.users.update(prev => prev.filter(u => u.id !== user.id));
            });
        }
    }
}
