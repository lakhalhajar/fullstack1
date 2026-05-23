export type PropertyStatus = 'active' | 'pending' | 'sold';
export type ClientStatus = 'hot' | 'warm' | 'cold';

export interface PropertySpecifications {
  bedrooms?: number;
  bathrooms?: number;
  area_sqft?: number;
  floors?: number;
  garage?: boolean;
  pool?: boolean;
  year_built?: number;
  type?: string;
  units?: number;
  parking_spaces?: number;
}

export interface Property {
  id: string;
  name: string;
  location: string;
  price: number;
  status: PropertyStatus;
  image_url: string;
  specifications: PropertySpecifications;
  created_at: string;
  updated_at: string;
}

export interface CrmClient {
  id: string;
  name: string;
  email: string;
  interest: string;
  budget: number;
  transaction_score: number;
  status: ClientStatus;
  created_at: string;
  updated_at: string;
}

export interface AnalyticRecord {
  id: string;
  metric_name: string;
  metric_value: number;
  timestamp: string;
  property_id: string | null;
  client_id: string | null;
  created_at: string;
  updated_at: string;
}

export type PropertyInsert = Omit<Property, 'id' | 'created_at' | 'updated_at'>;
export type PropertyUpdate = Partial<PropertyInsert>;
export type CrmClientInsert = Omit<CrmClient, 'id' | 'created_at' | 'updated_at'>;
export type CrmClientUpdate = Partial<CrmClientInsert>;

export interface Database {
  public: {
    Tables: {
      properties: {
        Row: Property;
        Insert: PropertyInsert & { id?: string; created_at?: string; updated_at?: string };
        Update: PropertyUpdate & { id?: string; updated_at?: string };
      };
      crm_clients: {
        Row: CrmClient;
        Insert: CrmClientInsert & { id?: string; created_at?: string; updated_at?: string };
        Update: CrmClientUpdate & { id?: string; updated_at?: string };
      };
      analytics: {
        Row: AnalyticRecord;
        Insert: Omit<AnalyticRecord, 'id' | 'created_at' | 'updated_at'> & { id?: string };
        Update: Partial<Omit<AnalyticRecord, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
  };
}
