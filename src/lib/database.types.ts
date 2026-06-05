export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      shelves: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          capacity: number;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          capacity?: number;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          capacity?: number;
          sort_order?: number;
          created_at?: string;
        };
      };
      compounds: {
        Row: {
          id: string;
          user_id: string;
          shelf_id: string;
          name: string;
          dose: string;
          frequency: string;
          total_volume: string | null;
          source: string | null;
          admin_type: string;
          notes: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          shelf_id: string;
          name: string;
          dose?: string;
          frequency?: string;
          total_volume?: string | null;
          source?: string | null;
          admin_type?: string;
          notes?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          shelf_id?: string;
          name?: string;
          dose?: string;
          frequency?: string;
          total_volume?: string | null;
          source?: string | null;
          admin_type?: string;
          notes?: string | null;
          sort_order?: number;
          created_at?: string;
        };
      };
    };
  };
}

export type ShelfRow = Database["public"]["Tables"]["shelves"]["Row"];
export type CompoundRow = Database["public"]["Tables"]["compounds"]["Row"];
