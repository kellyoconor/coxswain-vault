# CoxswainTracker - Rowing Performance Analytics

## Overview

CoxswainTracker is a comprehensive rowing performance analytics application designed to help coxswains and rowers analyze their training sessions through multiple data sources. The application provides tools for uploading, processing, and analyzing audio recordings, video footage, and CSV race data to gain insights into rowing performance and technique.

The system enables users to track training sessions, analyze communication patterns through audio transcription, review video footage, and visualize performance data through interactive charts and dashboards. It serves as a centralized platform for rowing teams to improve their performance through data-driven insights.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built with React and TypeScript, using a modern component-based architecture. The UI is constructed with shadcn/ui components built on top of Radix UI primitives, providing a consistent and accessible design system. The application uses Wouter for client-side routing and TanStack Query for efficient data fetching and caching. The frontend follows a page-based structure with dedicated views for dashboard, audio analysis, video review, race data, and timeline visualization.

### Backend Architecture
The server runs on Express.js with TypeScript, implementing a RESTful API architecture. The application uses a modular approach with separate layers for routing, data access, and business logic. The backend handles file uploads through multer middleware, manages database operations through a storage abstraction layer, and provides API endpoints for all frontend operations. The server includes comprehensive error handling and request/response logging for debugging and monitoring.

### Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes tables for users, sessions, audio files, video files, race data, word frequency analysis, and insights. The database design supports relational data with proper foreign key constraints and cascade deletions to maintain data integrity. Each entity includes timestamps and UUIDs for reliable identification and audit trails.

### Authentication Strategy
The current implementation uses a mock user system for development purposes, with a hardcoded user ID ("user-1") used throughout the application. This approach simplifies development while providing a clear path for implementing proper authentication systems in production.

### File Storage and Processing
The application implements a sophisticated object storage system using Google Cloud Storage through a sidecar pattern for authentication. The system includes Access Control List (ACL) policies for fine-grained permission management, supporting different access group types and permissions. Files are uploaded with metadata tracking for processing status, file types, and associated session information.

### State Management
The frontend uses TanStack Query for server state management, providing automatic caching, background updates, and optimistic updates. Local component state is managed through React hooks, with no global state management library required due to the query-centric architecture.

### UI Component System
The application uses a comprehensive design system built on shadcn/ui, which provides pre-built components following modern design principles. The system includes custom chart components for data visualization, upload zones for file management, and responsive layouts that work across different screen sizes.

## External Dependencies

### Database Infrastructure
- **PostgreSQL**: Primary database using Neon serverless architecture
- **Drizzle ORM**: Type-safe database operations and migrations
- **Drizzle Kit**: Database schema management and migration tools

### File Storage Services
- **Google Cloud Storage**: Object storage for audio, video, and CSV files
- **Replit Sidecar**: Authentication service for Google Cloud Storage access

### Frontend Libraries
- **React**: Core UI framework with hooks and modern patterns
- **TypeScript**: Type safety across the entire application
- **Wouter**: Lightweight client-side routing
- **TanStack Query**: Server state management and data fetching
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Radix UI**: Accessible component primitives
- **shadcn/ui**: Pre-built component library built on Radix
- **Recharts**: Chart library for data visualization

### Backend Services
- **Express.js**: Web application framework
- **Multer**: File upload handling middleware
- **WebSocket (ws)**: Real-time communication support
- **Zod**: Runtime type validation and schema definition

### Development Tools
- **Vite**: Build tool and development server
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind integration
- **tsx**: TypeScript execution for development

### UI Enhancement Libraries
- **Lucide React**: Icon library for consistent iconography
- **date-fns**: Date manipulation and formatting utilities
- **clsx**: Conditional CSS class management
- **class-variance-authority**: Component variant management
- **cmdk**: Command palette and search functionality

### File Upload Infrastructure
- **Uppy**: File upload library with dashboard UI
- **@uppy/aws-s3**: Direct-to-S3 upload capabilities
- **@uppy/dashboard**: Modal upload interface