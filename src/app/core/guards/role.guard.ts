import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isLoggedIn()) {
        return router.createUrlTree(['/login']);
    }

    const requiredRole = route.data['role'] as string;
    const requiredPermissions = route.data['permissions'] as string[];

    if (requiredRole) {
        const currentRole = authService.currentRole();
        if (currentRole && (currentRole.name === requiredRole || currentRole.id === requiredRole)) {
            return true;
        }
    }

    if (requiredPermissions && requiredPermissions.length > 0) {
        const hasAll = requiredPermissions.every(p => authService.hasPermission(p));
        const hasAny = requiredPermissions.some(p => authService.hasPermission(p));

        if (hasAny) {
            return true;
        }
    }

    console.warn('Access denied. User does not have required permissions.');
    return false;
};
