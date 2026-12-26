# Frontend Missing Features (Phased Plan)

Date: 2026-02-14

## Progress Snapshot

- API contracts: complete (`src/lib/api/*` added and validated)
- Integration: started with auth/session bootstrap (`src/contexts/AuthContext.tsx`)
- Phase 3 in progress:
  - `Resumes` + `ResumeEditor` call backend APIs for load/save/delete/duplicate/default
  - `Templates` + template selector now read backend `/resume-templates` (source of truth)
  - Template previews now render real HTML via `@hirely/resume-templates` + `@hirely/resume-core` (not mocked cards)
  - `Dashboard` now uses backend APIs (`users/me`, `users/me/plan-usage`, `resumes/basic`, `metrics/export-ops`)
  - `Profile`, `Settings`, `ResumeAnalytics`, and `Subscription` now use backend APIs for live user/plan/usage/export data
- Remaining: page-by-page React Query and API wiring from Phase 2 onward

## Current State (from `frontend/`)

- App is mostly UI-complete, but data is primarily demo/local state.
- Authentication is demo/localStorage-based (`src/contexts/AuthContext.tsx`).
- Most business pages use mocks (`src/data/mockData.ts`) instead of backend APIs.
- `@tanstack/react-query` is installed but not used for server state.
- Resume export is client-side (html2canvas/jsPDF/docx) with no backend export-job flow integration.
- No frontend test suite is present (no unit/integration/e2e setup).
- API coverage audit result:
  - dedicated API layer now exists in `src/lib/api/*`
  - API modules now cover all feature domains (real endpoints + explicit not-supported placeholders)
  - no React Query `useQuery`/`useMutation` usage for backend data
  - feature pages/components are currently UI-first and local/mock driven

## Phase 0 — API Coverage Audit (File-by-File)

Goal: explicitly track every feature file that currently has no backend API integration.

API contract status:
- done: API modules created for all dynamic frontend domains
- done: unsupported backend domains now have explicit API placeholders that throw `Feature API not available...`
- next: wire each page/component to these APIs in integration phases

### Pages (No API Integration Yet)

- `src/pages/AdminUsers.tsx`
- `src/pages/Auth.tsx`
- `src/pages/Companies.tsx`
- `src/pages/CoverLetter.tsx`
- `src/pages/Dashboard.tsx`
- `src/pages/Emails.tsx`
- `src/pages/Features.tsx`
- `src/pages/InterviewPrep.tsx`
- `src/pages/Invoices.tsx`
- `src/pages/JobAnalyzer.tsx`
- `src/pages/Landing.tsx`
- `src/pages/LoyaltyPoints.tsx`
- `src/pages/MyLoyaltyPoints.tsx`
- `src/pages/NotFound.tsx`
- `src/pages/Pricing.tsx`
- `src/pages/Profile.tsx`
- `src/pages/Referrals.tsx`
- `src/pages/ResumeAnalytics.tsx`
- `src/pages/ResumeEditor.tsx`
- `src/pages/Resumes.tsx`
- `src/pages/SalaryNegotiation.tsx`
- `src/pages/Settings.tsx`
- `src/pages/Subscription.tsx`
- `src/pages/Support.tsx`
- `src/pages/Teams.tsx`
- `src/pages/Templates.tsx`

### API Module Mapping (Created)

