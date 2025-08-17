# AI Meeting Notes Summarizer

## Overview

This is a full-stack web application that helps users generate AI-powered summaries from meeting transcripts. Users can upload text files containing meeting transcripts, customize summarization prompts, and generate AI summaries using the Groq API. The application supports editing summaries and sharing them via email.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Modern React application using functional components and hooks
- **Vite**: Build tool for fast development and optimized production builds
- **Wouter**: Lightweight client-side routing library
- **TanStack Query**: Server state management for API calls and caching
- **Shadcn/ui**: Component library built on Radix UI primitives for consistent design
- **Tailwind CSS**: Utility-first CSS framework for styling

### Backend Architecture
- **Express.js**: RESTful API server with TypeScript support
- **Drizzle ORM**: Type-safe database operations with PostgreSQL
- **Memory Storage**: In-memory fallback storage implementation for development
- **File Upload**: Multer middleware for handling transcript file uploads (text files only)
- **Middleware**: Request logging, JSON parsing, and error handling

### Data Storage
- **PostgreSQL**: Primary database using Neon serverless PostgreSQL
- **Database Schema**:
  - `users` table: User authentication (id, username, password)
  - `summaries` table: Meeting summaries with original transcripts, AI-generated content, and user edits
- **Session Management**: PostgreSQL session store using connect-pg-simple

### Authentication & Authorization
- Currently implements basic user schema but authentication routes are not fully implemented
- Session-based authentication architecture prepared for future implementation

## External Dependencies

### AI Services
- **Groq API**: AI language model for generating meeting summaries from transcripts
- Supports custom prompt templates for different summary styles (executive, action items, detailed, decisions)

### Email Services
- **Nodemailer**: SMTP email service for sharing summaries
- Configurable SMTP settings for various email providers
- Support for sending summaries to multiple recipients

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle Kit**: Database migrations and schema management

### UI Components
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **Class Variance Authority**: Component variant management

### Development Tools
- **Replit Integration**: Development environment optimizations
- **Vite Plugins**: Runtime error overlay and cartographer for Replit
- **ESBuild**: Server bundling for production deployment