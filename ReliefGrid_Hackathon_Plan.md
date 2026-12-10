# We Found It — product plan (updated direction)

> **Current product direction (2026-12-10):** The user has now asked to pivot We Found It into a social-style neighborhood lost-and-found app with private claim verification and smart item matching. The Challenge 2 emergency-logistics proposal below is retained as historical planning context, not the current product specification.
>
> **Submission-risk warning:** The participant briefing's Challenge 2 is emergency response/logistics, which no longer matches this lost-and-found product. It also requires a public Google Cloud Run URL; the team selected Vercel-only. Confirm both challenge fit and hosting exception with organizers before submission.

## The challenge we are solving

**Challenge 2: Autonomous Emergency Response & Supply Chain Logistics Swarm**

Build an AI-powered platform that coordinates essential supply distribution during disasters. It should monitor weather and vehicle locations, find available supplies, determine safe delivery routes, and coordinate relief orders and deliveries through collaborating specialist agents.

## Product concept

**We Found It** is a disaster-response command center for a fictional flood event. It turns incoming shelter needs into **explainable, safety-checked delivery plans**: what to send, from which warehouse, by which vehicle, over which route, and why. Operators see the whole incident on one map and can approve or hold each dispatch.

**One-line pitch:** “We Found It turns scattered disaster data into safe, explainable relief deliveries—with AI doing the coordination and a human keeping the final say.”

This is stronger than a generic chatbot: the core experience is a working operations workflow with visible agent decisions, real inventory changes, route/safety checks, and delivery-state updates.

## The judging-ready demo

Tell one coherent story rather than clicking through disconnected features:

1. A flood warning arrives for the **Kaveri district**; the incident dashboard shows severity, affected shelters, road closures, and last-updated times.
2. A shelter reports **urgent drinking water and first-aid needs**. The request appears in the queue.
3. The **Triage Agent** validates and prioritizes the request. The **Inventory Agent** reserves available supplies from the best warehouse. The **Route & Safety Agent** avoids a flooded road and checks vehicle capacity and route risk. The **Coordinator Agent** assembles a proposed delivery.
4. The operator opens the proposal and sees *why* it was prioritized, stock deducted/reserved, route alternatives, ETA, and the safety checks. The operator approves it—or sees a clear hold reason if the route is unsafe.
5. The dispatch moves through **Approved → En route → Delivered**. The timeline records every agent action and the dashboard updates.
6. Show one failure path: a low-stock or unsafe-route request is held, with a specific explanation and a suggested alternative. This proves the system is not blindly “autonomous.”

Use clearly labeled **demo/simulated incident feeds** if live weather, GPS, or maps credentials are unavailable. Never present seeded data as live data.

## MVP scope (build this first)

### Must work end-to-end
- Incident command dashboard: alert severity, open requests, supplies, active vehicles, deliveries, and a map/route view.
- Create/inspect a relief request with location, people affected, needed items, urgency, and deadline.
- Inventory by warehouse with quantities, reservations, and low-stock state.
- Vehicle list with location, capacity, status, and last update.
- Agent-generated proposed order with item quantities, source warehouse, vehicle, route, ETA, risk flags, and explanation.
- Deterministic safety/policy gate: no dispatch on a closed/unsafe route, insufficient stock, or capacity violation; require operator approval before dispatch.
- Dispatch lifecycle and an auditable event timeline.
- Seeded scenario + **Reset demo** button, so judges always see the same polished story.
- Responsive, keyboard-usable interface with loading, empty, error, and success states.

### Stretch only after the above is stable
- Live weather ingestion or a second scenario.
- Multiple route options with traffic-aware ETAs.
- Map-based vehicle movement animation.
- Role-based access, multilingual request intake, or offline-ready PWA.

## Modern, practical technology choices

