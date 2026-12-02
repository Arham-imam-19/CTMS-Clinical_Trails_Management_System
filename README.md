# CTMS — Clinical Trials Management System

A centralized, compliance-oriented **Clinical Trials Management System (CTMS)** designed to coordinate multi-site trial approvals, participant workflows, safety-signal review, institution administration, patient self-service, and auditability across role-shaped live dashboards.

Built as a general-purpose platform adaptable to any clinical research organization or multi-site healthcare network, the reference deployment is modeled on an **All India Institute of Ayurveda (AIIA)** multi-site research workflow using deterministic synthetic data.

---

## Key Capabilities

- **Authentication & Session Security:** JWT staff and patient authentication with bcrypt password hashing, database user rechecks, and Redis-backed logout token revocation.
- **Eight-Role RBAC & Site Scoping:** Server-enforced role permissions and site-level data boundaries (`backend/app/rbac.py` and `GET /api/rbac-matrix`) with fail-closed access checks.
- **Trial Lifecycle & Approval Gates:** Controlled trial activation evaluating protocol facts, dates, ethics approval, CTRI registration, and regulatory readiness before transitioning trials to `recruiting`.
- **Participant & Visit Workflows:** End-to-end subject state tracking (`screening` → `enrolled` → `active` → `completed` / `withdrawn` / `lost_to_follow_up`), visit scheduling, window validation, and protocol deviation logging.
- **Safety-Signal Detection & De-Identified PDFs:** Exact-term Proportional Reporting Ratio (PRR) and Pearson chi-square signal calculations (`GET /api/trials/{trial_id}/safety-signals`), plus role-restricted, de-identified safety case PDF exports via ReportLab.
- **Patient Portal & Digital e-Consent:** Separate patient login, personal dashboard, visit schedule, site-scoped inquiries, and SHA-256 hashed electronic informed consent with certificate retrieval.
- **Transactional Audit Trail:** Atomic database transactions pairing supported clinical mutations with append-only audit records.
- **Real-Time Dashboard Updates:** WebSocket event broadcasting backed by Redis Pub/Sub with an automatic single-process fallback.

---

## Architecture & Tech Stack

```text
Browser -> React/Vite (:5173) -> FastAPI (:8000) -> PostgreSQL 16 (:5432)
   ^              |                    |
   +---- /ws -----+                    +-> Redis 7 (:6379)
