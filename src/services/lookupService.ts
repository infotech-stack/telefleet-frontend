import { getLookupTables } from './lookupApi';
import type { LookupTables } from '../types/lutTypes';

const STORAGE_KEY = 'telefleet_lut';

class LookupService {
  private static cached: LookupTables | null = null;

  static async getLookups(): Promise<LookupTables> {
    if (this.cached) return this.cached;

    const cached = sessionStorage.getItem(STORAGE_KEY);
    if (cached) {
      this.cached = JSON.parse(cached) as LookupTables;
      return this.cached;
    }

    const lookups = await getLookupTables();
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(lookups));
    this.cached = lookups;
    return lookups;
  }

  static clearCache() {
    sessionStorage.removeItem(STORAGE_KEY);
    this.cached = null;
  }
  static async getLeadStatuses() {
    const lut = await this.getLookups();
    return lut.leadStatuses || [];
  }

  static async getCallStatuses() {
    const lut = await this.getLookups();
    return lut.callStatuses || [];
  }

  static async getLeadOutcomes() {
    const lut = await this.getLookups();
    return lut.leadOutcomes || [];
  }

//   // Getters
//   static async getLeadStatuses() {
//     const lut = await this.getLookups();
//     return lut.leadStatuses || [];
//   }

  static async getRoles() {
    const lut = await this.getLookups();
    return lut.roles || [];
  }

  // Finders
  static async findRoleName(roleId: number) {
    const roles = await this.getRoles();
    return roles.find(r => r.id === roleId)?.name || '';
  }

    static async findLeadStatus(statusId: number) {
    const statuses = await this.getLeadStatuses();
    return (
      statuses.find(s => s.id === statusId) || {
        name: 'Unknown',
        color: '#374151',
        bgcolor: '#F3F4F6',
      }
    );
  }

}

export default LookupService;
