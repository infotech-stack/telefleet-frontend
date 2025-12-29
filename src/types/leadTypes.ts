export type LeadStatus = "assigned" | "completed" | "reassigned" | "not_picked" | "pending" |"total";

export interface Lead {
  lead_id(arg0: string, lead_id: any, arg2: string, status: string, arg4: string, notes: string): unknown;
  lead_status: string;
  id: number;
  unique_query_id: string;
  status: string;
  final_status: string;
  subject: string;
  user_id: number | null;
  username: string | null;
  previous_telecaller?: string;
  reassigned?: boolean;
  query_mcat_name: string;
  query_product_name: string;
  query_message: string;
  query_time: string;
  query_type: string;
  receiver_catalog: string | null;
  receiver_mobile: string | null;
  sender_name: string;
  sender_company: string;
  sender_address: string;
  sender_city: string;
  sender_state: string;
  sender_pincode: string;
  sender_country_iso: string;
  sender_mobile: string;
  sender_mobile_alt: string;
  sender_email: string;
  sender_email_alt: string;
  sender_phone: string;
  sender_phone_alt: string;
  call_duration: string;
  call_status: string | null;
}

export interface LeadBucket {
  count: number;
  leads: Lead[];
}

export interface LeadsApiResponse {
  success: boolean;
  message: string;
  data: {
    data: any;
    leads: {
      assigned: LeadBucket;
      completed: LeadBucket;
      not_picked: LeadBucket;
      reassigned: LeadBucket;
      pending?: LeadBucket;
      total_leads: number;
    };
  };
}

export interface ProcessedLeads {
  leads: Lead[];
  counts: {
    assigned: number | any;
    completed: number | any;
    not_picked: number | any;
    reassigned: number | any;
    pending: number | any;
    total_leads: number | any;
  };
}
