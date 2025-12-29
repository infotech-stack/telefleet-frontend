import api from './headerApi';
import type { Role, FullRole } from '../types/roleTypes';

class RoleService {
  static async getAllRoles(): Promise<Role[]> {
    try {
      const response = await api.get('/roles');

      return response.data.data.map((role: FullRole) => ({
        id: role.id,
        name: role.name,
      }));
    } catch (error) {
      console.error('Error fetching roles:', error);
      return [];
    }
  }

  static async getRoleById(id: number): Promise<Role | undefined> {
    const roles = await this.getAllRoles();
    return roles.find(role => role.id === id);
  }
}

export default RoleService;