| Layer | Recommendation | Why |
|---|---|---|
| Frontend | **Next.js (App Router) + TypeScript** | Fast polished dashboard, server-side API routes, easy deployment. |
| UI | **Tailwind CSS + shadcn/ui + Lucide** | Consistent, accessible components and fast iteration. |
| Map | **MapLibre GL JS** with a simple route overlay; keep a list/table alternative | Interactive map without making the entire app depend on a paid key. Use a real tile provider only if configured; otherwise show a clearly labeled demo map. |
| Backend | Next.js Route Handlers (single deployable app) | Less integration risk during a short hackathon. Keep business logic in separate server modules. |
| Data | **Firebase Firestore** | Fast hosted persistence and a clear Google-services story. Add a seeded in-memory/local demo fallback only for development; deployed judges should see persistent demo state. |
| AI | **Gemini via Vertex AI** (server-side only) | Use for request extraction, prioritization rationale, and agent summaries. Never put credentials in browser code. |
| Hosting | **Vercel** | Fast Next.js deploys and preview workflow; team selected Vercel-only, but that conflicts with the Cloud Run requirement in the participant briefing unless organizers grant an exception. |
| Optional integrations | Google Maps Routes API, Cloud Storage, Pub/Sub | Add only if credentials/time allow; do not make the core demo fail without them. |
| Validation/tests | Zod + Vitest; Playwright for a short critical-path smoke test | Validate inputs and demonstrate reliability. |

**Avoid framework sprawl:** don’t add a separate Python service, Kubernetes, a complex agent framework, or several databases unless the team already has them running. A modular monolith is more likely to be complete, testable, and deployable in the available window.

## Agent workflow and guardrails

Implement agents as small, typed server-side functions with explicit inputs/outputs, coordinated by one workflow. “Swarm” should be visible in the UI, not just a claim in the pitch.

1. **Intake/Triage Agent** — normalize a request; extract item, quantity, urgency, people affected, location, and deadline; flag missing/ambiguous details.
2. **Inventory Agent** — find feasible stock and reserve quantities atomically; never invent availability.
3. **Route & Safety Agent** — evaluate road closures, hazard zones, distance/ETA, and vehicle capacity. If real routing is unavailable, use a deterministic graph of the demo area and label its ETA as simulated.
4. **Dispatch Coordinator Agent** — combine results into a proposal with a concise rationale and alternatives.
5. **Policy Gate + Human Approval** — deterministic checks override model output. Unsafe route, insufficient stock, invalid quantities, or capacity overflow means **hold**, not dispatch. A human explicitly approves a proposed dispatch.
6. **Audit/Notification Agent** — append a timestamped event and update the request/delivery state. Notifications can be in-app for MVP; do not claim SMS/email unless implemented.

Use Gemini for language understanding and concise explanations—not arithmetic, inventory truth, route-safety decisions, or permission checks. Enforce a structured JSON schema, validate it, and provide a deterministic fallback. Store the model/provider and “simulated vs live” status alongside results.

## Core data model

- `Incident`: id, name, hazard, severity, status, createdAt, dataMode.
- `Shelter`: id, name, coordinates, peopleAffected, contact/status.
- `ReliefRequest`: id, shelterId, items[], urgency, deadline, status, createdAt.
- `Warehouse`: id, location, inventory[itemId → quantity].
- `Vehicle`: id, location, capacity, status, lastUpdatedAt.
- `Dispatch`: id, requestId, warehouseId, vehicleId, items[], route[], eta, risk, explanation, approval, status.
- `AuditEvent`: id, incidentId, entityId, actor/agent, action, reason, timestamp.

Use server timestamps and transactional inventory reservations to prevent two proposed deliveries consuming the same stock.

## Visual direction

Aim for a calm, high-trust emergency operations interface—not a sci-fi AI screen. Use a deep navy/charcoal shell, warm off-white surfaces, high-contrast amber for warnings, red only for critical danger, and green for verified/safe states. Use clear typography, compact data cards, readable map labels, and a persistent **Demo data** badge when applicable. Show a compact “Agent activity” panel with each agent’s status, result, and reason. Do not rely on color alone; pair status colors with text/icons.

## Scoring strategy from the briefing

The briefing scores **Code Quality, Security, Efficiency, Testing, Accessibility, Alignment, and Google Services**. Build evidence for all seven:

