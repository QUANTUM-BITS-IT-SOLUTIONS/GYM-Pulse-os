export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      attendance: {
        Row: {
          branch_id: string
          check_in: string
          check_out: string | null
          class_id: string | null
          date: string
          id: string
          member_id: string
          trainer_id: string | null
          type: Database["public"]["Enums"]["attendance_type"]
        }
        Insert: {
          branch_id: string
          check_in: string
          check_out?: string | null
          class_id?: string | null
          date: string
          id: string
          member_id: string
          trainer_id?: string | null
          type?: Database["public"]["Enums"]["attendance_type"]
        }
        Update: {
          branch_id?: string
          check_in?: string
          check_out?: string | null
          class_id?: string | null
          date?: string
          id?: string
          member_id?: string
          trainer_id?: string | null
          type?: Database["public"]["Enums"]["attendance_type"]
        }
        Relationships: [
          {
            foreignKeyName: "attendance_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          branch_id: string
          details: string
          entity_id: string
          entity_type: string
          id: string
          new_value: string | null
          old_value: string | null
          timestamp: string
          user_id: string
        }
        Insert: {
          action: string
          branch_id: string
          details?: string
          entity_id: string
          entity_type: string
          id: string
          new_value?: string | null
          old_value?: string | null
          timestamp?: string
          user_id: string
        }
        Update: {
          action?: string
          branch_id?: string
          details?: string
          entity_id?: string
          entity_type?: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          timestamp?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          address: string
          area_sq_ft: number
          created_at: string
          id: string
          name: string
        }
        Insert: {
          address: string
          area_sq_ft?: number
          created_at?: string
          id: string
          name: string
        }
        Update: {
          address?: string
          area_sq_ft?: number
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      class_sessions: {
        Row: {
          branch_id: string
          capacity: number
          category: string
          day_of_week: Database["public"]["Enums"]["day_of_week"]
          end_time: string
          id: string
          name: string
          price_per_session: number
          start_time: string
          trainer_id: string
        }
        Insert: {
          branch_id: string
          capacity?: number
          category?: string
          day_of_week: Database["public"]["Enums"]["day_of_week"]
          end_time: string
          id: string
          name: string
          price_per_session?: number
          start_time: string
          trainer_id: string
        }
        Update: {
          branch_id?: string
          capacity?: number
          category?: string
          day_of_week?: Database["public"]["Enums"]["day_of_week"]
          end_time?: string
          id?: string
          name?: string
          price_per_session?: number
          start_time?: string
          trainer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_sessions_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_sessions_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      gym_packages: {
        Row: {
          branch_id: string
          category: Database["public"]["Enums"]["package_category"]
          duration_months: number
          id: string
          includes_pt: boolean
          name: string
          price: number
          pt_sessions_per_month: number
          trainer_cost_allocation: number
        }
        Insert: {
          branch_id: string
          category?: Database["public"]["Enums"]["package_category"]
          duration_months: number
          id: string
          includes_pt?: boolean
          name: string
          price: number
          pt_sessions_per_month?: number
          trainer_cost_allocation?: number
        }
        Update: {
          branch_id?: string
          category?: Database["public"]["Enums"]["package_category"]
          duration_months?: number
          id?: string
          includes_pt?: boolean
          name?: string
          price?: number
          pt_sessions_per_month?: number
          trainer_cost_allocation?: number
        }
        Relationships: [
          {
            foreignKeyName: "gym_packages_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          avatar_url: string | null
          branch_id: string
          class_variety_index: number
          email: string
          engagement_streak: number
          id: string
          join_date: string
          last_visit: string | null
          name: string
          package_id: string | null
          phone: string
          pt_interaction_count: number
          renewal_date: string
          satisfaction_rating: number
          status: Database["public"]["Enums"]["member_status"]
          total_revenue: number
          trainer_id: string | null
        }
        Insert: {
          avatar_url?: string | null
          branch_id: string
          class_variety_index?: number
          email?: string
          engagement_streak?: number
          id: string
          join_date?: string
          last_visit?: string | null
          name: string
          package_id?: string | null
          phone?: string
          pt_interaction_count?: number
          renewal_date?: string
          satisfaction_rating?: number
          status?: Database["public"]["Enums"]["member_status"]
          total_revenue?: number
          trainer_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          branch_id?: string
          class_variety_index?: number
          email?: string
          engagement_streak?: number
          id?: string
          join_date?: string
          last_visit?: string | null
          name?: string
          package_id?: string | null
          phone?: string
          pt_interaction_count?: number
          renewal_date?: string
          satisfaction_rating?: number
          status?: Database["public"]["Enums"]["member_status"]
          total_revenue?: number
          trainer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "members_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "members_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "gym_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "members_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "trainers"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          branch_id: string
          date: string
          id: string
          is_refund: boolean
          member_id: string
          notes: string | null
          package_id: string | null
          payment_mode: Database["public"]["Enums"]["payment_mode"]
          status: Database["public"]["Enums"]["payment_status"]
          type: Database["public"]["Enums"]["payment_type"]
        }
        Insert: {
          amount: number
          branch_id: string
          date: string
          id: string
          is_refund?: boolean
          member_id: string
          notes?: string | null
          package_id?: string | null
          payment_mode?: Database["public"]["Enums"]["payment_mode"]
          status?: Database["public"]["Enums"]["payment_status"]
          type?: Database["public"]["Enums"]["payment_type"]
        }
        Update: {
          amount?: number
          branch_id?: string
          date?: string
          id?: string
          is_refund?: boolean
          member_id?: string
          notes?: string | null
          package_id?: string | null
          payment_mode?: Database["public"]["Enums"]["payment_mode"]
          status?: Database["public"]["Enums"]["payment_status"]
          type?: Database["public"]["Enums"]["payment_type"]
        }
        Relationships: [
          {
            foreignKeyName: "payments_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "gym_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          branch_id: string | null
          created_at: string
          full_name: string | null
          id: string
        }
        Insert: {
          avatar_url?: string | null
          branch_id?: string | null
          created_at?: string
          full_name?: string | null
          id: string
        }
        Update: {
          avatar_url?: string | null
          branch_id?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      trainers: {
        Row: {
          avatar_url: string | null
          branch_id: string
          commission_rate: number
          email: string
          id: string
          join_date: string
          name: string
          phone: string
          salary: number
          specialization: string
        }
        Insert: {
          avatar_url?: string | null
          branch_id: string
          commission_rate?: number
          email?: string
          id: string
          join_date?: string
          name: string
          phone?: string
          salary?: number
          specialization?: string
        }
        Update: {
          avatar_url?: string | null
          branch_id?: string
          commission_rate?: number
          email?: string
          id?: string
          join_date?: string
          name?: string
          phone?: string
          salary?: number
          specialization?: string
        }
        Relationships: [
          {
            foreignKeyName: "trainers_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      transformation_records: {
        Row: {
          body_fat: number | null
          branch_id: string
          date: string
          id: string
          member_id: string
          muscle_mass: number | null
          notes: string | null
          weight: number
        }
        Insert: {
          body_fat?: number | null
          branch_id: string
          date: string
          id: string
          member_id: string
          muscle_mass?: number | null
          notes?: string | null
          weight: number
        }
        Update: {
          body_fat?: number | null
          branch_id?: string
          date?: string
          id?: string
          member_id?: string
          muscle_mass?: number | null
          notes?: string | null
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "transformation_records_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transformation_records_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          linked_trainer_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          linked_trainer_id?: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          linked_trainer_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_branch: { Args: { _user_id: string }; Returns: string }
      get_user_trainer_id: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "founder" | "manager" | "trainer"
      attendance_type: "gym" | "class" | "pt"
      day_of_week: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"
      member_status: "active" | "inactive" | "frozen"
      package_category: "basic" | "standard" | "premium" | "elite"
      payment_mode: "cash" | "emi" | "advance" | "online"
      payment_status: "paid" | "overdue" | "partial" | "refunded"
      payment_type: "membership" | "pt" | "class" | "addon"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["founder", "manager", "trainer"],
      attendance_type: ["gym", "class", "pt"],
      day_of_week: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      member_status: ["active", "inactive", "frozen"],
      package_category: ["basic", "standard", "premium", "elite"],
      payment_mode: ["cash", "emi", "advance", "online"],
      payment_status: ["paid", "overdue", "partial", "refunded"],
      payment_type: ["membership", "pt", "class", "addon"],
    },
  },
} as const
