export interface Permission {
  id: string;
  name: string;
  description: string;
}

export interface Role {
  id: string;
  name: string;
  permissions: string[];
}

export const PERMISSIONS = {
  MANAGE_USERS: 'manage_users',
  MANAGE_ROLES: 'manage_roles',
  VIEW_ITEMS: 'view_items',
  MANAGE_ITEMS: 'manage_items',
  VIEW_SALES: 'view_sales',
  MAKE_SALES: 'make_sales',
  VIEW_DASHBOARD: 'view_dashboard'
};
