import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { User } from '../models/user.model';
import { Role } from '../models/role.model';
import { LocalStorageService } from './local-storage.service';
import { MockApiService } from './mock-api.service';

const USERS_KEY = 'users';
const ROLES_KEY = 'roles';

@Injectable({
    providedIn: 'root'
})
export class UserService {

    constructor(
        private ls: LocalStorageService,
        private mockApi: MockApiService
    ) { }

    getUsers(): Observable<User[]> {
        const users = this.ls.getItem<User[]>(USERS_KEY) || [];
        return this.mockApi.simulateLatency(users);
    }

    getUser(id: string): Observable<User | undefined> {
        const users = this.ls.getItem<User[]>(USERS_KEY) || [];
        const user = users.find(u => u.id === id);
        return this.mockApi.simulateLatency(user);
    }

    createUser(user: User): Observable<User> {
        const users = this.ls.getItem<User[]>(USERS_KEY) || [];
        if (users.some(u => u.username === user.username)) {
            return this.mockApi.simulateError('Username already exists');
        }

        user.id = user.id || 'user_' + new Date().getTime();
        users.push(user);
        this.ls.setItem(USERS_KEY, users);
        return this.mockApi.simulateLatency(user);
    }

    updateUser(user: User): Observable<User> {
        const users = this.ls.getItem<User[]>(USERS_KEY) || [];
        const index = users.findIndex(u => u.id === user.id);
        if (index !== -1) {
            if (users.some(u => u.username === user.username && u.id !== user.id)) {
                return this.mockApi.simulateError('Username already exists');
            }

            if (!user.password) {
                user.password = users[index].password;
            }

            users[index] = { ...users[index], ...user };
            this.ls.setItem(USERS_KEY, users);
            return this.mockApi.simulateLatency(user);
        }
        return this.mockApi.simulateError('User not found');
    }

    deleteUser(id: string): Observable<boolean> {
        const users = this.ls.getItem<User[]>(USERS_KEY) || [];
        const newUsers = users.filter(u => u.id !== id);
        this.ls.setItem(USERS_KEY, newUsers);
        return this.mockApi.simulateLatency(true);
    }

    getRoles(): Observable<Role[]> {
        const roles = this.ls.getItem<Role[]>(ROLES_KEY) || [];
        return this.mockApi.simulateLatency(roles);
    }

    getRole(id: string): Observable<Role | undefined> {
        const roles = this.ls.getItem<Role[]>(ROLES_KEY) || [];
        const role = roles.find(r => r.id === id);
        return this.mockApi.simulateLatency(role);
    }

    createRole(role: Role): Observable<Role> {
        const roles = this.ls.getItem<Role[]>(ROLES_KEY) || [];
        if (roles.some(r => r.name === role.name)) {
            return this.mockApi.simulateError('Role name already exists');
        }

        role.id = role.id || 'role_' + new Date().getTime();
        roles.push(role);
        this.ls.setItem(ROLES_KEY, roles);
        return this.mockApi.simulateLatency(role);
    }

    updateRole(role: Role): Observable<Role> {
        const roles = this.ls.getItem<Role[]>(ROLES_KEY) || [];
        const index = roles.findIndex(r => r.id === role.id);
        if (index !== -1) {
            if (roles.some(r => r.name === role.name && r.id !== role.id)) {
                return this.mockApi.simulateError('Role name already exists');
            }

            roles[index] = role;
            this.ls.setItem(ROLES_KEY, roles);
            return this.mockApi.simulateLatency(role);
        }
        return this.mockApi.simulateError('Role not found');
    }

    deleteRole(id: string): Observable<boolean> {
        const users = this.ls.getItem<User[]>(USERS_KEY) || [];
        const isAssigned = users.some(u => u.roleId === id);

        if (isAssigned) {
            return this.mockApi.simulateError('Role is assigned to one or more users.');
        }

        const roles = this.ls.getItem<Role[]>(ROLES_KEY) || [];
        const newRoles = roles.filter(r => r.id !== id);
        this.ls.setItem(ROLES_KEY, newRoles);
        return this.mockApi.simulateLatency(true);
    }
}
