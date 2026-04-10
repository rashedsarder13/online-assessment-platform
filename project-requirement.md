# Frontend Engineer [Project Task]

**Project:** Online Assessment Platform
**Deadline:** 11-04-2026, 11:59 PM
**UI Design Figma Link:** Figma Design

## Overview

Build a simplified **Online Assessment Platform** with two panels: **Employer Panel** and
**Candidate Panel**. The goal is to demonstrate frontend development skills, component
design, state management, and handling of complex UI workflows.
**Note:** Candidates who also implement a backend (mock or real API) will
receive **extra points**.

## Employer Panel Features

### 1. Login Page

```
● Mock authentication system (or real backend for bonus points)
● Input fields: Email & Password
● Redirect to Dashboard on successful login
```
### 2. Dashboard (Online Tests List)

```
● Display exams in card format
● Card information:
○ Exam Name
○ Candidates
○ Question Sets
○ Exam Slots
○ “View Candidates” button
```
### 3. Create Online Test (Multi-Step Form)

**Step 1: Basic Info**


● Fields:
○ Title
○ Total Candidates
○ Total Slots
○ Question Sets
○ Question Type
○ Start Time
○ End Time
○ Duration
**Step 2: Question Sets**
● Add/Edit/Delete Questions (modal)
● Fields:
○ Question Title
○ Types: Checkbox, Radio, Text

## Candidate Panel Features

### 1. Login Page

```
● Mock authentication (or real backend for bonus points)
● Input fields: Email & Password
```
### 2. Dashboard

```
● Display exams as cards
● Card info:
○ Duration
○ Questions
○ Negative Marking
○ “Start” button
```
### 3. Exam Screen

```
● Display questions
● Timer countdown
● Auto-submit on timeout
● Manual submit option
● Behavioral tracking: tab switch detection, fullscreen exit
```

## Technical Requirements

```
● Framework: Next.js, React
● State Management: Zustand/Redux Toolkit
● Forms: React Hook Form/Formik
● Validation: Yup/Zod/Joi
● UI / Styling: Tailwind CSS, ShadCN/UI/ MUI/Ant Design
● API Handling: Axios/React Query
```
## Code Quality & Best Practices

Candidates should demonstrate:
● **Clean Code:** readable, consistent, maintainable
● **Custom Hooks:** encapsulate reusable logic
● **Reusable Components:** modular and composable
● **Reusable Logic:** DRY principles for forms, API calls, utilities
● **Component Re-render Optimization**

## Additional Questions

### MCP Integration

```
● Have you worked with any MCP (Model Context Protocol )?
● If yes: Which MCP did you use, what work did you perform, and what was
accomplished?
● If no: Describe an idea of how MCP could be used in this project (e.g., Figma MCP,
Chrome DevTools, Supabase).
```
### AI Tools for Development

```
● Which AI tools or processes have you used or recommend to speed up frontend
development?
Examples: Claude Code, GitHub Copilot, ChatGPT, etc.
```
### Offline Mode

```
● How would you handle offline mode if a candidate loses internet during an exam?
```

## Deliverables

#### ● GitHub repository with the project code

#### ● README with setup instructions

#### ● Completed answers to the additional questions in the README

#### ● Live demo link in the README

#### ● Video recording of your app and link shared in the README

#### ● Bonus points for implementing backend/API integration


