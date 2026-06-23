import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { PurchaseDashboardComponent } from './components/purchase-dashboard/purchase-dashboard.component';
import { DepartmentDashboardComponent } from './components/department-dashboard/department-dashboard.component';
import { EcosystemComponent } from './components/ecosystem/ecosystem.component';

export const routes: Routes = [
  { path: '', redirectTo: 'ecosystem', pathMatch: 'full' },
  { path: 'ecosystem', component: EcosystemComponent },
  { path: 'login', component: LoginComponent },
  { path: 'purchase', component: PurchaseDashboardComponent },
  { path: 'department', component: DepartmentDashboardComponent },
  { path: '**', redirectTo: 'ecosystem' }
];
