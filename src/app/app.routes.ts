import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { EmployeesComponent } from './employees/employees.component';
import { LeavesComponent } from './leaves/leaves.component';
import { SettingsComponent } from './settings/settings.component';
import { SecurityComponent } from './security/security.component';
import { CompaniesComponent } from './components/companies/companies.component';
import { WorkplacesComponent } from './components/workplaces/workplaces.component';
import { StokComponent } from './components/stok/stok.component';
import { CariHesapComponent } from './components/cari-hesap/cari-hesap.component';
import { FaturaComponent } from './components/fatura/fatura.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'employees', component: EmployeesComponent, canActivate: [authGuard] },
  { path: 'leaves', component: LeavesComponent, canActivate: [authGuard] },
  { path: 'companies', component: CompaniesComponent, canActivate: [authGuard] },
  { path: 'workplaces', component: WorkplacesComponent, canActivate: [authGuard] },
  { path: 'stok', component: StokComponent, canActivate: [authGuard] },
  { path: 'cari-hesap', component: CariHesapComponent, canActivate: [authGuard] },
  { path: 'fatura', component: FaturaComponent, canActivate: [authGuard] },
  { path: 'settings', component: SettingsComponent, canActivate: [authGuard] },
  { path: 'security', component: SecurityComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '/login' }
];

