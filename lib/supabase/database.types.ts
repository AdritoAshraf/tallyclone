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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      changelog_entries: {
        Row: {
          created_at: string
          description: string
          highlights: string[]
          id: string
          is_published: boolean
          published_at: string
          tag: Database["public"]["Enums"]["change_tag"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          highlights?: string[]
          id?: string
          is_published?: boolean
          published_at?: string
          tag?: Database["public"]["Enums"]["change_tag"]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          highlights?: string[]
          id?: string
          is_published?: boolean
          published_at?: string
          tag?: Database["public"]["Enums"]["change_tag"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: Database["public"]["Enums"]["contact_status"]
          topic: Database["public"]["Enums"]["contact_topic"]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: Database["public"]["Enums"]["contact_status"]
          topic?: Database["public"]["Enums"]["contact_topic"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: Database["public"]["Enums"]["contact_status"]
          topic?: Database["public"]["Enums"]["contact_topic"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      domains: {
        Row: {
          added_at: string
          created_at: string
          domain: string
          id: string
          ssl_status: Database["public"]["Enums"]["ssl_status"]
          status: Database["public"]["Enums"]["domain_status"]
          updated_at: string
          verification_token: string
          verified_at: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          created_at?: string
          domain: string
          id?: string
          ssl_status?: Database["public"]["Enums"]["ssl_status"]
          status?: Database["public"]["Enums"]["domain_status"]
          updated_at?: string
          verification_token?: string
          verified_at?: string | null
          workspace_id: string
        }
        Update: {
          added_at?: string
          created_at?: string
          domain?: string
          id?: string
          ssl_status?: Database["public"]["Enums"]["ssl_status"]
          status?: Database["public"]["Enums"]["domain_status"]
          updated_at?: string
          verification_token?: string
          verified_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "domains_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_request_comments: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          request_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          request_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          request_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_request_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feature_request_comments_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "feature_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_request_votes: {
        Row: {
          created_at: string
          request_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          request_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          request_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_request_votes_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "feature_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feature_request_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_requests: {
        Row: {
          author_id: string | null
          category: Database["public"]["Enums"]["feature_category"]
          created_at: string
          description: string
          id: string
          status: Database["public"]["Enums"]["feature_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          category: Database["public"]["Enums"]["feature_category"]
          created_at?: string
          description?: string
          id?: string
          status?: Database["public"]["Enums"]["feature_status"]
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          category?: Database["public"]["Enums"]["feature_category"]
          created_at?: string
          description?: string
          id?: string
          status?: Database["public"]["Enums"]["feature_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_requests_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      form_blocks: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          description: string | null
          form_id: string
          id: string
          options: NonNullable<Json>
          placeholder: string | null
          position: number
          required: boolean
          title: string
          type: Database["public"]["Enums"]["block_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          form_id: string
          id?: string
          options?: NonNullable<Json>
          placeholder?: string | null
          position?: number
          required?: boolean
          title?: string
          type?: Database["public"]["Enums"]["block_type"]
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          description?: string | null
          form_id?: string
          id?: string
          options?: NonNullable<Json>
          placeholder?: string | null
          position?: number
          required?: boolean
          title?: string
          type?: Database["public"]["Enums"]["block_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_blocks_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
        ]
      }
      form_views: {
        Row: {
          form_id: string
          id: number
          referrer: string | null
          viewed_at: string
          visitor_id: string | null
        }
        ComputedFields: never
        Insert: {
          form_id: string
          id?: never
          referrer?: string | null
          viewed_at?: string
          visitor_id?: string | null
        }
        Update: {
          form_id?: string
          id?: never
          referrer?: string | null
          viewed_at?: string
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_views_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
        ]
      }
      forms: {
        Row: {
          cover_url: string | null
          created_at: string
          custom_domain_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          design: NonNullable<Json>
          id: string
          logo_url: string | null
          name: string
          notify_on_submission: boolean
          owner_id: string | null
          published_at: string | null
          redirect_url: string | null
          share_slug: string
          status: Database["public"]["Enums"]["form_status"]
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string
          custom_domain_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          design?: NonNullable<Json>
          id?: string
          logo_url?: string | null
          name?: string
          notify_on_submission?: boolean
          owner_id?: string | null
          published_at?: string | null
          redirect_url?: string | null
          share_slug?: string
          status?: Database["public"]["Enums"]["form_status"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          custom_domain_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          design?: NonNullable<Json>
          id?: string
          logo_url?: string | null
          name?: string
          notify_on_submission?: boolean
          owner_id?: string | null
          published_at?: string | null
          redirect_url?: string | null
          share_slug?: string
          status?: Database["public"]["Enums"]["form_status"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forms_custom_domain_fkey"
            columns: ["custom_domain_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "domains"
            referencedColumns: ["id", "workspace_id"]
          },
          {
            foreignKeyName: "forms_deleted_by_fkey"
            columns: ["deleted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forms_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forms_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      help_guides: {
        Row: {
          category: Database["public"]["Enums"]["guide_category"]
          created_at: string
          excerpt: string
          id: string
          is_published: boolean
          popular: boolean
          read_time: string
          sections: NonNullable<Json>
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["guide_category"]
          created_at?: string
          excerpt?: string
          id?: string
          is_published?: boolean
          popular?: boolean
          read_time?: string
          sections?: NonNullable<Json>
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["guide_category"]
          created_at?: string
          excerpt?: string
          id?: string
          is_published?: boolean
          popular?: boolean
          read_time?: string
          sections?: NonNullable<Json>
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          language: string
          notification_mentions: boolean
          notification_new_submissions: boolean
          notification_product_updates: boolean
          notification_weekly_digest: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string
          id: string
          language?: string
          notification_mentions?: boolean
          notification_new_submissions?: boolean
          notification_product_updates?: boolean
          notification_weekly_digest?: boolean
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          language?: string
          notification_mentions?: boolean
          notification_new_submissions?: boolean
          notification_product_updates?: boolean
          notification_weekly_digest?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      submission_answers: {
        Row: {
          block_id: string
          created_at: string
          id: number
          submission_id: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          block_id: string
          created_at?: string
          id?: never
          submission_id: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          block_id?: string
          created_at?: string
          id?: never
          submission_id?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "submission_answers_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "form_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submission_answers_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          completed: boolean
          created_at: string
          form_id: string
          id: string
          metadata: NonNullable<Json>
          respondent_id: string | null
          resume_token: string
          started_at: string
          submitted_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          form_id: string
          id?: string
          metadata?: NonNullable<Json>
          respondent_id?: string | null
          resume_token?: string
          started_at?: string
          submitted_at?: string | null
          updated_at?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          form_id?: string
          id?: string
          metadata?: NonNullable<Json>
          respondent_id?: string | null
          resume_token?: string
          started_at?: string
          submitted_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_respondent_id_fkey"
            columns: ["respondent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      templates: {
        Row: {
          accent: Database["public"]["Enums"]["template_accent"]
          category: Database["public"]["Enums"]["template_category"]
          created_at: string
          definition: NonNullable<Json>
          description: string
          fields_count: number
          id: string
          is_published: boolean
          slug: string
          title: string
          updated_at: string
          uses_count: number
        }
        ComputedFields: never
        Insert: {
          accent?: Database["public"]["Enums"]["template_accent"]
          category: Database["public"]["Enums"]["template_category"]
          created_at?: string
          definition?: NonNullable<Json>
          description?: string
          fields_count?: number
          id?: string
          is_published?: boolean
          slug: string
          title: string
          updated_at?: string
          uses_count?: number
        }
        Update: {
          accent?: Database["public"]["Enums"]["template_accent"]
          category?: Database["public"]["Enums"]["template_category"]
          created_at?: string
          definition?: NonNullable<Json>
          description?: string
          fields_count?: number
          id?: string
          is_published?: boolean
          slug?: string
          title?: string
          updated_at?: string
          uses_count?: number
        }
        Relationships: []
      }
      workspace_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          role: Database["public"]["Enums"]["workspace_role"]
          status: Database["public"]["Enums"]["invitation_status"]
          token: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["workspace_role"]
          status?: Database["public"]["Enums"]["invitation_status"]
          token?: string
          workspace_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["workspace_role"]
          status?: Database["public"]["Enums"]["invitation_status"]
          token?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_invitations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          id: string
          joined_at: string
          last_active_at: string
          role: Database["public"]["Enums"]["workspace_role"]
          status: Database["public"]["Enums"]["member_status"]
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          last_active_at?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          status?: Database["public"]["Enums"]["member_status"]
          user_id: string
          workspace_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          last_active_at?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          status?: Database["public"]["Enums"]["member_status"]
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_id: string
          plan: Database["public"]["Enums"]["plan_tier"]
          show_branding: boolean
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_id: string
          plan?: Database["public"]["Enums"]["plan_tier"]
          show_branding?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          plan?: Database["public"]["Enums"]["plan_tier"]
          show_branding?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspaces_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_workspace_invitation: {
        Args: { p_token: string }
        Returns: string
      }
      save_partial_submission: {
        Args: { p_answers?: Json; p_form_id: string; p_resume_token: string }
        Returns: string
      }
      submit_form: {
        Args: { p_answers?: Json; p_form_id: string; p_resume_token?: string }
        Returns: string
      }
    }
    Enums: {
      block_type:
        | "short_answer"
        | "long_text"
        | "email"
        | "number"
        | "phone"
        | "url"
        | "date"
        | "date_range"
        | "multiple_choice"
        | "checkboxes"
        | "dropdown"
        | "rating"
        | "file_upload"
        | "hidden_field"
        | "calculator"
        | "statement"
      change_tag: "new" | "improved" | "fixed"
      contact_status: "open" | "resolved" | "closed"
      contact_topic: "technical_issue" | "billing" | "feature_request" | "other"
      domain_status: "active" | "pending_dns" | "action_required"
      feature_category:
        | "form_builder"
        | "input_type"
        | "dashboard"
        | "integrations"
      feature_status: "shipped" | "in_progress" | "planned" | "under_review"
      form_status: "draft" | "published" | "closed"
      guide_category:
        | "getting_started"
        | "form_builder"
        | "sharing_publishing"
        | "integrations"
      invitation_status: "pending" | "accepted" | "revoked" | "expired"
      member_status: "active" | "suspended"
      plan_tier: "free" | "pro"
      ssl_status: "issued" | "pending"
      template_accent:
        | "violet"
        | "blue"
        | "pink"
        | "amber"
        | "emerald"
        | "slate"
      template_category:
        | "feedback"
        | "registration"
        | "order"
        | "application"
        | "survey"
        | "contact"
      workspace_role: "owner" | "admin" | "editor" | "viewer"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      block_type: [
        "short_answer",
        "long_text",
        "email",
        "number",
        "phone",
        "url",
        "date",
        "date_range",
        "multiple_choice",
        "checkboxes",
        "dropdown",
        "rating",
        "file_upload",
        "hidden_field",
        "calculator",
        "statement",
      ],
      change_tag: ["new", "improved", "fixed"],
      contact_status: ["open", "resolved", "closed"],
      contact_topic: ["technical_issue", "billing", "feature_request", "other"],
      domain_status: ["active", "pending_dns", "action_required"],
      feature_category: [
        "form_builder",
        "input_type",
        "dashboard",
        "integrations",
      ],
      feature_status: ["shipped", "in_progress", "planned", "under_review"],
      form_status: ["draft", "published", "closed"],
      guide_category: [
        "getting_started",
        "form_builder",
        "sharing_publishing",
        "integrations",
      ],
      invitation_status: ["pending", "accepted", "revoked", "expired"],
      member_status: ["active", "suspended"],
      plan_tier: ["free", "pro"],
      ssl_status: ["issued", "pending"],
      template_accent: ["violet", "blue", "pink", "amber", "emerald", "slate"],
      template_category: [
        "feedback",
        "registration",
        "order",
        "application",
        "survey",
        "contact",
      ],
      workspace_role: ["owner", "admin", "editor", "viewer"],
    },
  },
} as const
