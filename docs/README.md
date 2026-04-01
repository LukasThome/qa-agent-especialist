# QA Agent Specialist

## Project Overview

This project is a Web Application designed to host an AI Specialist Agent for Quality Assurance (QA). The agent is powered by Google Vertex AI, augmented with custom knowledge extracted from domain-specific PDFs and books. The application also provides users with a dedicated section for QA Checklist templates.

## Key Features

1. **Authentication & Authorization**: Secure login system featuring Google Single Sign-On (SSO).
2. **AI QA Specialist Agent**: An interactive chat interface communicating with a Vertex AI-powered agent. The agent uses Retrieval-Augmented Generation (RAG) to provide answers strictly based on the uploaded specialist literature.
3. **Template Checklists**: A dedicated module where users can access, view, and utilize pre-defined QA checklist templates.
4. **Cloud Deployment**: Optimized for seamless, serverless deployment on Vercel.

## Documentation Structure

Please refer to the following documents for detailed planning and implementation guidelines:

- [REQUIREMENTS.md](./REQUIREMENTS.md) - Detailed functional and non-functional requirements.
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Tech stack, system design, and deployment strategy.
- [AI_AGENT_STRATEGY.md](./AI_AGENT_STRATEGY.md) - Strategy for knowledge ingestion, RAG implementation, and Vertex AI integration.
- [CHECKLISTS_FEATURE.md](./CHECKLISTS_FEATURE.md) - Data models and UI/UX plans for the checklist module.
- [TESTING_STRATEGY.md](./TESTING_STRATEGY.md) - BDD guidelines, Cypress/Cucumber integration, and Unit/Component testing in TypeScript.
- [GIT_WORKFLOW.md](./GIT_WORKFLOW.md) - Branching strategy, commit conventions, PR process, and release workflow.
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Step-by-step guide to provision MongoDB Atlas, deploy to Vercel, configure Google Cloud Vertex AI, and manage environment variables.
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) - Visual identity, color tokens, typography, components, page layouts, responsiveness, and motion guidelines.
- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) - Phased implementation plan with tasks, dependencies, and completion criteria for each phase.

## Quality & Security

| Tool                         | Purpose                                                                |
| ---------------------------- | ---------------------------------------------------------------------- |
| SonarCloud                   | Static analysis, code quality gate (coverage ≥ 80%, 0 critical issues) |
| Trivy                        | Dependency vulnerability scan (blocks on CRITICAL/HIGH)                |
| Vitest + @vitest/coverage-v8 | Unit test coverage ≥ 80%                                               |
| @cypress/code-coverage       | Component test coverage ≥ 80%                                          |
| cypress-axe                  | Accessibility (WCAG 2.1 AA)                                            |
