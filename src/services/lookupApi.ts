import api from './headerApi';
import type { LookupTables } from '../types/lutTypes';

// Only raw API calls
export const getLookupTables = async (): Promise<LookupTables> => {
  const response = await api.get<{ data: LookupTables }>('/lut');
  return response.data.data;
};
