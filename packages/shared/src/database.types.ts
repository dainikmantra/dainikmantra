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
      audio_tracks: {
        Row: {
          category: string
          commercial_use_allowed: boolean
          created_at: string
          deity_id: string | null
          download_allowed: boolean
          download_filename: string
          duration_seconds: number
          file_path: string
          id: string
          language: string
          ownership_type: string
          publication_status: string
          redistribution_allowed: boolean
          slug: string
          source_name: string
          title: string
          title_english: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          commercial_use_allowed?: boolean
          created_at?: string
          deity_id?: string | null
          download_allowed?: boolean
          download_filename?: string
          duration_seconds?: number
          file_path: string
          id?: string
          language?: string
          ownership_type?: string
          publication_status?: string
          redistribution_allowed?: boolean
          slug: string
          source_name?: string
          title: string
          title_english?: string
          updated_at?: string
        }
        Update: {
          category?: string
          commercial_use_allowed?: boolean
          created_at?: string
          deity_id?: string | null
          download_allowed?: boolean
          download_filename?: string
          duration_seconds?: number
          file_path?: string
          id?: string
          language?: string
          ownership_type?: string
          publication_status?: string
          redistribution_allowed?: boolean
          slug?: string
          source_name?: string
          title?: string
          title_english?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audio_tracks_deity_id_fkey"
            columns: ["deity_id"]
            isOneToOne: false
            referencedRelation: "deities"
            referencedColumns: ["id"]
          },
        ]
      }
      darshan_images: {
        Row: {
          alt_text: string
          approval_status: string
          created_at: string
          deity_id: string
          festival_tag: string | null
          id: string
          image_path: string
          image_title: string
          is_active: boolean
          ownership_details: string
          scheduled_date_ist: string | null
          sort_order: number
          source_type: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string
          approval_status?: string
          created_at?: string
          deity_id: string
          festival_tag?: string | null
          id?: string
          image_path: string
          image_title: string
          is_active?: boolean
          ownership_details?: string
          scheduled_date_ist?: string | null
          sort_order?: number
          source_type?: string
        }
        Update: {
          alt_text?: string
          approval_status?: string
          created_at?: string
          deity_id?: string
          festival_tag?: string | null
          id?: string
          image_path?: string
          image_title?: string
          is_active?: boolean
          ownership_details?: string
          scheduled_date_ist?: string | null
          sort_order?: number
          source_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "darshan_images_deity_id_fkey"
            columns: ["deity_id"]
            isOneToOne: false
            referencedRelation: "deities"
            referencedColumns: ["id"]
          },
        ]
      }
      deities: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          name_hindi: string
          primary_image: string | null
          publication_status: string
          short_description: string
          significance: string
          slug: string
          source_reference: string
          theme: string
          updated_at: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
          name_hindi: string
          primary_image?: string | null
          publication_status?: string
          short_description?: string
          significance?: string
          slug: string
          source_reference?: string
          theme: string
          updated_at?: string
          verification_status?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          name_hindi?: string
          primary_image?: string | null
          publication_status?: string
          short_description?: string
          significance?: string
          slug?: string
          source_reference?: string
          theme?: string
          updated_at?: string
          verification_status?: string
        }
        Relationships: []
      }
      jaap_sessions: {
        Row: {
          client_session_key: string
          completed_at: string | null
          completed_count: number
          created_at: string
          deity_id: string | null
          duration_seconds: number
          id: string
          mantra_id: string | null
          mantra_slug: string
          mantra_title: string
          started_at: string
          status: string
          target_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          client_session_key: string
          completed_at?: string | null
          completed_count: number
          created_at?: string
          deity_id?: string | null
          duration_seconds?: number
          id?: string
          mantra_id?: string | null
          mantra_slug?: string
          mantra_title?: string
          started_at?: string
          status?: string
          target_count: number
          user_id: string
        }
        Update: {
          client_session_key?: string
          completed_at?: string | null
          completed_count?: number
          created_at?: string
          deity_id?: string | null
          duration_seconds?: number
          id?: string
          mantra_id?: string | null
          mantra_slug?: string
          mantra_title?: string
          started_at?: string
          status?: string
          target_count?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jaap_sessions_deity_id_fkey"
            columns: ["deity_id"]
            isOneToOne: false
            referencedRelation: "deities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jaap_sessions_mantra_id_fkey"
            columns: ["mantra_id"]
            isOneToOne: false
            referencedRelation: "mantras"
            referencedColumns: ["id"]
          },
        ]
      }
      mantras: {
        Row: {
          audio_url: string | null
          category: string
          created_at: string
          deity_id: string
          detailed_explanation: string
          hindi_meaning: string
          hindi_pronunciation: string
          id: string
          publication_status: string
          recommended_repetitions: number
          repetition_guidance_note: string
          sanskrit_text: string
          slug: string
          source_reference: string
          source_title: string
          source_type: string
          title: string
          title_english: string
          tradition_notes: string | null
          traditional_context: string
          updated_at: string
          verification_status: string
          word_by_word_meaning: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          category: string
          created_at?: string
          deity_id: string
          detailed_explanation?: string
          hindi_meaning: string
          hindi_pronunciation: string
          id?: string
          publication_status?: string
          recommended_repetitions?: number
          repetition_guidance_note?: string
          sanskrit_text: string
          slug: string
          source_reference?: string
          source_title?: string
          source_type?: string
          title: string
          title_english?: string
          tradition_notes?: string | null
          traditional_context?: string
          updated_at?: string
          verification_status?: string
          word_by_word_meaning?: NonNullable<Json>
        }
        Update: {
          audio_url?: string | null
          category?: string
          created_at?: string
          deity_id?: string
          detailed_explanation?: string
          hindi_meaning?: string
          hindi_pronunciation?: string
          id?: string
          publication_status?: string
          recommended_repetitions?: number
          repetition_guidance_note?: string
          sanskrit_text?: string
          slug?: string
          source_reference?: string
          source_title?: string
          source_type?: string
          title?: string
          title_english?: string
          tradition_notes?: string | null
          traditional_context?: string
          updated_at?: string
          verification_status?: string
          word_by_word_meaning?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "mantras_deity_id_fkey"
            columns: ["deity_id"]
            isOneToOne: false
            referencedRelation: "deities"
            referencedColumns: ["id"]
          },
        ]
      }
      pooja_guides: {
        Row: {
          aarti_info: NonNullable<Json>
          associated_weekdays: string[]
          concluding_practices: NonNullable<Json>
          created_at: string
          deity_id: string
          description: string
          id: string
          important_notes: string
          introduction: string
          pooja_vidhi: NonNullable<Json>
          preparation: NonNullable<Json>
          publication_status: string
          relevant_mantra_slugs: string[]
          samagri: NonNullable<Json>
          slug: string
          source_reference: string
          title: string
          updated_at: string
          verification_status: string
          weekday: string | null
        }
        ComputedFields: never
        Insert: {
          aarti_info?: NonNullable<Json>
          associated_weekdays?: string[]
          concluding_practices?: NonNullable<Json>
          created_at?: string
          deity_id: string
          description?: string
          id?: string
          important_notes?: string
          introduction?: string
          pooja_vidhi?: NonNullable<Json>
          preparation?: NonNullable<Json>
          publication_status?: string
          relevant_mantra_slugs?: string[]
          samagri?: NonNullable<Json>
          slug: string
          source_reference?: string
          title: string
          updated_at?: string
          verification_status?: string
          weekday?: string | null
        }
        Update: {
          aarti_info?: NonNullable<Json>
          associated_weekdays?: string[]
          concluding_practices?: NonNullable<Json>
          created_at?: string
          deity_id?: string
          description?: string
          id?: string
          important_notes?: string
          introduction?: string
          pooja_vidhi?: NonNullable<Json>
          preparation?: NonNullable<Json>
          publication_status?: string
          relevant_mantra_slugs?: string[]
          samagri?: NonNullable<Json>
          slug?: string
          source_reference?: string
          title?: string
          updated_at?: string
          verification_status?: string
          weekday?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pooja_guides_deity_id_fkey"
            columns: ["deity_id"]
            isOneToOne: false
            referencedRelation: "deities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          phone_number: string | null
          preferred_language: string
          profile_image: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          full_name?: string
          id: string
          phone_number?: string | null
          preferred_language?: string
          profile_image?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone_number?: string | null
          preferred_language?: string
          profile_image?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      rashifal: {
        Row: {
          career: string
          created_at: string
          finance: string
          general_prediction: string
          health_and_wellbeing: string
          id: string
          is_demo_content: boolean
          lucky_colour: string
          lucky_number: number | null
          prediction_date: string
          publication_status: string
          relationships: string
          source_reference: string
          updated_at: string
          zodiac_sign: string
        }
        ComputedFields: never
        Insert: {
          career?: string
          created_at?: string
          finance?: string
          general_prediction: string
          health_and_wellbeing?: string
          id?: string
          is_demo_content?: boolean
          lucky_colour?: string
          lucky_number?: number | null
          prediction_date: string
          publication_status?: string
          relationships?: string
          source_reference?: string
          updated_at?: string
          zodiac_sign: string
        }
        Update: {
          career?: string
          created_at?: string
          finance?: string
          general_prediction?: string
          health_and_wellbeing?: string
          id?: string
          is_demo_content?: boolean
          lucky_colour?: string
          lucky_number?: number | null
          prediction_date?: string
          publication_status?: string
          relationships?: string
          source_reference?: string
          updated_at?: string
          zodiac_sign?: string
        }
        Relationships: []
      }
      subscription_webhook_events: {
        Row: {
          environment: string
          error_message: string | null
          event_id: string
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          processing_status: string
          provider: string
          razorpay_payment_id: string | null
          razorpay_refund_id: string | null
          razorpay_subscription_id: string | null
          received_at: string
        }
        ComputedFields: never
        Insert: {
          environment?: string
          error_message?: string | null
          event_id: string
          event_type: string
          id?: string
          payload: NonNullable<Json>
          processed_at?: string | null
          processing_status?: string
          provider?: string
          razorpay_payment_id?: string | null
          razorpay_refund_id?: string | null
          razorpay_subscription_id?: string | null
          received_at?: string
        }
        Update: {
          environment?: string
          error_message?: string | null
          event_id?: string
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          processing_status?: string
          provider?: string
          razorpay_payment_id?: string | null
          razorpay_refund_id?: string | null
          razorpay_subscription_id?: string | null
          received_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          auth_amount_paise: number | null
          auth_payment_id: string | null
          auth_refund_amount_paise: number | null
          auth_refund_error: string | null
          auth_refund_id: string | null
          auth_refund_status: string
          auth_refunded_at: string | null
          cancel_at_cycle_end: boolean
          cancellation_reason: string | null
          cancelled_at: string | null
          created_at: string
          environment: string
          id: string
          mandate_id: string | null
          next_billing_date: string | null
          payment_reference: string | null
          phone_number: string | null
          plan_code: string
          razorpay_customer_id: string | null
          razorpay_subscription_id: string | null
          recurring_amount_paise: number
          subscription_end_date: string | null
          subscription_start_date: string | null
          subscription_status: string
          trial_end_date: string | null
          trial_start_date: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_amount_paise?: number | null
          auth_payment_id?: string | null
          auth_refund_amount_paise?: number | null
          auth_refund_error?: string | null
          auth_refund_id?: string | null
          auth_refund_status?: string
          auth_refunded_at?: string | null
          cancel_at_cycle_end?: boolean
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          environment?: string
          id?: string
          mandate_id?: string | null
          next_billing_date?: string | null
          payment_reference?: string | null
          phone_number?: string | null
          plan_code?: string
          razorpay_customer_id?: string | null
          razorpay_subscription_id?: string | null
          recurring_amount_paise?: number
          subscription_end_date?: string | null
          subscription_start_date?: string | null
          subscription_status?: string
          trial_end_date?: string | null
          trial_start_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auth_amount_paise?: number | null
          auth_payment_id?: string | null
          auth_refund_amount_paise?: number | null
          auth_refund_error?: string | null
          auth_refund_id?: string | null
          auth_refund_status?: string
          auth_refunded_at?: string | null
          cancel_at_cycle_end?: boolean
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          environment?: string
          id?: string
          mandate_id?: string | null
          next_billing_date?: string | null
          payment_reference?: string | null
          phone_number?: string | null
          plan_code?: string
          razorpay_customer_id?: string | null
          razorpay_subscription_id?: string | null
          recurring_amount_paise?: number
          subscription_end_date?: string | null
          subscription_start_date?: string | null
          subscription_status?: string
          trial_end_date?: string | null
          trial_start_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_favourites: {
        Row: {
          created_at: string
          id: string
          mantra_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mantra_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mantra_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favourites_mantra_id_fkey"
            columns: ["mantra_id"]
            isOneToOne: false
            referencedRelation: "mantras"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          created_at: string
          daily_mantra_reminder: boolean
          daily_pooja_reminder: boolean
          daily_reminders_enabled: boolean
          id: string
          notification_time: string
          preferred_deity_id: string | null
          preferred_language: string
          selected_rashi: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_mantra_reminder?: boolean
          daily_pooja_reminder?: boolean
          daily_reminders_enabled?: boolean
          id?: string
          notification_time?: string
          preferred_deity_id?: string | null
          preferred_language?: string
          selected_rashi?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_mantra_reminder?: boolean
          daily_pooja_reminder?: boolean
          daily_reminders_enabled?: boolean
          id?: string
          notification_time?: string
          preferred_deity_id?: string | null
          preferred_language?: string
          selected_rashi?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_preferred_deity_id_fkey"
            columns: ["preferred_deity_id"]
            isOneToOne: false
            referencedRelation: "deities"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      weekday_deities: {
        Row: {
          association_label: string
          association_type: string
          created_at: string
          deity_id: string
          description: string
          id: string
          publication_status: string
          sort_order: number
          source_reference: string
          verification_status: string
          weekday: string
        }
        ComputedFields: never
        Insert: {
          association_label?: string
          association_type?: string
          created_at?: string
          deity_id: string
          description?: string
          id?: string
          publication_status?: string
          sort_order?: number
          source_reference?: string
          verification_status?: string
          weekday: string
        }
        Update: {
          association_label?: string
          association_type?: string
          created_at?: string
          deity_id?: string
          description?: string
          id?: string
          publication_status?: string
          sort_order?: number
          source_reference?: string
          verification_status?: string
          weekday?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekday_deities_deity_id_fkey"
            columns: ["deity_id"]
            isOneToOne: false
            referencedRelation: "deities"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
