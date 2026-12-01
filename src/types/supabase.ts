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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_role: Database["public"]["Enums"]["user_role"] | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: NonNullable<Json>
          new_state: Json | null
          previous_state: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_role?: Database["public"]["Enums"]["user_role"] | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
          new_state?: Json | null
          previous_state?: Json | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_role?: Database["public"]["Enums"]["user_role"] | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
          new_state?: Json | null
          previous_state?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      calculator_configs: {
        Row: {
          base_rate: number
          category_slug: string
          description: string
          disclaimer: string
          id: string
          is_active: boolean
          is_demo: boolean
          rules_json: NonNullable<Json>
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          base_rate: number
          category_slug: string
          description: string
          disclaimer: string
          id?: string
          is_active?: boolean
          is_demo?: boolean
          rules_json?: NonNullable<Json>
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          base_rate?: number
          category_slug?: string
          description?: string
          disclaimer?: string
          id?: string
          is_active?: boolean
          is_demo?: boolean
          rules_json?: NonNullable<Json>
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calculator_configs_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      category_document_checklists: {
        Row: {
          category_id: string
          checklist_scope: string
          description: string | null
          display_order: number
          document_name: string
          id: string
          is_required: boolean
        }
        ComputedFields: never
        Insert: {
          category_id: string
          checklist_scope?: string
          description?: string | null
          display_order?: number
          document_name: string
          id?: string
          is_required?: boolean
        }
        Update: {
          category_id?: string
          checklist_scope?: string
          description?: string | null
          display_order?: number
          document_name?: string
          id?: string
          is_required?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "category_document_checklists_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "insurance_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      claim_documents: {
        Row: {
          checklist_label: string | null
          claim_id: string
          created_at: string
          document_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          checklist_label?: string | null
          claim_id: string
          created_at?: string
          document_id: string
          id?: string
        }
        Update: {
          checklist_label?: string | null
          claim_id?: string
          created_at?: string
          document_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "claim_documents_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claim_documents_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      claim_status_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          claim_id: string
          id: string
          new_status: Database["public"]["Enums"]["claim_status"]
          previous_status: Database["public"]["Enums"]["claim_status"] | null
          remarks: string | null
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          claim_id: string
          id?: string
          new_status: Database["public"]["Enums"]["claim_status"]
          previous_status?: Database["public"]["Enums"]["claim_status"] | null
          remarks?: string | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          claim_id?: string
          id?: string
          new_status?: Database["public"]["Enums"]["claim_status"]
          previous_status?: Database["public"]["Enums"]["claim_status"] | null
          remarks?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "claim_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claim_status_history_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "claims"
            referencedColumns: ["id"]
          },
        ]
      }
      claims: {
        Row: {
          approved_amount_inr: number | null
          category_id: string
          claim_number: string
          claim_type: string
          contact_email: string
          contact_mobile: string
          contact_name: string
          customer_remarks: string | null
          id: string
          incident_date: string
          incident_description: string
          incident_location: string | null
          insurer_decision_reference: string | null
          insurer_decision_status: string | null
          insurer_settlement_notes: string | null
          internal_notes: string | null
          is_demo: boolean
          requested_amount_inr: number | null
          status: Database["public"]["Enums"]["claim_status"]
          submitted_at: string
          updated_at: string
          user_id: string
          user_policy_id: string
        }
        ComputedFields: never
        Insert: {
          approved_amount_inr?: number | null
          category_id: string
          claim_number: string
          claim_type: string
          contact_email: string
          contact_mobile: string
          contact_name: string
          customer_remarks?: string | null
          id?: string
          incident_date: string
          incident_description: string
          incident_location?: string | null
          insurer_decision_reference?: string | null
          insurer_decision_status?: string | null
          insurer_settlement_notes?: string | null
          internal_notes?: string | null
          is_demo?: boolean
          requested_amount_inr?: number | null
          status?: Database["public"]["Enums"]["claim_status"]
          submitted_at?: string
          updated_at?: string
          user_id: string
          user_policy_id: string
        }
        Update: {
          approved_amount_inr?: number | null
          category_id?: string
          claim_number?: string
          claim_type?: string
          contact_email?: string
          contact_mobile?: string
          contact_name?: string
          customer_remarks?: string | null
          id?: string
          incident_date?: string
          incident_description?: string
          incident_location?: string | null
          insurer_decision_reference?: string | null
          insurer_decision_status?: string | null
          insurer_settlement_notes?: string | null
          internal_notes?: string | null
          is_demo?: boolean
          requested_amount_inr?: number | null
          status?: Database["public"]["Enums"]["claim_status"]
          submitted_at?: string
          updated_at?: string
          user_id?: string
          user_policy_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "claims_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "insurance_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_user_policy_id_fkey"
            columns: ["user_policy_id"]
            isOneToOne: false
            referencedRelation: "user_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_contents: {
        Row: {
          body_markdown: string
          content_key: string
          id: string
          is_published: boolean
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          body_markdown: string
          content_key: string
          id?: string
          is_published?: boolean
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body_markdown?: string
          content_key?: string
          id?: string
          is_published?: boolean
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cms_contents_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          application_id: string | null
          bucket_name: string
          checklist_item: string | null
          claim_id: string | null
          created_at: string
          document_type: Database["public"]["Enums"]["document_type"]
          file_name: string
          file_size_bytes: number
          id: string
          mime_type: string
          storage_path: string
          ticket_id: string | null
          uploaded_by: string
          user_id: string
          user_policy_id: string | null
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          bucket_name: string
          checklist_item?: string | null
          claim_id?: string | null
          created_at?: string
          document_type: Database["public"]["Enums"]["document_type"]
          file_name: string
          file_size_bytes: number
          id?: string
          mime_type: string
          storage_path: string
          ticket_id?: string | null
          uploaded_by: string
          user_id: string
          user_policy_id?: string | null
        }
        Update: {
          application_id?: string | null
          bucket_name?: string
          checklist_item?: string | null
          claim_id?: string | null
          created_at?: string
          document_type?: Database["public"]["Enums"]["document_type"]
          file_name?: string
          file_size_bytes?: number
          id?: string
          mime_type?: string
          storage_path?: string
          ticket_id?: string | null
          uploaded_by?: string
          user_id?: string
          user_policy_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "policy_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "claims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_user_policy_id_fkey"
            columns: ["user_policy_id"]
            isOneToOne: false
            referencedRelation: "user_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          category_slug: string | null
          created_at: string
          display_order: number
          id: string
          is_published: boolean
          question: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          category_slug?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_published?: boolean
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          category_slug?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_published?: boolean
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      insurance_categories: {
        Row: {
          created_at: string
          description: string
          display_order: number
          hero_image: string
          hero_image_alt: string
          icon_name: string
          id: string
          is_active: boolean
          name: string
          route_slug: string
          slug: string
          tagline: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          display_order?: number
          hero_image: string
          hero_image_alt: string
          icon_name?: string
          id?: string
          is_active?: boolean
          name: string
          route_slug: string
          slug: string
          tagline: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number
          hero_image?: string
          hero_image_alt?: string
          icon_name?: string
          id?: string
          is_active?: boolean
          name?: string
          route_slug?: string
          slug?: string
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      insurance_policies: {
        Row: {
          addons_available: NonNullable<Json>
          annual_premium_inr: number
          category_id: string
          claim_process_summary: string
          copayment_text: string
          coverage_highlights: NonNullable<Json>
          created_at: string
          deductible_text: string
          demo_label: string
          description: string
          duration_months: number
          eligibility_summary: string
          id: string
          important_terms: string
          is_demo: boolean
          is_featured: boolean
          is_published: boolean
          name: string
          payment_frequency: string
          plan_code: string
          product_id: string | null
          provider_id: string
          renewal_terms: string
          room_rent_limit_text: string
          slug: string
          sub_limits_text: string
          sum_insured_inr: number
          tagline: string | null
          updated_at: string
          waiting_period_text: string
        }
        ComputedFields: never
        Insert: {
          addons_available?: NonNullable<Json>
          annual_premium_inr: number
          category_id: string
          claim_process_summary: string
          copayment_text?: string
          coverage_highlights?: NonNullable<Json>
          created_at?: string
          deductible_text?: string
          demo_label?: string
          description: string
          duration_months?: number
          eligibility_summary: string
          id?: string
          important_terms: string
          is_demo?: boolean
          is_featured?: boolean
          is_published?: boolean
          name: string
          payment_frequency?: string
          plan_code: string
          product_id?: string | null
          provider_id: string
          renewal_terms?: string
          room_rent_limit_text?: string
          slug: string
          sub_limits_text?: string
          sum_insured_inr: number
          tagline?: string | null
          updated_at?: string
          waiting_period_text?: string
        }
        Update: {
          addons_available?: NonNullable<Json>
          annual_premium_inr?: number
          category_id?: string
          claim_process_summary?: string
          copayment_text?: string
          coverage_highlights?: NonNullable<Json>
          created_at?: string
          deductible_text?: string
          demo_label?: string
          description?: string
          duration_months?: number
          eligibility_summary?: string
          id?: string
          important_terms?: string
          is_demo?: boolean
          is_featured?: boolean
          is_published?: boolean
          name?: string
          payment_frequency?: string
          plan_code?: string
          product_id?: string | null
          provider_id?: string
          renewal_terms?: string
          room_rent_limit_text?: string
          slug?: string
          sub_limits_text?: string
          sum_insured_inr?: number
          tagline?: string | null
          updated_at?: string
          waiting_period_text?: string
        }
        Relationships: [
          {
            foreignKeyName: "insurance_policies_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "insurance_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insurance_policies_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "insurance_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insurance_policies_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "insurance_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_products: {
        Row: {
          addons_and_riders: NonNullable<Json>
          benefits: NonNullable<Json>
          calculator_type: string
          category_id: string
          claim_process: NonNullable<Json>
          coverage_limits_info: string
          covers: NonNullable<Json>
          created_at: string
          display_order: number
          duration_and_frequency: string
          eligibility: string
          exclusions: NonNullable<Json>
          faqs: NonNullable<Json>
          hero_image: string
          hero_image_alt: string
          id: string
          is_published: boolean
          name: string
          overview: string
          renewal_and_cancellation: string
          required_documents: NonNullable<Json>
          short_description: string
          slug: string
          updated_at: string
          waiting_and_restrictions: NonNullable<Json>
          who_should_consider: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          addons_and_riders?: NonNullable<Json>
          benefits?: NonNullable<Json>
          calculator_type: string
          category_id: string
          claim_process?: NonNullable<Json>
          coverage_limits_info: string
          covers?: NonNullable<Json>
          created_at?: string
          display_order?: number
          duration_and_frequency: string
          eligibility: string
          exclusions?: NonNullable<Json>
          faqs?: NonNullable<Json>
          hero_image: string
          hero_image_alt: string
          id?: string
          is_published?: boolean
          name: string
          overview: string
          renewal_and_cancellation: string
          required_documents?: NonNullable<Json>
          short_description: string
          slug: string
          updated_at?: string
          waiting_and_restrictions?: NonNullable<Json>
          who_should_consider?: NonNullable<Json>
        }
        Update: {
          addons_and_riders?: NonNullable<Json>
          benefits?: NonNullable<Json>
          calculator_type?: string
          category_id?: string
          claim_process?: NonNullable<Json>
          coverage_limits_info?: string
          covers?: NonNullable<Json>
          created_at?: string
          display_order?: number
          duration_and_frequency?: string
          eligibility?: string
          exclusions?: NonNullable<Json>
          faqs?: NonNullable<Json>
          hero_image?: string
          hero_image_alt?: string
          id?: string
          is_published?: boolean
          name?: string
          overview?: string
          renewal_and_cancellation?: string
          required_documents?: NonNullable<Json>
          short_description?: string
          slug?: string
          updated_at?: string
          waiting_and_restrictions?: NonNullable<Json>
          who_should_consider?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "insurance_products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "insurance_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_providers: {
        Row: {
          created_at: string
          description: string | null
          id: string
          integration_status: Database["public"]["Enums"]["provider_integration_status"]
          irdai_reg_note: string | null
          is_active: boolean
          is_demo: boolean
          name: string
          slug: string
          support_email: string | null
          support_phone: string | null
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          integration_status?: Database["public"]["Enums"]["provider_integration_status"]
          irdai_reg_note?: string | null
          is_active?: boolean
          is_demo?: boolean
          name: string
          slug: string
          support_email?: string | null
          support_phone?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          integration_status?: Database["public"]["Enums"]["provider_integration_status"]
          irdai_reg_note?: string | null
          is_active?: boolean
          is_demo?: boolean
          name?: string
          slug?: string
          support_email?: string | null
          support_phone?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          email_enabled: boolean
          in_app_enabled: boolean
          marketing_updates: boolean
          remind_15_days: boolean
          remind_30_days: boolean
          remind_7_days: boolean
          remind_on_expiry: boolean
          sms_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email_enabled?: boolean
          in_app_enabled?: boolean
          marketing_updates?: boolean
          remind_15_days?: boolean
          remind_30_days?: boolean
          remind_7_days?: boolean
          remind_on_expiry?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          email_enabled?: boolean
          in_app_enabled?: boolean
          marketing_updates?: boolean
          remind_15_days?: boolean
          remind_30_days?: boolean
          remind_7_days?: boolean
          remind_on_expiry?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          email_sent: boolean
          id: string
          is_read: boolean
          link_url: string | null
          message: string
          metadata: NonNullable<Json>
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_sent?: boolean
          id?: string
          is_read?: boolean
          link_url?: string | null
          message: string
          metadata?: NonNullable<Json>
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          email_sent?: boolean
          id?: string
          is_read?: boolean
          link_url?: string | null
          message?: string
          metadata?: NonNullable<Json>
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_webhook_events: {
        Row: {
          event_id: string
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed_at: string
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          signature_verified: boolean
        }
        ComputedFields: never
        Insert: {
          event_id: string
          event_type: string
          id?: string
          payload: NonNullable<Json>
          processed_at?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          signature_verified?: boolean
        }
        Update: {
          event_id?: string
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          signature_verified?: boolean
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_inr: number
          application_id: string | null
          created_at: string
          currency: string
          gateway: string
          id: string
          is_demo: boolean
          paid_at: string | null
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          receipt_number: string
          refund_amount_inr: number | null
          refund_reference: string | null
          renewal_id: string | null
          status: Database["public"]["Enums"]["payment_status"]
          updated_at: string
          user_id: string
          user_policy_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_inr: number
          application_id?: string | null
          created_at?: string
          currency?: string
          gateway?: string
          id?: string
          is_demo?: boolean
          paid_at?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          receipt_number: string
          refund_amount_inr?: number | null
          refund_reference?: string | null
          renewal_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
          user_id: string
          user_policy_id?: string | null
        }
        Update: {
          amount_inr?: number
          application_id?: string | null
          created_at?: string
          currency?: string
          gateway?: string
          id?: string
          is_demo?: boolean
          paid_at?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          receipt_number?: string
          refund_amount_inr?: number | null
          refund_reference?: string | null
          renewal_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string
          user_id?: string
          user_policy_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "policy_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_renewal_id_fkey"
            columns: ["renewal_id"]
            isOneToOne: false
            referencedRelation: "renewals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_policy_id_fkey"
            columns: ["user_policy_id"]
            isOneToOne: false
            referencedRelation: "user_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      policy_applications: {
        Row: {
          applicant_details: NonNullable<Json>
          application_number: string
          category_id: string
          category_specific_details: NonNullable<Json>
          created_at: string
          id: string
          insurer_reference_number: string | null
          is_demo: boolean
          issued_at: string | null
          policy_id: string
          provider_id: string
          quoted_premium_inr: number
          reviewed_at: string | null
          reviewer_notes: string | null
          selected_addons: NonNullable<Json>
          status: Database["public"]["Enums"]["application_status"]
          submitted_at: string | null
          sum_insured_inr: number
          terms_accepted: boolean
          terms_accepted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applicant_details?: NonNullable<Json>
          application_number: string
          category_id: string
          category_specific_details?: NonNullable<Json>
          created_at?: string
          id?: string
          insurer_reference_number?: string | null
          is_demo?: boolean
          issued_at?: string | null
          policy_id: string
          provider_id: string
          quoted_premium_inr: number
          reviewed_at?: string | null
          reviewer_notes?: string | null
          selected_addons?: NonNullable<Json>
          status?: Database["public"]["Enums"]["application_status"]
          submitted_at?: string | null
          sum_insured_inr: number
          terms_accepted?: boolean
          terms_accepted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          applicant_details?: NonNullable<Json>
          application_number?: string
          category_id?: string
          category_specific_details?: NonNullable<Json>
          created_at?: string
          id?: string
          insurer_reference_number?: string | null
          is_demo?: boolean
          issued_at?: string | null
          policy_id?: string
          provider_id?: string
          quoted_premium_inr?: number
          reviewed_at?: string | null
          reviewer_notes?: string | null
          selected_addons?: NonNullable<Json>
          status?: Database["public"]["Enums"]["application_status"]
          submitted_at?: string | null
          sum_insured_inr?: number
          terms_accepted?: boolean
          terms_accepted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "policy_applications_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "insurance_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "policy_applications_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "insurance_policies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "policy_applications_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "insurance_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "policy_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      policy_benefits: {
        Row: {
          description: string | null
          display_order: number
          id: string
          policy_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          display_order?: number
          id?: string
          policy_id: string
          title: string
        }
        Update: {
          description?: string | null
          display_order?: number
          id?: string
          policy_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "policy_benefits_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "insurance_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      policy_exclusions: {
        Row: {
          description: string | null
          display_order: number
          id: string
          policy_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          display_order?: number
          id?: string
          policy_id: string
          title: string
        }
        Update: {
          description?: string | null
          display_order?: number
          id?: string
          policy_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "policy_exclusions_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "insurance_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          date_of_birth: string | null
          dpdp_consent_at: string | null
          dpdp_consent_version: string | null
          email: string
          full_name: string
          gender: string | null
          id: string
          is_active: boolean
          mobile: string | null
          pincode: string | null
          preferred_language: string
          role: Database["public"]["Enums"]["user_role"]
          state: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          date_of_birth?: string | null
          dpdp_consent_at?: string | null
          dpdp_consent_version?: string | null
          email: string
          full_name: string
          gender?: string | null
          id: string
          is_active?: boolean
          mobile?: string | null
          pincode?: string | null
          preferred_language?: string
          role?: Database["public"]["Enums"]["user_role"]
          state?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          date_of_birth?: string | null
          dpdp_consent_at?: string | null
          dpdp_consent_version?: string | null
          email?: string
          full_name?: string
          gender?: string | null
          id?: string
          is_active?: boolean
          mobile?: string | null
          pincode?: string | null
          preferred_language?: string
          role?: Database["public"]["Enums"]["user_role"]
          state?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      renewals: {
        Row: {
          created_at: string
          due_date: string
          id: string
          insurer_confirmation_ref: string | null
          last_reminder_sent_at: string | null
          last_reminder_stage: number | null
          renewal_number: string
          renewal_premium_inr: number
          renewed_expiry_date: string | null
          renewed_start_date: string | null
          status: Database["public"]["Enums"]["renewal_status"]
          updated_at: string
          user_id: string
          user_policy_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_date: string
          id?: string
          insurer_confirmation_ref?: string | null
          last_reminder_sent_at?: string | null
          last_reminder_stage?: number | null
          renewal_number: string
          renewal_premium_inr: number
          renewed_expiry_date?: string | null
          renewed_start_date?: string | null
          status?: Database["public"]["Enums"]["renewal_status"]
          updated_at?: string
          user_id: string
          user_policy_id: string
        }
        Update: {
          created_at?: string
          due_date?: string
          id?: string
          insurer_confirmation_ref?: string | null
          last_reminder_sent_at?: string | null
          last_reminder_stage?: number | null
          renewal_number?: string
          renewal_premium_inr?: number
          renewed_expiry_date?: string | null
          renewed_start_date?: string | null
          status?: Database["public"]["Enums"]["renewal_status"]
          updated_at?: string
          user_id?: string
          user_policy_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "renewals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "renewals_user_policy_id_fkey"
            columns: ["user_policy_id"]
            isOneToOne: false
            referencedRelation: "user_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_comparisons: {
        Row: {
          category_slug: string
          created_at: string
          id: string
          notes: string | null
          policy_ids: string[]
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_slug: string
          created_at?: string
          id?: string
          notes?: string | null
          policy_ids: string[]
          title: string
          user_id: string
        }
        Update: {
          category_slug?: string
          created_at?: string
          id?: string
          notes?: string | null
          policy_ids?: string[]
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_comparisons_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_shortlists: {
        Row: {
          created_at: string
          id: string
          policy_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          policy_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          policy_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_shortlists_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "insurance_policies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_shortlists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      support_messages: {
        Row: {
          created_at: string
          id: string
          is_internal: boolean
          message: string
          sender_id: string | null
          sender_role: Database["public"]["Enums"]["user_role"] | null
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_internal?: boolean
          message: string
          sender_id?: string | null
          sender_role?: Database["public"]["Enums"]["user_role"] | null
          ticket_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_internal?: boolean
          message?: string
          sender_id?: string | null
          sender_role?: Database["public"]["Enums"]["user_role"] | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string
          contact_email: string
          contact_mobile: string | null
          contact_name: string
          created_at: string
          id: string
          priority: Database["public"]["Enums"]["ticket_priority"]
          status: Database["public"]["Enums"]["ticket_status"]
          subject: string
          ticket_number: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          category?: string
          contact_email: string
          contact_mobile?: string | null
          contact_name: string
          created_at?: string
          id?: string
          priority?: Database["public"]["Enums"]["ticket_priority"]
          status?: Database["public"]["Enums"]["ticket_status"]
          subject: string
          ticket_number: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string
          contact_email?: string
          contact_mobile?: string | null
          contact_name?: string
          created_at?: string
          id?: string
          priority?: Database["public"]["Enums"]["ticket_priority"]
          status?: Database["public"]["Enums"]["ticket_status"]
          subject?: string
          ticket_number?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_policies: {
        Row: {
          application_id: string | null
          cancellation_reason: string | null
          cancellation_requested: boolean
          category_id: string
          coverage_inr: number
          created_at: string
          expiry_date: string | null
          id: string
          insurer_confirmation_ref: string | null
          is_demo: boolean
          policy_id: string
          policy_number: string
          premium_inr: number
          provider_id: string
          start_date: string | null
          status: Database["public"]["Enums"]["user_policy_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          application_id?: string | null
          cancellation_reason?: string | null
          cancellation_requested?: boolean
          category_id: string
          coverage_inr: number
          created_at?: string
          expiry_date?: string | null
          id?: string
          insurer_confirmation_ref?: string | null
          is_demo?: boolean
          policy_id: string
          policy_number: string
          premium_inr: number
          provider_id: string
          start_date?: string | null
          status?: Database["public"]["Enums"]["user_policy_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          application_id?: string | null
          cancellation_reason?: string | null
          cancellation_requested?: boolean
          category_id?: string
          coverage_inr?: number
          created_at?: string
          expiry_date?: string | null
          id?: string
          insurer_confirmation_ref?: string | null
          is_demo?: boolean
          policy_id?: string
          policy_number?: string
          premium_inr?: number
          provider_id?: string
          start_date?: string | null
          status?: Database["public"]["Enums"]["user_policy_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_policies_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "policy_applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_policies_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "insurance_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_policies_policy_id_fkey"
            columns: ["policy_id"]
            isOneToOne: false
            referencedRelation: "insurance_policies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_policies_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "insurance_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_policies_user_id_fkey"
            columns: ["user_id"]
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
      current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      generate_infoverse_ref: { Args: { prefix: string }; Returns: string }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      application_status:
        | "DRAFT"
        | "SUBMITTED"
        | "UNDER_REVIEW"
        | "ADDITIONAL_INFO_REQUIRED"
        | "PAYMENT_PENDING"
        | "PAYMENT_SUCCESSFUL"
        | "AWAITING_INSURER"
        | "ISSUED"
        | "REJECTED"
        | "CANCELLED"
      claim_status:
        | "SUBMITTED"
        | "UNDER_REVIEW"
        | "DOCUMENTS_REQUIRED"
        | "ADDITIONAL_INFO_REQUIRED"
        | "FORWARDED_TO_INSURER"
        | "APPROVED"
        | "REJECTED"
        | "SETTLED"
      document_type:
        | "POLICY_DOCUMENT"
        | "PAYMENT_RECEIPT"
        | "CLAIM_DOCUMENT"
        | "IDENTITY_VERIFICATION"
        | "RENEWAL_CERTIFICATE"
        | "SUPPORT_ATTACHMENT"
        | "OTHER"
      notification_type:
        | "WELCOME"
        | "EMAIL_VERIFICATION"
        | "APPLICATION_UPDATE"
        | "PAYMENT_UPDATE"
        | "POLICY_ISSUANCE"
        | "CLAIM_UPDATE"
        | "DOCUMENT_REQUEST"
        | "RENEWAL_REMINDER"
        | "RENEWAL_COMPLETE"
        | "SUPPORT_REPLY"
        | "SYSTEM"
      payment_status:
        | "CREATED"
        | "PENDING"
        | "SUCCESSFUL"
        | "FAILED"
        | "REFUNDED"
      provider_integration_status:
        | "MANUAL"
        | "SANDBOX"
        | "LIVE_API"
        | "DISABLED"
      renewal_status:
        | "UPCOMING"
        | "REMINDER_SENT"
        | "REQUESTED"
        | "PAYMENT_PENDING"
        | "COMPLETED"
        | "EXPIRED"
        | "CANCELLED"
      ticket_priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
      ticket_status:
        | "OPEN"
        | "IN_PROGRESS"
        | "WAITING_FOR_CUSTOMER"
        | "RESOLVED"
        | "CLOSED"
      user_policy_status:
        | "APPLICATION_PENDING"
        | "PAYMENT_PENDING"
        | "AWAITING_PROVIDER"
        | "ACTIVE"
        | "EXPIRED"
        | "CANCELLED"
      user_role: "CUSTOMER" | "SUPPORT_AGENT" | "ADMIN"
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
      application_status: [
        "DRAFT",
        "SUBMITTED",
        "UNDER_REVIEW",
        "ADDITIONAL_INFO_REQUIRED",
        "PAYMENT_PENDING",
        "PAYMENT_SUCCESSFUL",
        "AWAITING_INSURER",
        "ISSUED",
        "REJECTED",
        "CANCELLED",
      ],
      claim_status: [
        "SUBMITTED",
        "UNDER_REVIEW",
        "DOCUMENTS_REQUIRED",
        "ADDITIONAL_INFO_REQUIRED",
        "FORWARDED_TO_INSURER",
        "APPROVED",
        "REJECTED",
        "SETTLED",
      ],
      document_type: [
        "POLICY_DOCUMENT",
        "PAYMENT_RECEIPT",
        "CLAIM_DOCUMENT",
        "IDENTITY_VERIFICATION",
        "RENEWAL_CERTIFICATE",
        "SUPPORT_ATTACHMENT",
        "OTHER",
      ],
      notification_type: [
        "WELCOME",
        "EMAIL_VERIFICATION",
        "APPLICATION_UPDATE",
        "PAYMENT_UPDATE",
        "POLICY_ISSUANCE",
        "CLAIM_UPDATE",
        "DOCUMENT_REQUEST",
        "RENEWAL_REMINDER",
        "RENEWAL_COMPLETE",
        "SUPPORT_REPLY",
        "SYSTEM",
      ],
      payment_status: [
        "CREATED",
        "PENDING",
        "SUCCESSFUL",
        "FAILED",
        "REFUNDED",
      ],
      provider_integration_status: [
        "MANUAL",
        "SANDBOX",
        "LIVE_API",
        "DISABLED",
      ],
      renewal_status: [
        "UPCOMING",
        "REMINDER_SENT",
        "REQUESTED",
        "PAYMENT_PENDING",
        "COMPLETED",
        "EXPIRED",
        "CANCELLED",
      ],
      ticket_priority: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      ticket_status: [
        "OPEN",
        "IN_PROGRESS",
        "WAITING_FOR_CUSTOMER",
        "RESOLVED",
        "CLOSED",
      ],
      user_policy_status: [
        "APPLICATION_PENDING",
        "PAYMENT_PENDING",
        "AWAITING_PROVIDER",
        "ACTIVE",
        "EXPIRED",
        "CANCELLED",
      ],
      user_role: ["CUSTOMER", "SUPPORT_AGENT", "ADMIN"],
    },
  },
} as const
