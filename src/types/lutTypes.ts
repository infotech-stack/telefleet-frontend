export interface Role {
  id: number;
  name: string;
}

export interface LeadStatus {

  id: number;
  name: string;
  color: string;
  bgcolor: string;

}

export interface CallStatus {
  id: number;
  status: string;
}

export interface LeadOutcome {
  id: number;
  outcome: string;
}

export interface LookupTables {
  roles: Role[];
  leadStatuses: LeadStatus[];
  callStatuses: CallStatus[];
  leadOutcomes: LeadOutcome[];
}
