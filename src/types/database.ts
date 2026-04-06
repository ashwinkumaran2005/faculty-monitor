export interface Database {
  public: {
    Tables: {
      departments: {
        Row: {
          id: string;
          name: string;
          code: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          code: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          code?: string;
          created_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: 'faculty' | 'admin' | 'principal';
          department_id: string | null;
          photo_url: string | null;
          qualification: string | null;
          experience_years: number;
          phone: string | null;
          designation: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role: 'faculty' | 'admin' | 'principal';
          department_id?: string | null;
          photo_url?: string | null;
          qualification?: string | null;
          experience_years?: number;
          phone?: string | null;
          designation?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: 'faculty' | 'admin' | 'principal';
          department_id?: string | null;
          photo_url?: string | null;
          qualification?: string | null;
          experience_years?: number;
          phone?: string | null;
          designation?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      contribution_categories: {
        Row: {
          id: string;
          name: string;
          code: string;
          description: string | null;
          weightage: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          code: string;
          description?: string | null;
          weightage?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          code?: string;
          description?: string | null;
          weightage?: number;
          is_active?: boolean;
          created_at?: string;
        };
      };
      contributions: {
        Row: {
          id: string;
          faculty_id: string;
          category_id: string;
          title: string;
          description: string | null;
          contribution_date: string;
          venue: string | null;
          evidence_url: string | null;
          score: number;
          status: 'draft' | 'submitted' | 'approved' | 'rejected';
          submitted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          faculty_id: string;
          category_id: string;
          title: string;
          description?: string | null;
          contribution_date: string;
          venue?: string | null;
          evidence_url?: string | null;
          score?: number;
          status?: 'draft' | 'submitted' | 'approved' | 'rejected';
          submitted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          faculty_id?: string;
          category_id?: string;
          title?: string;
          description?: string | null;
          contribution_date?: string;
          venue?: string | null;
          evidence_url?: string | null;
          score?: number;
          status?: 'draft' | 'submitted' | 'approved' | 'rejected';
          submitted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      contribution_approvals: {
        Row: {
          id: string;
          contribution_id: string;
          reviewer_id: string;
          action: 'approved' | 'rejected';
          remarks: string | null;
          reviewed_at: string;
        };
        Insert: {
          id?: string;
          contribution_id: string;
          reviewer_id: string;
          action: 'approved' | 'rejected';
          remarks?: string | null;
          reviewed_at?: string;
        };
        Update: {
          id?: string;
          contribution_id?: string;
          reviewer_id?: string;
          action?: 'approved' | 'rejected';
          remarks?: string | null;
          reviewed_at?: string;
        };
      };
    };
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Department = Database['public']['Tables']['departments']['Row'];
export type ContributionCategory = Database['public']['Tables']['contribution_categories']['Row'];
export type Contribution = Database['public']['Tables']['contributions']['Row'];
export type ContributionApproval = Database['public']['Tables']['contribution_approvals']['Row'];
