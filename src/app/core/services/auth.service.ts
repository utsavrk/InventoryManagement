import { Injectable, signal, WritableSignal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, tap } from 'rxjs';
import { User } from '../models/user.model';
import { Role, PERMISSIONS } from '../models/role.model';
import { LocalStorageService } from './local-storage.service';
import { MockApiService } from './mock-api.service';

const USERS_KEY = 'users';
const ROLES_KEY = 'roles';
const CURRENT_USER_KEY = 'current_user';

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private _currentUser: WritableSignal<User | null> = signal(null);
    public currentUser = this._currentUser.asReadonly();

    private _currentRole: WritableSignal<Role | null> = signal(null);
    public currentRole = this._currentRole.asReadonly();

    public isLoggedIn = computed(() => !!this._currentUser());

    constructor(
        private ls: LocalStorageService,
        private mockApi: MockApiService,
        private router: Router
    ) {
        this.initialize();
    }

    private initialize() {
        this.seedData();

        const storedUser = this.ls.getItem<User>(CURRENT_USER_KEY);
        if (storedUser) {
            this._currentUser.set(storedUser);
            this.loadRoleForUser(storedUser);
        }
    }

    private seedData() {
        let roles = this.ls.getItem<Role[]>(ROLES_KEY);
        if (!roles || roles.length === 0) {
            roles = [
                {
                    id: 'role_admin',
                    name: 'Admin',
                    permissions: Object.values(PERMISSIONS)
                },
                {
                    id: 'role_supervisor',
                    name: 'Supervisor',
                    permissions: [
                        PERMISSIONS.VIEW_ITEMS,
                        PERMISSIONS.MANAGE_ITEMS,
                        PERMISSIONS.VIEW_DASHBOARD
                    ]
                },
                {
                    id: 'role_salesperson',
                    name: 'Salesperson',
                    permissions: [
                        PERMISSIONS.MAKE_SALES,
                        PERMISSIONS.VIEW_SALES,
                        PERMISSIONS.VIEW_ITEMS
                    ]
                }
            ];
            this.ls.setItem(ROLES_KEY, roles);
        }

        let users = this.ls.getItem<User[]>(USERS_KEY);
        if (!users || users.length === 0) {
            users = [
                {
                    id: 'user_admin',
                    username: 'admin',
                    password: 'admin',
                    roleId: 'role_admin',
                    fullName: 'Admin User'
                },
                {
                    id: 'user_supervisor',
                    username: 'supervisor',
                    password: 'supervisor',
                    roleId: 'role_supervisor',
                    fullName: 'Supervisor User'
                },
                {
                    id: 'user_sales',
                    username: 'sales',
                    password: 'sales',
                    roleId: 'role_salesperson',
                    fullName: 'Sales User'
                }
            ];
            this.ls.setItem(USERS_KEY, users);
        }
    }

    login(username: string, password: string): Observable<User> {
        const users = this.ls.getItem<User[]>(USERS_KEY) || [];
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            return this.mockApi.simulateLatency(user).pipe(
                tap(u => {
                    this.setSession(u);
                })
            );
        } else {
            return this.mockApi.simulateError('Invalid credentials');
        }
    }

    logout() {
        this._currentUser.set(null);
        this._currentRole.set(null);
        this.ls.removeItem(CURRENT_USER_KEY);
        this.router.navigate(['/login']);
    }

    private setSession(user: User) {
        this._currentUser.set(user);
        this.ls.setItem(CURRENT_USER_KEY, user);
        this.loadRoleForUser(user);
    }

    private loadRoleForUser(user: User) {
        const roles = this.ls.getItem<Role[]>(ROLES_KEY) || [];
        const role = roles.find(r => r.id === user.roleId);
        if (role) {
            this._currentRole.set(role);
        } else {
            console.warn('Role not found for user', user.id);
            this._currentRole.set(null);
        }
    }

    hasPermission(permission: string): boolean {
        const role = this._currentRole();
        return role ? role.permissions.includes(permission) : false;
    }

    getRole(): Role | null {
        return this._currentRole();
    }
}
