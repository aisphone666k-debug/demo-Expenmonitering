import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { PurchaseDashboardComponent } from './components/purchase-dashboard/purchase-dashboard.component';
import { DepartmentDashboardComponent } from './components/department-dashboard/department-dashboard.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'purchase', component: PurchaseDashboardComponent },
  { path: 'department', component: DepartmentDashboardComponent },
  { path: '**', redirectTo: 'login' }
];

