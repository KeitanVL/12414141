# Overview

VittaVerde is a pioneering Brazilian platform for legal access to CBD medical products. It manages the entire patient journey from telemedicine consultations and ANVISA authorization to import intermediation of cannabis-based products, ensuring compliance with RDC 660/2022. The platform serves patients, consultants, doctors, and administrators through web and PWA interfaces. Its core purpose is to lead the Brazilian medical cannabis market by providing empathetic, health-focused, and scientifically-backed information on medicinal cannabis.

# User Preferences

Preferred communication style: Simple, everyday language.
Key requirements:
- Always emphasize "intermediação da importação" (import intermediation) in all contexts
- All buttons must be functional with real navigation, not just visual
- Platform must work as both web application and mobile app (PWA)
- Tracking system with codes for ANVISA authorization monitoring
- Hierarchical user system with administration capabilities
- All university content MUST come from Content Management system (database), not hardcoded
- **CRITICAL RULE**: Patient intake form (/patologias) is shown ONLY ONCE. After patient completes it (has pathologies in database), login ALWAYS redirects to /bem-estar dashboard, NEVER back to the form

# System Architecture

## Frontend
- **Framework**: React with TypeScript (Vite)
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **UI Framework**: Shadcn/ui (built on Radix UI)
- **Styling**: Tailwind CSS (VittaVerde branding, glassmorphism, mobile-first, responsive, modern gradient backgrounds, card-based sections, simplified hero sections on mobile)
- **Form Handling**: React Hook Form with Zod validation
- **Language**: 100% Portuguese only

## Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM
- **Database**: PostgreSQL (configured for Neon serverless)
- **API Design**: RESTful APIs

## Database Design
- **User Management**: Role-based (patient, consultant, doctor, admin) with email verification and intelligent login redirects.
- **Patient Flow**: Tracks consultation to delivery, ANVISA authorization, and order details. Implemented cascade deletes via PostgreSQL triggers for data integrity.
- **Product Catalog**: CBD products with categories, stock management, QTD, THC, Supplier, and Brand.
- **Consultation System**: Telemedicine integration, prescription management.
- **CRM System**: Lead management with kanban stages, inline editing, vendor ranking, real-time data, drag & drop, lead history timeline, prescription document viewer, backward movement lock, smart currency parser, dynamic kanban columns with stage management permissions.
- **Checkout Configuration**: Dynamic payment gateway settings.
- **Educational Content**: Articles, videos, courses, news, and a professional course module system.
- **Expenses**: Cost tracking with categories, revenue, and profit analysis.

## Key Business Logic & Features
- **ANVISA Integration**: Automated regulatory authorization assistance, compliance with RDC 660/2022 and CFM Resolution 2314/2022.
- **Authentication & Authorization**: Role-based access control, secure session management, HIPAA-like data privacy, 6-digit email verification system (OTP-style).
- **Flexible Payment Gateway System**: Supports multiple configurable gateways.
- **Professional Tools**: Dosage Calculator, Knowledge Base.
- **Patient Wellness Monitoring**: Comprehensive dashboard.
- **Order Management System**: Admin order management with real-time metrics, tracking for transport, ANVISA, and import.
- **Checkout Page System**: Product-specific checkout flow with smart redirects.
- **Document Approval System**: Admin approval for prescription and ANVISA documents, unified interface for simultaneous upload and tracking.
- **Email Configuration System**: Manual Microsoft 365 setup via `/admin/email-config` with database storage. Priority: Database config → Environment variables → Replit OAuth (disabled). All email functions use `outlook-email-vm.ts` for unified credential management across all environments.
- **N8N API**: Full bidirectional data access for N8N workflows.
- **International Phone Validation**: Utilizes `react-phone-number-input` for country-specific formatting and validation.
- **Username Management**: Auto-generated from full name, hidden from user-facing UI.

# External Dependencies

- **Database**: Neon Serverless PostgreSQL
- **UI Components**: Radix UI
- **Validation**: Zod, react-phone-number-input
- **Development Tools**: Vite, Drizzle Kit, ESLint, Prettier
- **Object Storage**: For all file uploads
- **Payment Gateways**: Stripe, Asaas, PagSeguro, Mercado Pago, PayPal
- **Email Service**: Microsoft 365 manual configuration via `/admin/email-config` (database-stored credentials, OAuth disabled due to connection issues)
- **Potential Integrations**: ANVISA API, External Telemedicine platforms, WhatsApp Business API, Shipping Providers, N8N automation.