- `src/pages/Auth.tsx` -> `src/lib/api/auth.api.ts`
- `src/pages/AdminUsers.tsx` -> `src/lib/api/admin-users.api.ts`
- `src/pages/Resumes.tsx` -> `src/lib/api/resumes-page.api.ts`
- `src/pages/ResumeEditor.tsx` -> `src/lib/api/resume-editor.api.ts`
- `src/pages/Templates.tsx` -> `src/lib/api/templates.api.ts`, `src/lib/api/resume-templates.api.ts`
- `src/pages/Dashboard.tsx` -> `src/lib/api/dashboard.api.ts`
- `src/pages/Profile.tsx` -> `src/lib/api/profile.api.ts`
- `src/pages/Settings.tsx` -> `src/lib/api/settings.api.ts`
- `src/pages/Subscription.tsx` -> `src/lib/api/subscription.api.ts`
- `src/pages/ResumeAnalytics.tsx` -> `src/lib/api/resume-analytics.api.ts`
- `src/pages/Companies.tsx` -> `src/lib/api/companies.api.ts`
- `src/pages/Emails.tsx` -> `src/lib/api/emails.api.ts`
- `src/pages/Invoices.tsx` -> `src/lib/api/invoices.api.ts`
- `src/pages/Referrals.tsx` -> `src/lib/api/referrals.api.ts`
- `src/pages/LoyaltyPoints.tsx` -> `src/lib/api/loyalty.api.ts`
- `src/pages/MyLoyaltyPoints.tsx` -> `src/lib/api/loyalty.api.ts`
- `src/pages/Support.tsx` -> `src/lib/api/support.api.ts`
- `src/pages/Teams.tsx` -> `src/lib/api/teams.api.ts`
- `src/pages/CoverLetter.tsx` -> `src/lib/api/cover-letter.api.ts`
- `src/pages/JobAnalyzer.tsx` -> `src/lib/api/job-analyzer.api.ts`
- `src/pages/InterviewPrep.tsx` -> `src/lib/api/interview-prep.api.ts`
- `src/pages/SalaryNegotiation.tsx` -> `src/lib/api/salary-negotiation.api.ts`
- `src/pages/Landing.tsx`, `src/pages/Pricing.tsx`, `src/pages/Features.tsx` -> `src/lib/api/marketing.api.ts`
- `src/components/notifications/*` -> `src/lib/api/notifications.api.ts`
- `src/components/resume/AI*` -> `src/lib/api/ai-tools.api.ts`
- `src/components/resume/ResumeComments.tsx`, `src/components/resume/ResumeSharing.tsx`, `src/components/resume/LiveCursors.tsx`, `src/components/resume/Version*` -> `src/lib/api/resume-collaboration.api.ts`
- `src/components/resume/ResumeImport.tsx` -> `src/lib/api/resume-import.api.ts`
- `src/components/resume/*Editor.tsx`, `src/components/resume/AddSectionDropdown.tsx`, `src/components/resume/DraggableSection.tsx` -> `src/lib/api/resume-sections.api.ts`

Static/no-backend page:
- `src/pages/NotFound.tsx`

### Contexts (No API Integration Yet)

- `src/contexts/AuthContext.tsx`

### Hooks (No API Integration Yet)

- `src/hooks/use-mobile.tsx`
- `src/hooks/use-toast.ts`
- `src/hooks/useExportResume.ts`
- `src/hooks/useFavoriteTemplates.ts`
- `src/hooks/useKeyboardShortcuts.ts`
- `src/hooks/usePdfExport.ts`
- `src/hooks/usePrintResume.ts`
- `src/hooks/usePushNotifications.ts`
- `src/hooks/useResumeHistory.ts`
- `src/hooks/useSidebarState.ts`
- `src/hooks/useTemplateExport.ts`

### Resume Components (No API Integration Yet)

- `src/components/resume/AIAutoFill.tsx`
- `src/components/resume/AIJobMatcher.tsx`
- `src/components/resume/AIWritingAssistant.tsx`
- `src/components/resume/ATSScoreChecker.tsx`
- `src/components/resume/AddSectionDropdown.tsx`
- `src/components/resume/AwardsEditor.tsx`
- `src/components/resume/CertificationsEditor.tsx`
- `src/components/resume/CoursesEditor.tsx`
- `src/components/resume/DraggableSection.tsx`
- `src/components/resume/EducationEditor.tsx`
- `src/components/resume/ExperienceEditor.tsx`
- `src/components/resume/InterviewPrepTool.tsx`
- `src/components/resume/JobDescriptionTailor.tsx`
- `src/components/resume/KeyboardShortcutsHelp.tsx`
- `src/components/resume/LanguagesEditor.tsx`
- `src/components/resume/LiveCursors.tsx`
- `src/components/resume/ProjectsEditor.tsx`
- `src/components/resume/PublicationsEditor.tsx`
- `src/components/resume/ReferencesEditor.tsx`
- `src/components/resume/ResumeAnalyzer.tsx`
- `src/components/resume/ResumeComments.tsx`
- `src/components/resume/ResumeImport.tsx`
- `src/components/resume/ResumeScoreIndicator.tsx`
- `src/components/resume/ResumeSharing.tsx`
- `src/components/resume/RichTextEditor.tsx`
- `src/components/resume/StyleCustomizer.tsx`
- `src/components/resume/TemplateSelector.tsx`
- `src/components/resume/VersionComparison.tsx`
- `src/components/resume/VersionHistory.tsx`
- `src/components/resume/VolunteerEditor.tsx`

### Notification, Referral, Billing Components (No API Integration Yet)

