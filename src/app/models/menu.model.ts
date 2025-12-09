export interface Menu {
  id: number;
  key: string;
  title: string;
  description: string;
  icon: string;
  url: string;
  parentId: number | null;
  order: number;
  isActive: boolean;
  children: Menu[];
}

export interface MenuResponse {
  success: boolean;
  data: Menu[];
  message?: string;
}