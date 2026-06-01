# Fasha Umuziranenge

**Child Development Digital Ecosystem for Rwanda**

> *"Fasha Umuziranenge" — Supporting the Development of the Rwandan Child*

## 🎨 Cultural Design: Imigongo

The entire UI is designed in the **Imigongo** tradition — Rwanda's ancient geometric art form characterized by:

- **Deep black** (`#1A1A1A`) backgrounds evoking the dark clay base
- **Imigongo Red** (`#B83A2A`) — the iconic red pigment from cow dung mixed with natural dyes
- **Gold amber** (`#D4A017`) accents symbolizing prosperity and warmth
- **Cream** (`#FFF8F0`) surfaces representing the natural earth tones
- **Geometric motifs** — zigzag triangles, concentric circles, diamond patterns — incorporated as SVG decorative elements throughout the app
- **Patterned borders** — traditional Imigongo-inspired border patterns on cards, dividers, and navigation

This design language grounds the digital experience in Rwandan heritage, making every interaction feel culturally familiar and proud.

---

## Project Philosophy: Development-First Design

Fasha Umuziranenge is built on a **Development-First Design** philosophy. Every feature, content piece, and interaction is designed with one primary question: *"How does this serve the developmental needs of the child?"*

This means:
- **Learning precedes entertainment.** Time-reward mechanics ensure educational engagement unlocks recreational time.
- **Safety is non-negotiable.** Dual-review content pipeline, AI-powered chat moderation, and a mandated safeguarding framework.
- **Parent partnership.** Parents are not spectators — they are active partners through the Ganira N'Umubyeyi check-in system.
- **Cultural grounding.** Content is designed in Kinyarwanda first, aligned with the Rwandan Competence-Based Curriculum (CBC), and reviewed by local psychologists.

## System Architecture

Fasha Umuziranenge is composed of **7 core microservices**, an API gateway, and supporting infrastructure:

```
                          ┌─────────────┐
                          │   Gateway   │ :8080
                          │ (API Proxy) │
                          └──────┬──────┘
          ┌──────────┬───────────┼───────────┬──────────┬──────────┐
          │          │           │           │          │          │
    ┌─────▼────┐ ┌──▼─────┐ ┌──▼─────┐ ┌───▼────┐ ┌──▼─────┐ ┌──▼──────────┐
    │  Auth    │ │Content │ │Progress│ │  Chat  │ │ Reward │ │ Moderation  │
    │ :4001    │ │ :4002  │ │ :4003  │ │ :4004  │ │ :4005  │ │ :4006      │
    └─────┬────┘ └──┬─────┘ └──┬─────┘ └───┬────┘ └──┬─────┘ └──┬──────────┘
          │         │          │           │         │          │
          └─────────┴──────────┴───────────┴─────────┴──────────┘
                              │
                    ┌─────────▼─────────┐
                    │   PostgreSQL 15   │
                    │   (primary data)  │
                    └───────────────────┘
                    ┌───────────────────┐
                    │   Redis 7         │
                    │   (cache/session) │
                    └───────────────────┘
                    ┌───────────────────┐
                    │   MinIO           │
                    │ (object storage)  │
                    └───────────────────┘
```

### 1. Auth Service (`:4001`)
Parent registration, NID verification (Irembo integration), PIN/biometric auth, JWT issuance, family management.

### 2. Content Service (`:4002`)
Lesson delivery, exercise engine, video streaming (HLS), offline bundle packaging, content search.

### 3. Progress Service (`:4003`)
Learning event tracking, streak computation, XP calculation, developmental profile management, daily usage aggregation.

### 4. Chat Service (`:4004`)
Peer messaging, Ganira N'Umubyeyi parent-child check-ins, conversation threading.

### 5. Reward Service (`:4005`)
Time-reward ledger, transaction processing, streak bonuses, daily time cap enforcement.

### 6. Moderation Service (`:4006`)
AI-first message screening, PII detection, severity classification, SLA tracking, moderator rotation, escalation workflows.

