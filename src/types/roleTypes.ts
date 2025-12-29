export interface Role {
  id: number;
  name: string;
}

export interface FullRole extends Role {
  description: string;
  created_at: string;
}
