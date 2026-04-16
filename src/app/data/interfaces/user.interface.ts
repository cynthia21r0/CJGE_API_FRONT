export interface User {
  id?: number;
  name: string;      // backend: VarChar(200)
  lastname: string;  // backend: VarChar(300)
  username: string;  // backend: VarChar(100) @unique
  password?: string;
  hash?: string | null; // Usado para sesiones en tu backend
  created_at?: Date;
}