- `src/components/billing/RedeemPoints.tsx`
- `src/components/notifications/InAppNotifications.tsx`
- `src/components/notifications/NotificationCenter.tsx`
- `src/components/notifications/NotificationInbox.tsx`
- `src/components/notifications/PushNotificationSettings.tsx`
- `src/components/referrals/EmailDigestSettings.tsx`
- `src/components/referrals/ReferralAnalytics.tsx`
- `src/components/referrals/ReferralLeaderboard.tsx`
- `src/components/referrals/ReferralTierRewards.tsx`

Done when:
- each file above is either:
  - integrated with backend APIs, or
  - explicitly documented as local-only utility/UI component by design
  - and removed from the “missing API integration” list.

## Phase 1 — API Foundation

Goal: establish a real frontend-backend contract layer.

- Completed:
  - API client module in `src/lib/api/http.ts` with:
    - base URL from `VITE_API_BASE_URL`
    - typed request/response helpers
    - standardized error mapping
  - API modules for all frontend feature areas in `src/lib/api/`
  - shared API barrel in `src/lib/api/index.ts`
- Remaining:
  - React Query setup patterns:
  - query keys
  - mutation helpers
  - invalidation strategy

Done when:
- API layer exists and is complete for all feature domains. ✅
- Integration moves page-by-page without adding new API modules. ⏳

## Phase 2 — Real Auth & Session

Goal: replace demo auth with production auth flow.

- Replace `AuthContext` demo users and local-only auth with backend login/register/refresh.
- Store access token safely (in-memory + refresh cookie/session strategy aligned with backend).
- Add bootstrap session check on app load and refresh-token handling.
- Update `ProtectedRoute` to rely on real user profile/role from API.

Done when:
- `src/contexts/AuthContext.tsx` no longer uses demo credentials/local mock users.
- Route protection reflects real backend roles/permissions.

## Phase 3 — Resume Core Integration

Goal: connect the main product workflow end-to-end.

- Wire pages to backend:
  - `Resumes` list/create/update/delete
  - `ResumeEditor` load/save by ID
  - default resume support
  - snapshots/version endpoints if available
- Replace local in-memory history with server-aware version/snapshot flows.
- Align template source of truth with shared package/backend templates:
  - remove template ID drift between `src/data/resumeTemplates.ts` and backend package IDs
- Add optimistic updates + loading/empty/error states per query.

Done when:
- Refreshing the page keeps resumes consistent from server.
- No dependency on `mockResumes` for core resume pages.

## Phase 4 — Export Pipeline Integration

Goal: use backend export workers instead of local-only export paths for core flows.

- Integrate enqueue/status/download/email export endpoints.
- Show export job states in UI:
  - queued
  - processing
  - completed
  - failed
- Add retry actions for failed exports/email jobs where backend supports it.
- Keep local PDF/docx export as optional offline tool (non-primary path).

Done when:
- User export actions create backend jobs and can be tracked/retried from UI.

## Phase 5 — Plan, Billing, and Usage UX

Goal: align entitlements and billing flows with backend rules.

- Connect plan usage endpoint and show live usage/remaining limits.
- Enforce and explain blocked actions (daily exports, daily emails, daily bulk apply, etc.).
- Integrate plan change/upgrade/downgrade APIs including scheduled changes.
- Add billing webhook/event visibility screens where needed (admin/user support views).

Done when:
- Frontend gates are driven by server limits, not static tier assumptions.

## Phase 6 — Secondary Modules De-mocking

Goal: remove remaining mock-backed modules.

- Replace mocks in:
  - `Dashboard`
  - `Companies`
  - `Emails`
  - `Profile`
  - `Settings`
  - `Invoices`
  - `Support`
  - `Referrals`
  - loyalty points/admin modules
- For modules not yet supported by backend, explicitly mark as beta/roadmap and disable write actions.

Done when:
- Remaining mock modules are either fully integrated or intentionally feature-flagged.

## Phase 7 — Quality, Security, and Release Readiness

Goal: make frontend maintainable and production-safe.

- Testing:
  - Unit tests (Vitest + React Testing Library)
  - API mocking for tests (MSW)
  - E2E smoke tests (Playwright)
- Security hardening:
  - sanitize rich-text HTML before `dangerouslySetInnerHTML` render paths
  - remove demo auth bypass paths
- Performance:
  - route-level code splitting
  - avoid loading heavy editor features globally
- Observability:
  - client error boundary
  - runtime error/reporting integration

Done when:
- CI runs frontend lint + typecheck + tests.
- Core user flows are covered by automated tests.

## Recommended Implementation Order

1. Phase 1
2. Phase 2
3. Phase 3
4. Phase 4
5. Phase 5
6. Phase 6
7. Phase 7