- **Code quality:** typed domain models, small agent modules, consistent naming, no giant page component.
- **Security:** API keys only in Vercel server-side environment variables; validate every request; no secrets in Git; do not expose admin credentials; public read-only demo is acceptable, but protect mutating operations or clearly scope them to the demo.
- **Efficiency:** one app, one seeded incident, avoid repeated model calls; cache/record agent results; don’t ship datasets, binaries, or `node_modules`.
- **Testing:** unit tests for inventory reservation, route-risk gate, capacity check, and invalid input; smoke test the demo’s critical path.
- **Accessibility:** semantic HTML, keyboard focus, visible labels, sufficient contrast, status text not color-only, reduced-motion support.
- **Alignment:** keep every main screen tied to disaster supply logistics; show monitoring, stock, safe routing, coordination, and delivery.
- **Google services:** make purposeful use of Cloud Run and, if available, Vertex AI/Gemini and Firestore. Explain exactly where each is used; don’t add Google services decoratively.

## Suggested sprint sequence

1. **Lock scope + assign owners:** one person owns UI, one workflow/data, one deployment/testing; agree on the demo story and seeded data.
2. **Skeleton first:** create the Next.js app, shared types, design shell, and seeded scenario. Deploy an empty version to Vercel early to catch build/runtime issues; remember this is not the required contest target unless organizers approve it.
3. **Vertical slice:** request → proposal → policy gate → operator approval → delivery status. Use deterministic agents first; make the entire path work before adding an LLM.
4. **Add AI safely:** Gemini intake/rationale with schema validation and fallback. Show each agent’s output in the interface.
5. **Polish + test:** resettable demo, responsive layout, loading/error states, keyboard checks, tests, and one unsafe-route scenario.
6. **Freeze and rehearse:** stop adding features; deploy the final version; verify public access in an incognito window and rehearse a 90-second demo.

## Submission rules from the briefing — do not miss these

- Sign in to the Innovator Dashboard with the **exact registration email**; another email may show no dashboard.
- Submission is only open during the build window. The briefing shows the schedule as **8 December, 10:00 AM–5:00 PM at NIAT KKH** and says the Submissions tab changes from Upcoming to On-going to Past. **The brief’s listed date has passed relative to today, so verify with organizers/dashboard whether this challenge window is still active.**
- Submit all three links: **public GitHub repository**, **public Cloud Run URL**, and **public LinkedIn post URL** tied to the problem statement.
- GitHub repo must be public, the submitted link must end in **`.git`**, have **one branch only**, and be **under 10 MB**. Exclude `node_modules`, datasets, binaries, and secrets.
- Deployment must be a publicly accessible **Cloud Run URL** and stay live until winners are announced. A broken Top 10 link means disqualification.
- LinkedIn post must say which problem was tackled, how it is solved, and what it was built with. Do not make it private/restricted or generic.
- Maximum **two attempts**. **The latest score counts, not the best.** Submit attempt one, read feedback, fix the weakest dimensions, then submit attempt two only if the new build is better. Never resubmit unchanged.
- A retry is allowed only for a technical submission/evaluation failure. A completed low score still counts as an attempt; tell an organizer immediately if a technical failure occurs.
- Leaderboard is based on code assessment and updates live. A Top 10 entry needs a working Cloud Run link.

## Final release checklist

- [ ] Clean install/build succeeds; no console-breaking errors.
- [ ] Main flow works from a reset state without special setup.
- [ ] Unsafe route and insufficient-stock cases are safely blocked with a reason.
- [ ] Public URL works in a logged-out/incognito browser and is not sleeping/broken.
- [ ] No API keys, personal data, or `.env` files are committed.
- [ ] Repo is public, has exactly one branch, under 10 MB, and submission URL ends in `.git`.
- [ ] LinkedIn post is public and specifically names Challenge 2.
- [ ] Verify dashboard window and attempt count before submitting.
- [ ] After attempt one, use score feedback; attempt two only if you have made meaningful improvements and expect a better score.

## Proposed LinkedIn post draft

> We built **We Found It** for PromptWars Challenge 2: Autonomous Emergency Response & Supply Chain Logistics Swarm. We Found It coordinates shelter requests, warehouse inventory, vehicle capacity, and route-risk checks into explainable delivery proposals. Specialist AI agents help triage and coordinate, while deterministic safety gates and human approval prevent unsafe dispatches. Built with Next.js and TypeScript, using deterministic safety checks and a server-side Gemini summary fallback, deployed on Vercel. Demo route and incident data are illustrative. #PromptWars #EmergencyResponse #AI

Only list technologies that are actually implemented in the submitted build; edit the post to match reality.
