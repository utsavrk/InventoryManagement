import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    {
        path: 'main',
        loadComponent: () => import('./core/components/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
        canActivate: [authGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
                canActivate: [roleGuard],
                data: { permissions: ['view_dashboard'] }
            },
            {
                path: 'users',
                loadComponent: () => import('./features/admin/users/user-list/user-list.component').then(m => m.UserListComponent),
                canActivate: [roleGuard],
                data: { permissions: ['manage_users'] }
            },
            {
                path: 'users/new',
                loadComponent: () => import('./features/admin/users/user-form/user-form.component').then(m => m.UserFormComponent),
                canActivate: [roleGuard],
                data: { permissions: ['manage_users'] }
            },
            {
                path: 'users/:id',
                loadComponent: () => import('./features/admin/users/user-form/user-form.component').then(m => m.UserFormComponent),
                canActivate: [roleGuard],
                data: { permissions: ['manage_users'] }
            },
            {
                path: 'roles',
                loadComponent: () => import('./features/admin/roles/role-list/role-list.component').then(m => m.RoleListComponent),
                canActivate: [roleGuard],
                data: { permissions: ['manage_roles'] }
            },
            {
                path: 'roles/new',
                loadComponent: () => import('./features/admin/roles/role-form/role-form.component').then(m => m.RoleFormComponent),
                canActivate: [roleGuard],
                data: { permissions: ['manage_roles'] }
            },
            {
                path: 'roles/:id',
                loadComponent: () => import('./features/admin/roles/role-form/role-form.component').then(m => m.RoleFormComponent),
                canActivate: [roleGuard],
                data: { permissions: ['manage_roles'] }
            },
            {
                path: 'inventory',
                loadComponent: () => import('./features/inventory/item-list/item-list.component').then(m => m.ItemListComponent),
                canActivate: [roleGuard],
                data: { permissions: ['view_items'] }
            },
            {
                path: 'inventory/new',
                loadComponent: () => import('./features/inventory/item-form/item-form.component').then(m => m.ItemFormComponent),
                canActivate: [roleGuard],
                data: { permissions: ['manage_items'] }
            },
            {
                path: 'inventory/:id',
                loadComponent: () => import('./features/inventory/item-form/item-form.component').then(m => m.ItemFormComponent),
                canActivate: [roleGuard],
                data: { permissions: ['manage_items'] }
            },
            {
                path: 'sales',
                redirectTo: 'sales/history',
                pathMatch: 'full'
            },
            {
                path: 'sales/history',
                loadComponent: () => import('./features/sales/sales-history/sales-history.component').then(m => m.SalesHistoryComponent),
                canActivate: [roleGuard],
                data: { permissions: ['view_sales'] }
            },
            {
                path: 'sales/entry',
                loadComponent: () => import('./features/sales/sales-entry/sales-entry.component').then(m => m.SalesEntryComponent),
                canActivate: [roleGuard],
                data: { permissions: ['make_sales'] }
            },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        ]
    },
    { path: '', redirectTo: 'main', pathMatch: 'full' },
    { path: '**', redirectTo: 'main' }
];
