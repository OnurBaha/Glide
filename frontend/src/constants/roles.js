export const Roles = {
  ADMIN: 'Admin',
  PROJECT_MANAGER: 'Project Manager',
  MEMBER: 'Member',
  GUEST: 'Guest'
};

export function canManageSystem(role) {
  return role === Roles.ADMIN;
}

export function canManageProjects(role) {
  return role === Roles.ADMIN || role === Roles.PROJECT_MANAGER;
}

export function canEditCycles(role) {
  return role !== Roles.GUEST;
}

export function hasRole(userRole, allowedRoles = []) {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  return allowedRoles.includes(userRole);
}
