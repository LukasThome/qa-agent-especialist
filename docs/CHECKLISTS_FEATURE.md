# Checklists Feature Implementation

## Overview

The application will host a suite of QA checklists (e.g., "Pre-Release Web App Checklist", "API Security Checklist", "Accessibility QA").

## 1. Data Structure

The database is **MongoDB Atlas**, accessed via **Prisma ORM** with the `mongodb` provider. Items are embedded directly inside the Template document (no separate collection needed — avoids unnecessary lookups).

```prisma
// prisma/schema.prisma
datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum ChecklistCategory {
  FRONTEND
  BACKEND
  SECURITY
  ACCESSIBILITY
  PERFORMANCE
}

// Embedded type — not a collection, lives inside Template documents
type TemplateItem {
  id      String // generated manually: new ObjectId().toString()
  content String
  order   Int
}

model Template {
  id            String            @id @default(auto()) @map("_id") @db.ObjectId
  title         String
  description   String?
  category      ChecklistCategory
  locale        String            @default("pt") // "pt" | "en" — i18n support
  items         TemplateItem[]    // embedded array — no join required
  userInstances UserChecklist[]   // Future (v2): referenced from UserChecklist
  createdAt     DateTime          @default(now())
  updatedAt     DateTime          @updatedAt
}

// Future (v2): Tracks a user's progress on a checklist instance
model UserChecklist {
  id           String   @id @default(auto()) @map("_id") @db.ObjectId
  userId       String   @db.ObjectId
  templateId   String   @db.ObjectId
  checkedItems String[] // Array of TemplateItem IDs marked as done
  user         User     @relation(fields: [userId], references: [id])
  template     Template @relation(fields: [templateId], references: [id])
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

> **Nota MongoDB:** Prisma com MongoDB não aplica `onDelete: Cascade` no banco (MongoDB não tem foreign key constraints). A limpeza de documentos órfãos (ex: `UserChecklist` ao deletar um `User`) deve ser feita na camada de serviço, antes de executar a deleção.

> **Template management**: Checklist templates são gerenciados apenas por admins. A população inicial é feita via script de seed (`prisma/seed.ts`) executado com `npx prisma db seed`. Não há UI de criação/edição de templates no v1.

## 2. User Interface

- **Checklist Library**: A grid/list view displaying all available templates grouped by category.
- **Checklist Detail View**:
  - Displays the title, description, and a list of items with checkboxes.
  - Interactive UI: Users can check off items as they work through their QA process.
  - Progress bar showing completion percentage.

## 3. Implementation Steps

1. **Seeding**: Create a seed script that populates the database with the initial templates provided by the domain expert.
2. **API Routes**:
   - `GET /api/checklists` - Returns all templates.
   - `GET /api/checklists?category=BACKEND` - Returns templates filtered by category (uses the `ChecklistCategory` enum value).
   - `GET /api/checklists/:id` - Returns a specific template with its items.
3. **UI Components**:
   - `<ChecklistCard />`
   - `<ChecklistViewer />`
   - `<ProgressBar />`

## 4. Future Enhancements

- Allow users to clone a template to their workspace to track progress over time.
- Allow users to generate a PDF report of a completed checklist.
- Integrate the AI: "Agent, analyze this checklist and suggest 3 more edge-case tests for my specific app."
