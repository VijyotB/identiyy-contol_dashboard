import { Routes } from '@angular/router';
import { ShellComponent } from './shell/shell.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      {
        path: 'overview',
        loadComponent: () => import('./pages/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/users/users.component').then((m) => m.UsersComponent),
      },
      {
        path: 'provisioning',
        loadComponent: () =>
          import('./pages/provisioning/provisioning.component').then((m) => m.ProvisioningComponent),
      },
      {
        path: 'conflicts',
        loadComponent: () => import('./pages/conflicts/conflicts.component').then((m) => m.ConflictsComponent),
      },
      {
        path: 'controls-matrix',
        loadComponent: () =>
          import('./pages/controls-matrix/controls-matrix.component').then((m) => m.ControlsMatrixComponent),
      },
      {
        path: 'audit-log',
        loadComponent: () => import('./pages/audit-log/audit-log.component').then((m) => m.AuditLogComponent),
      },
    ],
  },
];
