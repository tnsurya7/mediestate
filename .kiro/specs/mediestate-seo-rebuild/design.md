# Design Document - Mediestate SEO-Optimized Website Rebuild

## Architecture Overview

This document outlines the technical architecture and design decisions for rebuilding the Mediestate website with SEO-first, performance-optimized approach.

## Technology Stack

### Core Framework
- **Next.js 14** with App Router for modern React development
- **TypeScript** for type safety and better developer experience
- **Tailwind CSS** for utility-first styling and consistent design system

### Performance & SEO
- **Static Site Generation (SSG)** for all pages where possible
- **Next.js Image Component** with WebP optimization
- **Built-in SEO features** (metadata API, sitemap generation)

### Backend & Database
- **Vercel Serverless Functions** for API routes
- **Supabase** for PostgreSQL database and authentication
- **WhatsApp Business API** for automated messaging

### Deployment
- **Vercel** for hosting with automatic deployments
- **Custom domain** (mediestate.in) with SSL

## File Structure

```
src/
├── app/
│   ├── (pages)/
│   │   ├── page.tsx                 # Homepage
│   │   ├── services/page.tsx        # Services listing
│   │   ├── loan-eligibility/page.tsx # Loan information
│   │   ├── contact/page.tsx         # Contact form
│   │   ├── about/page.tsx           # About page
│   │   ├── privacy/page.tsx         # Privacy policy
│   │   └── terms/page.tsx           # Terms & conditions
│   ├── admin/
│   │   └── page.tsx                 # CRM dashboard
│   ├── api/
│   │   ├── leads/route.ts           # Lead management API
│   │   └── whatsapp/route.ts        # WhatsApp integration
│   ├── globals.css                  # Global styles
│   ├── layout.tsx                   # Root layout
│   ├── sitemap.ts                   # Dynamic sitemap
│   └── robots.ts                    # Robots.txt
├── components/
│   ├── ui/                          # Reusable UI components
│   ├── forms/                       # Form components
│   ├── layout/                      # Layout components
│   └── seo/                         # SEO components
├── lib/
│   ├── supabase.ts                  # Database client
│   ├── whatsapp.ts                  # WhatsApp integration
│   ├── seo.ts                       # SEO utilities
│   └── utils.ts                     # General utilities
└── types/
    └── index.ts                     # TypeScript definitions
```

## SEO Architecture

### Metadata Strategy
- **Dynamic metadata** generation for each page
- **Structured data** implementation using JSON-LD
- **Open Graph** and Twitter Card optimization
- **Canonical URLs** for all pages

### URL Structure
```
/ (Homepage)
/services (Services overview)
/loan-eligibility (Loan information)
/contact (Contact form)
/about (About page)
/privacy (Privacy policy)
/terms (Terms & conditions)
/admin (CRM dashboard - protected)
```

### Schema Markup Implementation
- **Organization Schema** for business information
- **LocalBusiness Schema** for location-based SEO
- **FAQ Schema** for loan eligibility page
- **Breadcrumb Schema** for navigation

## Performance Architecture

### Image Optimization Strategy
- **WebP format** for all images with fallbacks
- **Responsive images** with multiple sizes
- **Lazy loading** for below-the-fold images
- **Image compression** to under 300KB per image

### Loading Strategy
- **Static generation** for all marketing pages
- **Incremental Static Regeneration** for dynamic content
- **Font optimization** with local font loading
- **Critical CSS** inlining for above-the-fold content

### Bundle Optimization
- **Tree shaking** to remove unused code
- **Code splitting** by route and component
- **Minimal JavaScript** footprint
- **CSS purging** to remove unused styles

## Component Architecture

### Layout Components
```typescript
// Root layout with SEO defaults
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Header />
        <main>{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  )
}
```

### SEO Component Pattern
```typescript
// Reusable SEO component
interface SEOProps {
  title: string
  description: string
  canonical?: string
  schema?: object
}

export function SEO({ title, description, canonical, schema }: SEOProps) {
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {canonical && <link rel="canonical" href={canonical} />}
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
    </>
  )
}
```

## Database Schema

### Leads Table
```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  message TEXT,
  whatsapp_consent BOOLEAN DEFAULT false,
  status VARCHAR(50) DEFAULT 'new',
  source VARCHAR(100) DEFAULT 'website',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### WhatsApp Messages Table
```sql
CREATE TABLE whatsapp_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id),
  phone_number VARCHAR(20) NOT NULL,
  message_text TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'sent',
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## API Architecture

### Lead Management API
```typescript
// POST /api/leads
export async function POST(request: Request) {
  const { fullName, email, phone, message, whatsappConsent } = await request.json()
  
  // Validate input
  // Store in database
  // Send WhatsApp if consented
  // Return success response
}
```

### WhatsApp Integration
```typescript
// WhatsApp message sending
export async function sendWhatsAppMessage(phone: string, message: string) {
  // Use WhatsApp Business API
  // Log message in database
  // Handle errors gracefully
}
```

## UI/UX Design System

### Color Palette
```css
:root {
  --primary-blue: #2563eb;
  --primary-green: #059669;
  --neutral-white: #ffffff;
  --neutral-gray: #6b7280;
  --accent-light: #f8fafc;
}
```

### Typography
- **Primary Font**: Inter (loaded locally)
- **Font Weights**: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)
- **Font Sizes**: Responsive scale using Tailwind CSS

### Animation Guidelines
```css
/* Only allowed animation */
.card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
}
```

## Mobile-First Design

### Breakpoints
- **Mobile**: 320px - 767px
- **Tablet**: 768px - 1023px
- **Desktop**: 1024px+

### Mobile Features
- **Sticky WhatsApp button** for easy contact
- **Sticky call button** for immediate calls
- **Touch-friendly buttons** (minimum 44px)
- **Readable text** (minimum 16px)

## Security Considerations

### Form Security
- **Input validation** on both client and server
- **CSRF protection** for form submissions
- **Rate limiting** for API endpoints
- **Sanitization** of user inputs

### Data Protection
- **HTTPS enforcement** for all connections
- **Secure headers** implementation
- **Privacy compliance** with consent management
- **Data encryption** for sensitive information

## Performance Monitoring

### Core Web Vitals Tracking
- **Largest Contentful Paint (LCP)**: Target < 2.5s
- **Cumulative Layout Shift (CLS)**: Target < 0.1
- **Interaction to Next Paint (INP)**: Target < 200ms

### Monitoring Tools
- **Vercel Analytics** for performance metrics
- **Google Search Console** for SEO monitoring
- **Lighthouse CI** for automated testing

## Deployment Strategy

### Environment Configuration
- **Production**: mediestate.in (Vercel)
- **Staging**: staging-mediestate.vercel.app
- **Development**: localhost:3000

### CI/CD Pipeline
1. **Code push** to main branch
2. **Automated testing** (TypeScript, ESLint)
3. **Build optimization** (Next.js build)
4. **Deployment** to Vercel
5. **Performance testing** with Lighthouse

## Content Management

### Content Structure
- **Static content** in components and pages
- **Dynamic content** from Supabase when needed
- **SEO metadata** defined per page
- **Structured data** embedded in pages

### Content Guidelines
- **Doctor-focused** messaging throughout
- **Professional tone** for medical audience
- **Clear CTAs** for lead generation
- **Local SEO** keywords naturally integrated

This design document provides the technical foundation for implementing the SEO-optimized Mediestate website rebuild while maintaining all original content and business requirements.