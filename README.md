# Online Assessment Platform

Simplified online assessment platform built with Next.js for the Akij iBOS frontend task. The app includes separate employer and candidate panels, a multi-step exam creation flow, a timed exam experience, behavioral tracking, mock API routes, and client-side state management with Zustand.

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS + ShadCN UI
- Zustand
- React Hook Form + Zod
- Axios

## Implemented Features

### Employer panel

- Mock employer login with role-aware redirect
- Exam dashboard with test cards and candidate navigation
- Multi-step create exam flow
- Question set modal with add, edit, delete, answer-key setup, and validation
- Automatic candidate assignment for newly created exams
- Candidate monitoring view with status, tab-switch count, fullscreen exits, and score summary

### Candidate panel

- Mock candidate login with role-aware redirect
- Dashboard with pending and completed assessments
- Exam screen with timer countdown, question navigation, manual submit, and auto-submit on timeout
- Behavioral tracking for tab switches and fullscreen exits
- Score calculation on submission, including negative marking support

### Mock backend behavior

- Shared in-memory mock database used by all API routes
- Exam creation persists during the running app session
- Candidate assignments generated from the mock candidate pool
- Submission API stores answers, violations, and computed results

## Requirement Coverage (Final Check)

### Employer panel

- Login page with mock auth and dashboard redirect: done
- Dashboard with exam cards (name, candidates, question sets, slots, view candidates): done
- Create Online Test multi-step flow:
- Step 1 fields (title, candidates, slots, question sets, question type, start/end time, duration): done
- Step 2 question set modal (add, edit, delete; radio/checkbox/text): done

### Candidate panel

- Login page with mock auth: done
- Dashboard cards (duration, questions, negative marking, start action): done
- Exam screen (timer, manual submit, auto-submit on timeout, behavior tracking): done

### Technical requirements

- Next.js + React: done
- State management with Zustand: done
- Forms with React Hook Form: done
- Validation with Zod: done
- UI with Tailwind + ShadCN: done
- API handling with Axios wrappers: done

### Bonus (extra points)

- Backend/API integration implemented via Next.js API routes and shared in-memory mock database: done

## Setup

### Prerequisites

- Node.js 20+
- pnpm

### Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

### Production build check

```bash
pnpm build
```

Build status: passing.

Note: `pnpm lint` currently fails because `eslint` binary is not installed in dependencies.

## Demo Credentials

### Employer

- Email: employer@akijibos.com
- Password: password123

### Candidate

- Email: candidate@akijibos.com
- Password: password123

Additional seeded candidates also use password123.

## Project Notes

- Newly created exams are assigned to seeded or generated mock candidates up to the configured candidate count.
- Text questions use exact, case-insensitive answer matching for the mock scoring flow.
- Negative marking subtracts 0.25 for each incorrect answered gradable question.

## API Summary

- POST /api/auth/login
- GET /api/exams
- POST /api/exams
- GET /api/exams/[id]
- GET /api/exams/[id]/candidates
- GET /api/candidate/exams?candidateId=...
- POST /api/candidate/exams/[id]/start
- POST /api/candidate/exams/[id]/submit

## Additional Questions

### MCP Integration

I have worked with MCP-style workflows around repository exploration and development tooling. For this project, the highest-value MCP integration would be a Figma MCP server plus a browser or DevTools MCP. Figma MCP could expose colors, spacing, and component metadata directly to the app so the UI stays aligned with the design source. A browser or DevTools MCP could then validate responsive behavior, accessibility issues, and exam-screen edge cases such as fullscreen handling and timer-driven submission.

### AI Tools For Development

The most practical stack for frontend acceleration is GitHub Copilot, ChatGPT, and a structured review loop. Copilot is useful for high-velocity component scaffolding, repetitive form wiring, and route boilerplate. ChatGPT is useful for design iteration, validation rules, edge-case brainstorming, and implementation tradeoff checks. The main recommendation is to pair AI generation with fast manual review, editor diagnostics, and scenario-based testing rather than trusting first-pass output.

### Offline Mode

If a candidate loses internet during an exam, I would preserve the attempt locally first and sync second. The browser should cache the exam shell and question payload, store answers and timer checkpoints in IndexedDB, and maintain an outbound sync queue for behavioral events and final submission. When connectivity returns, the app should reconcile with the server using the latest local draft plus a server-issued attempt token. The UI should clearly show offline status, last successful sync time, and whether the submission is still pending upload.

## Deliverables

- GitHub repository: add your public/private repo URL here
- README with setup instructions: included
- Additional question answers: included
- Live demo link: add deployed URL here (Vercel recommended)
- Video recording link: add Loom/Drive URL here
- Backend/API integration bonus: included (mock API routes)

## Suggested Submission Additions

- Add the deployed app URL after publishing to Vercel or a similar host.
- Add a short screen-recording link covering employer flow, candidate flow, and the warning/timeout behavior.

## Submission Checklist

- Replace placeholder repository URL in this README
- Add live demo URL
- Add video recording URL
- Push latest code and verify main branch builds
- Include screenshots in PR/README (optional but recommended)