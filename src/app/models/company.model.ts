export interface Company {
  id: number;
  name: string;
  taxNumber: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  isActive: boolean;
}

export interface Workplace {
  id: number;
  companyId: number;
  name: string;
  address: string;
  phone: string;
  description: string;
  managerId: number | null;
  isActive: boolean;
  companyName?: string; // Join ile gelen firma adı
  managerName?: string; // Join ile gelen yönetici adı
}

export interface CompanyCreateRequest {
  name: string;
  taxNumber: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  isActive: boolean;
}

export interface WorkplaceCreateRequest {
  companyId: number;
  name: string;
  address: string;
  phone: string;
  description: string;
  managerId: number | null;
  isActive: boolean;
}

export interface CompanyWithWorkplaces extends Company {
  workplaces: Workplace[];
}