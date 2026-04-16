export interface Task {
  id?: number;
  name: string;        // backend: VarChar(150)
  description: string; // backend: VarChar(200)
  priority: boolean;
  user_id: number;     // Relación con User.id
  created_at?: Date;
}