### 7. Notification Service (`:4007`)
Push notifications (FCM), SMS (Africa's Talking), parent alerts for safeguarding incidents.

### Infrastructure
- **PostgreSQL 15** — Primary data store with Row-Level Security for multi-tenant isolation
- **Redis 7** — Session cache, real-time presence, job queues
- **MinIO** — S3-compatible object storage for videos, avatars, offline bundles

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Mobile App | React Native 0.73+ | Cross-platform iOS/Android |
| Backend | Node.js 18 LTS | Microservices |
| API Gateway | Express.js + http-proxy-middleware | Routing, rate limiting, auth |
| Database | PostgreSQL 15 | Relational data |
| Cache | Redis 7 | Sessions, queues, presence |
| Storage | MinIO (S3-compatible) | Videos, avatars, assets |
| SMS | Africa's Talking API | OTP, notifications |
| Push | Firebase Cloud Messaging | Mobile notifications |
| Government API | Irembo | NID verification |
| CDN | Cloudflare R2 / Stream | Video streaming |
| Container | Docker / Docker Compose | Local development |
| CI/CD | GitHub Actions | Testing, deployment |

## Quick Start

### Prerequisites
- Node.js 18 LTS
- Docker Desktop (with Docker Compose)
- PostgreSQL 15 (or use the Docker image)
- React Native CLI environment (for mobile development)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/bia/fasha-umuziranenge.git
cd fasha-umuziranenge

# 2. Install backend dependencies
cd backend
npm install
cd ..

# 3. Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your local settings

# 4. Start infrastructure (PostgreSQL, Redis, MinIO)
npm run docker:up

# 5. Run database migrations
npm run db:migrate
npm run db:seed

# 6. Start backend services
npm run start:backend
```

### Running with Docker (full stack)

```bash
# Start everything (infrastructure + all services)
npm run docker:up

# View logs
npm run docker:logs

# Stop everything
npm run docker:down

# Rebuild after code changes
npm run docker:rebuild
```

## Project Structure

```
fasha-umuziranenge/
├── README.md
├── package.json
├── .gitignore
├── backend/
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── mobile/
│   └── (React Native project)
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── migrations/
│       └── 001_initial.sql
└── docker/
    └── docker-compose.yml
```

## API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register a parent (NID, phone, PIN) |
| POST | `/api/v1/auth/login` | Authenticate (phone + PIN or biometric) |
| POST | `/api/v1/auth/verify-otp` | Verify phone number via SMS OTP |
| POST | `/api/v1/auth/refresh` | Refresh JWT token |

### Children
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/children` | List children for authenticated family |
| POST | `/api/v1/children` | Register a new child profile |
| GET | `/api/v1/children/:id/profile` | Get developmental profile |
| GET | `/api/v1/children/:id/progress` | Get learning progress |

### Content
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/subjects` | List subjects by grade |
| GET | `/api/v1/subjects/:id/lessons` | List lessons for a subject |
| GET | `/api/v1/lessons/:id` | Get lesson content |
| GET | `/api/v1/lessons/:id/exercises` | Get exercises for a lesson |
| POST | `/api/v1/lessons/:id/complete` | Record lesson completion |
| GET | `/api/v1/content/offline-bundle` | Download offline content package |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/chat/conversations` | List active conversations |
| POST | `/api/v1/chat/messages` | Send a chat message |
| GET | `/api/v1/chat/messages?conv=:id` | Get conversation history |

### Rewards
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/rewards/balance` | Get current time-reward balance |
| GET | `/api/v1/rewards/transactions` | Get transaction history |
| POST | `/api/v1/rewards/redeem` | Redeem time for category |

### Moderation (Internal)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/moderation/queue` | Get pending moderation queue |
| POST | `/api/v1/moderation/review` | Submit moderation decision |
| GET | `/api/v1/moderation/incidents` | List safeguarding incidents |
| POST | `/api/v1/moderation/incidents/:id/escalate` | Escalate to CP officer |

## Phase 1 MVP Scope

The MVP focuses on delivering core educational value with the Ishuri Ryanjye (My School) learning system:

### Ishuri Ryanjye — P1 through P6
- Full Kinyarwanda-language learning content aligned to CBC
- Mathematics, Kinyarwanda, English, Science, Social Studies, ICT
- Interactive exercises (multiple choice, true/false, fill-in-blank, matching)
- Age-tier appropriate content delivery (EARLY_CHILDHOOD through LATE_ADOLESCENCE)
- Offline-ready lesson bundles for low-connectivity areas

### Ganira N'Umubyeyi — Parent-Child Check-in
- Daily emotional check-in system (7 mood states)
- Conversation prompts for parents and children
- Developmental milestone tracking visible to parents
- Streak-based encouragement for daily engagement

### Parent Dashboard
- Real-time learning progress per child
- Time-reward balance and transaction history
- Daily usage breakdown by category
- Streak tracking and achievement notifications

### Time-Reward System
- Educational activity earns time credits
- Credits redeemable for entertainment, social, or developmental content
- Daily time cap (120 minutes total, configurable)
- Immutable transaction ledger for audit compliance

## Deployment Roadmap

### Phase 1 — MVP (Q3 2024)
- Ishuri Ryanjye P1-P6 core curriculum
- Parent registration with NID verification
- Time-reward system (educational → entertainment)
- Basic Ganira N'Umubyeyi check-in
- Docker-based single-server deployment
- Manual moderation queue

### Phase 2 — Scale & Safety (Q1 2025)
- AI-powered chat moderation (automated PII detection, severity scoring)
- Full Ganira N'Umubyeyi with conversation prompts
- Video content delivery (HLS streaming via Cloudflare Stream)
- Offline sync for low-connectivity regions
- Multi-region PostgreSQL replication
- Automated moderation SLA enforcement

### Phase 3 — Ecosystem (Q3 2025)
- Peer chat with full safety stack
- Advanced psychoeducation content modules
- Irembo government API deep integration
- Mandatory reporting automation (Rwanda National Police Child Desk)
- S1-S6 content expansion
- Parent community features
- Analytics dashboard for REB/MINEDUC

## Safeguarding Framework

Fasha Umuziranenge implements a **multi-layered child safeguarding framework**:

### Prevention
- Dual-review content pipeline (curriculum specialist + child psychologist)
- Age-tier appropriate content gating
- No personal data exposure between children
- Parent-mediated registration and consent

### Detection
- AI-first message moderation (automated screening before human review)
- PII (Personally Identifiable Information) structural detection in chat
- Behavioral pattern analysis for grooming/abuse indicators
- Sentiment analysis on Ganira check-in responses

### Response
- SLA-graded response tiers (CRITICAL: 5min, HIGH: 2hr, MEDIUM: 8hr, LOW: 48hr)
- Mandatory reporting to Rwanda National Police Child Desk
- Parent notification within SLA
- Assigned moderator for each incident
- 30-day follow-up monitoring with documented checkpoints

### Moderator Welfare
- Rotational shifts (max 4hr/day reviewing critical content)
- Mandatory secondary trauma counseling sessions
- Qualification and certification tracking
- Cultural competency requirements

## Security & Compliance

### Legal Framework
- **Rwanda Law N°54/2011** — Relating to the Protection of the Child
- **Law N°058/2021** — Relating to the Protection of Personal Data and Privacy
- **UN Convention on the Rights of the Child (UNCRC)** — Articles 3, 12, 13, 16, 17, 19
- **African Charter on the Rights and Welfare of the Child**
- **GDPR-compatible** data protection practices

### Data Protection
- NID numbers are **never stored in plaintext** — only salted SHA-256 hashes
- Biometric data is hashed, never raw
- Chat transcripts encrypted at rest (safeguarding incidents)
- 7-year retention for safeguarding incidents (per legal requirement)
- Child date of birth used only for age-tier calculation, never exposed in APIs
- Chat messages are NOT end-to-end encrypted (moderation requirement) — parents are informed

### RLS (Row-Level Security)
PostgreSQL Row-Level Security ensures parents can only access their own family data:
- `families` — scoped to authenticated family
- `children` — scoped to children within authenticated family
- `learning_events` — scoped to family's children
- `safeguarding_incidents` — scoped to family's children (read-only for parents)

## License & IP

**Fasha Umuziranenge** is a product of **BIA — Bizimana Idea Agency**

All rights reserved. This project and its contents are proprietary. Unauthorized copying, distribution, or use is prohibited.

© 2024 BIA (Bizimana Idea Agency). All rights reserved.
