*VPMS/SiDesa — Technical Architecture Blueprint*	v1.0.0





**VILLAGE POPULATION MANAGEMENT SYSTEM**

*Sistem Informasi Administrasi Kependudukan Desa*

Complete Technical Architecture & Implementation Blueprint


Version 1.0.0

Classification: Confidential

Date: February 2026


# **Table of Contents**





# **PHASE 1 — SYSTEM THINKING**

## **1.1 System Vision**
The Village Population Management System (VPMS) — internally code-named 'SiDesa' — is a web-based application designed to digitize, centralize, and streamline the entire population administration lifecycle for Indonesian village-level governments (Pemerintah Desa). The system replaces paper-based ledgers, manual letter generation, and fragmented Excel-based record-keeping with a secure, auditable, and role-controlled digital platform.

The long-term vision is to create a reusable SaaS platform that can be deployed across thousands of Indonesian villages, each operating as an isolated tenant, while maintaining a centralized data governance layer for district (kecamatan) and regency (kabupaten) reporting. The system is designed with eventual integration to the national civil registration system (SIAK / Dukcapil) in mind.

## **1.2 Real-World Problems in Village Administration**
Indonesian village administrations face systemic challenges that this system is designed to address:

|**Problem**|**Impact**|**System Solution**|
| :- | :- | :- |
|Paper-based records prone to loss, fire, flood|Permanent data loss, citizen disputes|Digital PostgreSQL database with automated backups|
|Manual letter generation with handwritten forms|Slow service (days), inconsistent formatting|Template-based digital letter generation (< 1 minute)|
|No audit trail for data changes|Accountability gaps, potential fraud|Immutable audit log with user attribution|
|Duplicate NIK / KK entries across ledgers|Data integrity issues|Unique constraint enforcement, validation engine|
|No centralized family card management|Fragmented household data|Relational KK model with member linkage|
|Inability to produce accurate population statistics|Poor planning, misallocated budgets|Real-time dashboard with demographic analytics|
|Slow search across physical records|Hours to locate citizen data|Full-text search with indexed queries (< 500ms)|
|No migration tracking|Ghost residents, inaccurate census|Formal migration workflow with approval chain|
|Security vulnerabilities (physical records)|Unauthorized access, data tampering|RBAC, encryption at rest, TLS in transit|

## **1.3 User Personas**

### **1.3.1 Kepala Desa (Village Head)**
Role: Executive authority. Signs off on official letters. Views dashboard analytics. Does not perform data entry. Needs: High-level overview, approval queue, letter signing workflow, demographic reports. Technical Proficiency: Low to moderate. May use a smartphone or tablet primarily.

### **1.3.2 Sekretaris Desa / Admin Desa (Village Secretary / Administrator)**
Role: Primary power user. Manages all citizen records, family cards, births, deaths, migrations, and letter generation. Needs: Fast data entry forms, bulk operations, search, complete CRUD on all entities. Technical Proficiency: Moderate. Comfortable with web applications.

### **1.3.3 Staff Desa (Village Staff)**
Role: Supporting staff. Can view data and generate specific letters. Cannot modify core citizen records. Needs: Read access, letter generation for walk-in requests, print capability. Technical Proficiency: Low to moderate.

### **1.3.4 Kecamatan Officer (Future Integration)**
Role: District-level oversight. Aggregated reporting across multiple villages. Needs: Read-only dashboard, cross-village analytics. Technical Proficiency: Moderate.

## **1.4 Functional Requirements**

### **FR-01: Citizen Registration & Management**
- Register new citizens with full demographic data (NIK, name, birth date/place, gender, religion, marital status, education level, occupation, blood type, nationality, address).
- Support three citizen status types: Penduduk Tetap (permanent resident), Pendatang (newcomer/immigrant), Pindah (emigrated).
- Update citizen records with change tracking (old value, new value, timestamp, actor).
- Soft-delete citizens (never hard-delete; mark as inactive with reason).
- Photo upload capability for citizen identification.
- NIK validation: Must be exactly 16 digits, province/district/sub-district prefix validation, gender-encoded birth date validation.

### **FR-02: Family Card (Kartu Keluarga) Management**
- Create, update, and manage Kartu Keluarga records (KK number: 16 digits).
- Link multiple citizens to a single KK with specified family relationships (Kepala Keluarga, Istri, Anak, Mertua, Cucu, Famili Lain, Lainnya).
- Enforce one Kepala Keluarga per KK.
- Support KK splitting (e.g., child marries and forms new KK).
- Track KK history (previous KK linkage for members who moved).

### **FR-03: Birth Registration**
- Record birth events with full details: child name, birth date/time, birth place, gender, birth order, birth weight/length, birth attendant type, parent NIKs.
- Auto-generate temporary NIK placeholder pending Dukcapil assignment.
- Auto-link newborn to parent KK.
- Generate Surat Keterangan Kelahiran.

### **FR-04: Death Registration**
- Record death events: citizen NIK, death date/time, death place, cause of death category, reporter NIK, witness details.
- Auto-update citizen status to deceased.
- Auto-update KK membership (remove from active KK, trigger Kepala Keluarga replacement workflow if deceased was head).
- Generate Surat Keterangan Kematian.

### **FR-05: Migration Management**
- Migration In (Pindah Masuk): Register incoming citizen with origin village/city data, migration reason, migration letter reference.
- Migration Out (Pindah Keluar): Record departure with destination, reason, effective date. Update citizen status to 'Pindah'.
- Approval workflow: Migration requires Admin approval before status change takes effect.
- Migration history tracking per citizen.

### **FR-06: Digital Letter Generation**
- Template-based letter generation system supporting: Surat Keterangan Domisili, Surat Keterangan Usaha, Surat Keterangan Tidak Mampu (SKTM), Surat Keterangan Kelahiran, Surat Keterangan Kematian, Surat Pengantar, Surat Keterangan Belum Menikah, Surat Keterangan Pindah.
- Auto-populate citizen data into templates from database.
- Letter numbering system with configurable format (e.g., {nomor}/{kode\_surat}/{romawi\_bulan}/{tahun}).
- PDF generation with village header, official formatting, and signature placeholders.
- Letter tracking: issued date, purpose, requesting citizen, issuing officer.

### **FR-07: Admin Dashboard**
- Population summary: total citizens, by gender, by age group, by religion, by education, by occupation.
- Monthly trend charts: births, deaths, migrations.
- Family card statistics: total KK, average family size.
- Letter issuance statistics by type and period.
- Recent activity feed.

### **FR-08: Search & Filtering**
- Global search across citizens by NIK, name, or KK number.
- Advanced filters: gender, age range, RT/RW, religion, marital status, education, occupation, citizen status.
- Paginated results with configurable page size.
- Export search results to CSV/Excel.

### **FR-09: Reporting & Analytics**
- Demographic reports: population pyramid, religion distribution, education distribution, occupation distribution.
- Periodic reports: monthly, quarterly, annual summaries.
- Exportable reports in PDF and Excel formats.
- Comparative analytics: year-over-year trends.

### **FR-10: Audit Logging**
- Log every data mutation: CREATE, UPDATE, DELETE operations.
- Capture: actor (user ID), timestamp, entity type, entity ID, operation type, old values (JSON), new values (JSON), IP address, user agent.
- Immutable log (append-only, no UPDATE/DELETE on audit table).
- Searchable audit trail for compliance review.

## **1.5 Non-Functional Requirements**

|**Category**|**Requirement**|**Target**|
| :- | :- | :- |
|Performance|Page load time|< 2 seconds (95th percentile)|
|Performance|API response time|< 500ms (95th percentile)|
|Performance|Search response|< 300ms for indexed queries|
|Performance|Concurrent users|50 simultaneous users minimum|
|Security|Authentication|JWT with RS256, httpOnly refresh tokens|
|Security|Authorization|Role-Based Access Control (RBAC) with granular permissions|
|Security|Data encryption|AES-256 at rest, TLS 1.3 in transit|
|Security|Input validation|Server-side validation on all endpoints|
|Security|Session management|Access token: 15min, Refresh token: 7 days|
|Scalability|Data volume|Support up to 50,000 citizen records per village instance|
|Scalability|Storage|Scalable file storage for photos and generated documents|
|Availability|Uptime|99\.5% availability SLA|
|Availability|Backup|Daily automated backups with 30-day retention|
|Availability|Recovery|RPO: 24 hours, RTO: 4 hours|
|Usability|Responsive design|Functional on desktop (primary) and tablet|
|Usability|Language|Bahasa Indonesia UI|
|Maintainability|Code coverage|> 80% unit test coverage on business logic|
|Maintainability|Documentation|API documentation via Swagger/OpenAPI|

## **1.6 Compliance Considerations**
The system must adhere to Indonesian data protection regulations and government ICT standards:

- UU PDP (Undang-Undang Pelindungan Data Pribadi No. 27/2022): Personal data must be collected with lawful basis, stored securely, and protected against unauthorized access. Citizens have the right to access, correct, and request deletion of their personal data.
- PP 71/2019 (Electronic Systems and Transactions): Electronic systems handling public data must be registered and comply with government security standards.
- Audit requirements: All data changes must be traceable to a specific user with timestamp. This is critical for government systems where accountability is legally mandated.
- Data residency: Data must be stored within Indonesian territory (domestic VPS/cloud).
- Data minimization: Only collect data necessary for administration purposes.
- Access control: Implement least-privilege principle. Staff should only access data required for their role.


# **PHASE 2 — ARCHITECTURE DESIGN**

## **2.1 Architecture Decision: Modular Monolith**
After evaluating three architecture patterns — pure monolith, microservices, and modular monolith — we select the Modular Monolith pattern for the following reasons:

|**Pattern**|**Pros**|**Cons**|**Verdict**|
| :- | :- | :- | :- |
|Pure Monolith|Simple deployment, low overhead, fast development|Tight coupling, hard to scale individual modules, becomes unmaintainable at scale|Too rigid for future growth|
|Microservices|Independent scaling, technology flexibility, fault isolation|Enormous operational complexity, requires K8s expertise, network overhead, eventual consistency challenges|Overkill for village-scale system|
|Modular Monolith|Single deployment unit, clear module boundaries, easy to extract to microservices later, low operational overhead|Requires discipline to maintain module boundaries|SELECTED — best balance of simplicity and structure|

The Modular Monolith approach organizes the codebase into clearly bounded modules (citizen, family-card, birth, death, migration, letter, auth, audit, dashboard) that communicate through well-defined internal interfaces. Each module owns its own routes, controllers, services, repositories, and validation schemas. Cross-module communication happens through a shared event bus or direct service injection — never through direct database access across module boundaries.

This architecture allows a small team (2-4 developers) to develop and deploy efficiently while maintaining the structural integrity needed for future decomposition into microservices if the platform scales to SaaS.

## **2.2 Backend Architecture**

### **2.2.1 Layered Architecture**
The backend follows a strict 4-layer architecture with unidirectional dependency flow:

Layer 1 — Routes (HTTP Adapter): Express route definitions. Only responsibility is to map HTTP verbs/paths to controller methods and apply middleware (auth, validation, rate-limiting).

Layer 2 — Controllers (Application Layer): Receives validated request data, orchestrates service calls, formats HTTP responses. Contains NO business logic.

Layer 3 — Services (Business Logic Layer): Core domain logic. Validates business rules, coordinates operations, emits audit events. This is where the value lives.

Layer 4 — Repositories (Data Access Layer): Database interaction through parameterized queries or query builder (Knex.js). Returns plain objects, never leaks DB concerns upward.

### **2.2.2 Backend Folder Structure**
server/

`  `src/

`    `config/              # Environment config, database config, JWT config

`      `index.js

`      `database.js

`      `jwt.js

`    `modules/             # Feature modules (bounded contexts)

`      `auth/

`        `auth.routes.js

`        `auth.controller.js

`        `auth.service.js

`        `auth.repository.js

`        `auth.validation.js

`        `auth.test.js

`      `citizen/

`        `citizen.routes.js

`        `citizen.controller.js

`        `citizen.service.js

`        `citizen.repository.js

`        `citizen.validation.js

`        `citizen.test.js

`      `family-card/

`      `birth/

`      `death/

`      `migration/

`      `letter/

`      `dashboard/

`      `audit/

`    `middleware/           # Cross-cutting concerns

`      `authenticate.js    # JWT verification

`      `authorize.js       # RBAC permission check

`      `validate.js        # Joi/Zod validation runner

`      `rateLimiter.js     # Rate limiting

`      `errorHandler.js    # Global error handler

`      `requestLogger.js   # HTTP request logging

`    `shared/              # Shared utilities

`      `errors/            # Custom error classes

`      `utils/             # Helper functions

`      `constants/         # Enums, magic strings

`      `events/            # Internal event bus

`    `database/

`      `migrations/        # Knex migration files

`      `seeds/             # Seed data

`      `knexfile.js

`    `app.js               # Express app setup

`    `server.js            # Server entry point

`  `tests/                 # Integration tests

.env.example

`  `package.json

`  `Dockerfile

`  `docker-compose.yml

## **2.3 Frontend Architecture**

### **2.3.1 Frontend Folder Structure**
client/

`  `src/

`    `assets/              # Static assets (images, fonts)

`    `components/          # Reusable UI components

`      `common/            # Button, Input, Modal, Table, Pagination, Alert

`      `layout/            # Sidebar, Header, Footer, MainLayout

`      `forms/             # CitizenForm, FamilyCardForm, BirthForm, etc.

`    `features/            # Feature-based pages

`      `auth/              # Login, ForgotPassword

`      `dashboard/         # DashboardPage, widgets

`      `citizens/          # CitizenList, CitizenDetail, CitizenCreate

`      `family-cards/      # FamilyCardList, FamilyCardDetail

`      `births/            # BirthList, BirthRegister

`      `deaths/            # DeathList, DeathRegister

`      `migrations/        # MigrationList, MigrationCreate

`      `letters/           # LetterList, LetterGenerate, LetterPreview

`      `reports/           # ReportDashboard, ReportExport

`      `audit/             # AuditLogViewer

`      `settings/          # UserManagement, SystemSettings

`    `hooks/               # Custom React hooks

`      `useAuth.js

`      `useCitizens.js

`      `usePagination.js

`      `useDebounce.js

`    `services/            # API service layer

`      `api.js             # Axios instance with interceptors

`      `authService.js

`      `citizenService.js

`      `familyCardService.js

`    `store/               # State management (Zustand or React Context)

`      `authStore.js

`      `uiStore.js

`    `utils/               # Helpers (formatDate, formatNIK, validators)

`    `constants/           # App-wide constants, enums

`    `App.jsx

`    `main.jsx

## **2.4 API Design Strategy**
The API follows RESTful conventions with consistent patterns:

### **2.4.1 Base URL Pattern**
/api/v1/{resource}

### **2.4.2 API Endpoint Catalog**

|**Method**|**Endpoint**|**Description**|**Auth Required**|**Roles**|
| :- | :- | :- | :- | :- |
|POST|/api/v1/auth/login|Authenticate user|No|All|
|POST|/api/v1/auth/refresh|Refresh access token|No (uses refresh cookie)|All|
|POST|/api/v1/auth/logout|Invalidate session|Yes|All|
|GET|/api/v1/citizens|List citizens (paginated, filterable)|Yes|Admin, Staff, Kepala Desa|
|GET|/api/v1/citizens/:id|Get citizen detail|Yes|Admin, Staff, Kepala Desa|
|POST|/api/v1/citizens|Create citizen|Yes|Admin|
|PUT|/api/v1/citizens/:id|Update citizen|Yes|Admin|
|DELETE|/api/v1/citizens/:id|Soft-delete citizen|Yes|Admin|
|GET|/api/v1/citizens/search|Search citizens|Yes|Admin, Staff, Kepala Desa|
|GET|/api/v1/family-cards|List family cards|Yes|Admin, Staff, Kepala Desa|
|GET|/api/v1/family-cards/:id|Get family card with members|Yes|Admin, Staff, Kepala Desa|
|POST|/api/v1/family-cards|Create family card|Yes|Admin|
|PUT|/api/v1/family-cards/:id|Update family card|Yes|Admin|
|POST|/api/v1/family-cards/:id/members|Add member to KK|Yes|Admin|
|DELETE|/api/v1/family-cards/:id/members/:citizenId|Remove member from KK|Yes|Admin|
|GET|/api/v1/births|List birth records|Yes|Admin, Staff, Kepala Desa|
|POST|/api/v1/births|Register birth|Yes|Admin|
|GET|/api/v1/deaths|List death records|Yes|Admin, Staff, Kepala Desa|
|POST|/api/v1/deaths|Register death|Yes|Admin|
|GET|/api/v1/migrations|List migration records|Yes|Admin, Staff, Kepala Desa|
|POST|/api/v1/migrations|Create migration request|Yes|Admin|
|PUT|/api/v1/migrations/:id/approve|Approve migration|Yes|Admin, Kepala Desa|
|GET|/api/v1/letters|List generated letters|Yes|Admin, Staff, Kepala Desa|
|POST|/api/v1/letters/generate|Generate letter|Yes|Admin, Staff|
|GET|/api/v1/letters/:id/pdf|Download letter PDF|Yes|Admin, Staff, Kepala Desa|
|GET|/api/v1/dashboard/summary|Dashboard statistics|Yes|Admin, Kepala Desa|
|GET|/api/v1/dashboard/trends|Trend data for charts|Yes|Admin, Kepala Desa|
|GET|/api/v1/reports/:type|Generate report|Yes|Admin, Kepala Desa|
|GET|/api/v1/audit-logs|Query audit logs|Yes|Admin|
|GET|/api/v1/users|List system users|Yes|Admin|
|POST|/api/v1/users|Create user account|Yes|Admin|
|PUT|/api/v1/users/:id|Update user|Yes|Admin|

### **2.4.3 Standard Response Format**
// Success Response

{

`  `"success": true,

`  `"data": { ... },

`  `"meta": { "page": 1, "limit": 20, "total": 150, "totalPages": 8 }

}

// Error Response

{

`  `"success": false,

`  `"error": {

`    `"code": "CITIZEN\_NOT\_FOUND",

`    `"message": "Citizen with NIK 3201010101010001 not found",

`    `"details": []

`  `}

}

## **2.5 Database Schema Design**
The database schema is fully normalized to 3NF (Third Normal Form) with strategic denormalization only where query performance demands it. All tables include standard audit columns (created\_at, updated\_at, created\_by, updated\_by).

### **2.5.1 Entity Relationship Overview**
Core Entities: users, citizens, family\_cards, family\_card\_members, births, deaths, migrations, letters, audit\_logs, letter\_templates, villages (self-referencing for multi-village future).

Key Relationships: A citizen belongs to one family\_card through family\_card\_members (M:N with role). A birth references a child citizen and parent citizens. A death references a citizen. A migration references a citizen. A letter references a citizen and a letter\_template.

### **2.5.2 Complete Table Definitions**

**Table: users**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|UUID|PK, DEFAULT gen\_random\_uuid()|Primary key|
|username|VARCHAR(50)|UNIQUE, NOT NULL|Login username|
|email|VARCHAR(255)|UNIQUE, NOT NULL|Email address|
|password\_hash|VARCHAR(255)|NOT NULL|bcrypt hashed password|
|full\_name|VARCHAR(100)|NOT NULL|Display name|
|role|VARCHAR(20)|NOT NULL, CHECK IN ('admin','staff','kepala\_desa')|User role|
|is\_active|BOOLEAN|DEFAULT true|Account status|
|last\_login\_at|TIMESTAMPTZ|NULL|Last successful login|
|failed\_login\_attempts|INTEGER|DEFAULT 0|Brute force protection|
|locked\_until|TIMESTAMPTZ|NULL|Account lock expiry|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Record creation timestamp|
|updated\_at|TIMESTAMPTZ|DEFAULT NOW()|Last update timestamp|

**Table: citizens**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|UUID|PK, DEFAULT gen\_random\_uuid()|Primary key|
|nik|CHAR(16)|UNIQUE, NOT NULL|Nomor Induk Kependudukan|
|full\_name|VARCHAR(100)|NOT NULL|Citizen full name|
|birth\_place|VARCHAR(100)|NOT NULL|Place of birth|
|birth\_date|DATE|NOT NULL|Date of birth|
|gender|VARCHAR(1)|NOT NULL, CHECK IN ('L','P')|L=Laki-laki, P=Perempuan|
|blood\_type|VARCHAR(2)|NULL, CHECK IN ('A','B','AB','O')|Blood type|
|religion|VARCHAR(20)|NOT NULL|Islam, Kristen, Katolik, Hindu, Budha, Konghucu, Kepercayaan|
|marital\_status|VARCHAR(20)|NOT NULL|Belum Kawin, Kawin, Cerai Hidup, Cerai Mati|
|education\_level|VARCHAR(30)|NOT NULL|Tidak/Belum Sekolah through S3|
|occupation|VARCHAR(100)|NULL|Occupation|
|nationality|VARCHAR(3)|DEFAULT 'WNI'|WNI or WNA|
|address|TEXT|NOT NULL|Full address|
|rt|VARCHAR(3)|NOT NULL|RT number|
|rw|VARCHAR(3)|NOT NULL|RW number|
|kelurahan|VARCHAR(100)|NOT NULL|Kelurahan/Desa name|
|kecamatan|VARCHAR(100)|NOT NULL|Kecamatan name|
|kabupaten|VARCHAR(100)|NOT NULL|Kabupaten/Kota name|
|provinsi|VARCHAR(100)|NOT NULL|Province name|
|postal\_code|VARCHAR(5)|NULL|Postal code|
|phone|VARCHAR(15)|NULL|Phone number|
|mother\_nik|CHAR(16)|NULL, FK -> citizens.nik|Biological mother NIK|
|father\_nik|CHAR(16)|NULL, FK -> citizens.nik|Biological father NIK|
|status|VARCHAR(20)|DEFAULT 'active'|active, deceased, migrated\_out, inactive|
|photo\_url|VARCHAR(500)|NULL|Path to citizen photo|
|notes|TEXT|NULL|Administrative notes|
|created\_by|UUID|FK -> users.id|Creator user|
|updated\_by|UUID|FK -> users.id|Last modifier|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Record creation|
|updated\_at|TIMESTAMPTZ|DEFAULT NOW()|Last update|
|deleted\_at|TIMESTAMPTZ|NULL|Soft delete timestamp|

**Table: family\_cards**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|UUID|PK|Primary key|
|kk\_number|CHAR(16)|UNIQUE, NOT NULL|Nomor Kartu Keluarga|
|head\_citizen\_id|UUID|FK -> citizens.id, NOT NULL|Kepala Keluarga|
|address|TEXT|NOT NULL|KK registered address|
|rt|VARCHAR(3)|NOT NULL|RT|
|rw|VARCHAR(3)|NOT NULL|RW|
|kelurahan|VARCHAR(100)|NOT NULL|Kelurahan|
|kecamatan|VARCHAR(100)|NOT NULL|Kecamatan|
|kabupaten|VARCHAR(100)|NOT NULL|Kabupaten|
|provinsi|VARCHAR(100)|NOT NULL|Provinsi|
|postal\_code|VARCHAR(5)|NULL|Postal code|
|is\_active|BOOLEAN|DEFAULT true|Active/inactive KK|
|created\_by|UUID|FK -> users.id|Creator|
|updated\_by|UUID|FK -> users.id|Last modifier|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Created|
|updated\_at|TIMESTAMPTZ|DEFAULT NOW()|Updated|

**Table: family\_card\_members**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|UUID|PK|Primary key|
|family\_card\_id|UUID|FK -> family\_cards.id, NOT NULL|Family card reference|
|citizen\_id|UUID|FK -> citizens.id, NOT NULL|Citizen reference|
|relationship|VARCHAR(30)|NOT NULL|Kepala Keluarga, Istri, Anak, Mertua, Cucu, Famili Lain, Lainnya|
|joined\_at|DATE|DEFAULT CURRENT\_DATE|Date joined KK|
|left\_at|DATE|NULL|Date left KK|
|is\_active|BOOLEAN|DEFAULT true|Active member|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Created|

UNIQUE constraint on (family\_card\_id, citizen\_id) WHERE is\_active = true — prevents duplicate active memberships.

**Table: births**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|UUID|PK|Primary key|
|child\_citizen\_id|UUID|FK -> citizens.id|Registered child citizen|
|birth\_certificate\_no|VARCHAR(50)|NULL|Birth certificate number|
|birth\_date|DATE|NOT NULL|Date of birth|
|birth\_time|TIME|NULL|Time of birth|
|birth\_place\_detail|VARCHAR(200)|NOT NULL|Specific location (hospital name, etc.)|
|birth\_type|VARCHAR(20)|NOT NULL|Tunggal, Kembar 2, Kembar 3, etc.|
|birth\_order|INTEGER|NOT NULL|Child order in family|
|birth\_weight\_grams|INTEGER|NULL|Birth weight in grams|
|birth\_length\_cm|INTEGER|NULL|Birth length in centimeters|
|birth\_attendant|VARCHAR(30)|NOT NULL|Dokter, Bidan, Dukun, Lainnya|
|mother\_citizen\_id|UUID|FK -> citizens.id|Mother reference|
|father\_citizen\_id|UUID|FK -> citizens.id, NULL|Father reference|
|reporter\_citizen\_id|UUID|FK -> citizens.id|Person reporting the birth|
|notes|TEXT|NULL|Additional notes|
|created\_by|UUID|FK -> users.id|Creator|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Created|

**Table: deaths**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|UUID|PK|Primary key|
|citizen\_id|UUID|FK -> citizens.id, NOT NULL|Deceased citizen|
|death\_certificate\_no|VARCHAR(50)|NULL|Death certificate number|
|death\_date|DATE|NOT NULL|Date of death|
|death\_time|TIME|NULL|Time of death|
|death\_place|VARCHAR(200)|NOT NULL|Place of death|
|death\_cause|VARCHAR(50)|NOT NULL|Sakit, Kecelakaan, Bunuh Diri, Lainnya|
|death\_cause\_detail|TEXT|NULL|Detailed cause description|
|reporter\_citizen\_id|UUID|FK -> citizens.id|Person reporting death|
|witness1\_name|VARCHAR(100)|NOT NULL|First witness|
|witness2\_name|VARCHAR(100)|NULL|Second witness|
|notes|TEXT|NULL|Additional notes|
|created\_by|UUID|FK -> users.id|Creator|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Created|

**Table: migrations**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|UUID|PK|Primary key|
|citizen\_id|UUID|FK -> citizens.id, NOT NULL|Migrating citizen|
|migration\_type|VARCHAR(10)|NOT NULL, CHECK IN ('in','out')|Direction of migration|
|origin\_address|TEXT|NULL|Previous address (for migration in)|
|origin\_village|VARCHAR(100)|NULL|Previous village|
|origin\_district|VARCHAR(100)|NULL|Previous district|
|destination\_address|TEXT|NULL|Destination (for migration out)|
|destination\_village|VARCHAR(100)|NULL|Destination village|
|destination\_district|VARCHAR(100)|NULL|Destination district|
|reason|TEXT|NOT NULL|Reason for migration|
|migration\_date|DATE|NOT NULL|Effective date|
|reference\_letter\_no|VARCHAR(50)|NULL|Reference document number|
|status|VARCHAR(20)|DEFAULT 'pending'|pending, approved, rejected|
|approved\_by|UUID|FK -> users.id, NULL|Approver|
|approved\_at|TIMESTAMPTZ|NULL|Approval timestamp|
|rejection\_reason|TEXT|NULL|Reason if rejected|
|created\_by|UUID|FK -> users.id|Creator|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Created|
|updated\_at|TIMESTAMPTZ|DEFAULT NOW()|Updated|

**Table: letter\_templates**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|UUID|PK|Primary key|
|code|VARCHAR(30)|UNIQUE, NOT NULL|Template code (e.g., SKD, SKU, SKTM)|
|name|VARCHAR(100)|NOT NULL|Template display name|
|category|VARCHAR(50)|NOT NULL|Template category|
|body\_template|TEXT|NOT NULL|HTML/Handlebars template body|
|required\_fields|JSONB|NOT NULL|Array of required citizen/extra fields|
|is\_active|BOOLEAN|DEFAULT true|Active/inactive|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Created|
|updated\_at|TIMESTAMPTZ|DEFAULT NOW()|Updated|

**Table: letters**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|UUID|PK|Primary key|
|letter\_number|VARCHAR(50)|UNIQUE, NOT NULL|Generated letter number|
|template\_id|UUID|FK -> letter\_templates.id|Template used|
|citizen\_id|UUID|FK -> citizens.id, NOT NULL|Requesting citizen|
|purpose|TEXT|NOT NULL|Purpose of letter|
|extra\_data|JSONB|NULL|Additional template variables|
|generated\_html|TEXT|NOT NULL|Rendered HTML content|
|pdf\_url|VARCHAR(500)|NULL|Path to generated PDF|
|status|VARCHAR(20)|DEFAULT 'draft'|draft, issued, revoked|
|issued\_at|TIMESTAMPTZ|NULL|Issue timestamp|
|issued\_by|UUID|FK -> users.id|Issuing officer|
|signed\_by|UUID|FK -> users.id, NULL|Signing authority|
|revoked\_at|TIMESTAMPTZ|NULL|Revocation time|
|revoke\_reason|TEXT|NULL|Reason for revocation|
|created\_by|UUID|FK -> users.id|Creator|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Created|
|updated\_at|TIMESTAMPTZ|DEFAULT NOW()|Updated|

**Table: audit\_logs**

|**Column**|**Type**|**Constraints**|**Description**|
| :- | :- | :- | :- |
|id|BIGSERIAL|PK|Auto-incrementing ID (BIGINT for volume)|
|user\_id|UUID|FK -> users.id, NULL|Actor (NULL for system actions)|
|action|VARCHAR(20)|NOT NULL|CREATE, UPDATE, DELETE, LOGIN, LOGOUT, EXPORT|
|entity\_type|VARCHAR(50)|NOT NULL|Table/entity name|
|entity\_id|VARCHAR(100)|NOT NULL|Record identifier|
|old\_values|JSONB|NULL|Previous state (for UPDATE/DELETE)|
|new\_values|JSONB|NULL|New state (for CREATE/UPDATE)|
|ip\_address|INET|NULL|Client IP address|
|user\_agent|TEXT|NULL|Browser user agent|
|metadata|JSONB|NULL|Additional context|
|created\_at|TIMESTAMPTZ|DEFAULT NOW()|Event timestamp|

IMPORTANT: The audit\_logs table must have NO UPDATE or DELETE triggers/permissions. It is strictly append-only. The application-level database user should only have INSERT and SELECT permissions on this table.

### **2.5.3 Indexing Strategy**

|**Table**|**Index**|**Type**|**Purpose**|
| :- | :- | :- | :- |
|citizens|idx\_citizens\_nik|UNIQUE B-tree|NIK lookup (primary search key)|
|citizens|idx\_citizens\_name\_trgm|GIN (pg\_trgm)|Fuzzy name search|
|citizens|idx\_citizens\_status|B-tree|Filter by status|
|citizens|idx\_citizens\_rt\_rw|Composite B-tree|Area-based queries|
|citizens|idx\_citizens\_birth\_date|B-tree|Age-based queries|
|citizens|idx\_citizens\_deleted\_at|B-tree (partial WHERE NULL)|Active citizen filter|
|family\_cards|idx\_kk\_number|UNIQUE B-tree|KK number lookup|
|family\_card\_members|idx\_fcm\_family\_citizen|Composite B-tree|Member lookup|
|family\_card\_members|idx\_fcm\_citizen\_active|B-tree (partial WHERE active)|Active membership|
|births|idx\_births\_child|B-tree|Child citizen lookup|
|births|idx\_births\_date|B-tree|Date range queries|
|deaths|idx\_deaths\_citizen|B-tree|Citizen lookup|
|deaths|idx\_deaths\_date|B-tree|Date range queries|
|migrations|idx\_migrations\_citizen|B-tree|Citizen lookup|
|migrations|idx\_migrations\_status|B-tree|Pending approval queue|
|letters|idx\_letters\_citizen|B-tree|Citizen letters|
|letters|idx\_letters\_number|UNIQUE B-tree|Letter number lookup|
|letters|idx\_letters\_template\_date|Composite B-tree|Report queries|
|audit\_logs|idx\_audit\_entity|Composite B-tree|Entity history lookup|
|audit\_logs|idx\_audit\_user\_date|Composite B-tree|User activity lookup|
|audit\_logs|idx\_audit\_created\_at|B-tree|Chronological queries|


# **PHASE 3 — SECURITY DESIGN**

## **3.1 Authentication Strategy**
The system implements a dual-token JWT authentication flow with the following design:

**Access Token:**

- Algorithm: RS256 (RSA asymmetric signing for production; HS256 acceptable for development).
- Expiry: 15 minutes. Short-lived to limit exposure window.
- Storage: In-memory (JavaScript variable). NEVER stored in localStorage or sessionStorage (XSS vulnerability).
- Transport: Authorization: Bearer {token} header on every authenticated request.

**Refresh Token:**

- Expiry: 7 days (configurable per environment).
- Storage: httpOnly, Secure, SameSite=Strict cookie. Inaccessible to JavaScript.
- Rotation: On each refresh, old token is invalidated and new token is issued (rotation prevents replay attacks).
- Database-backed: Refresh tokens are stored hashed in a refresh\_tokens table. This enables server-side invalidation (logout from all devices).

**Account Security:**

- Password hashing: bcrypt with cost factor 12 (adaptive: increase as hardware improves).
- Brute force protection: After 5 failed attempts, account is locked for 30 minutes. Progressive lockout escalation.
- Password policy: Minimum 8 characters, at least 1 uppercase, 1 lowercase, 1 digit, 1 special character.

## **3.2 Authorization Model (RBAC)**
The system implements a granular Role-Based Access Control model with three predefined roles and a permission matrix:

|**Permission**|**Admin Desa**|**Staff**|**Kepala Desa**|
| :- | :- | :- | :- |
|citizen:create|YES|NO|NO|
|citizen:read|YES|YES|YES|
|citizen:update|YES|NO|NO|
|citizen:delete|YES|NO|NO|
|family\_card:create|YES|NO|NO|
|family\_card:read|YES|YES|YES|
|family\_card:update|YES|NO|NO|
|birth:create|YES|NO|NO|
|birth:read|YES|YES|YES|
|death:create|YES|NO|NO|
|death:read|YES|YES|YES|
|migration:create|YES|NO|NO|
|migration:approve|YES|NO|YES|
|migration:read|YES|YES|YES|
|letter:generate|YES|YES|NO|
|letter:read|YES|YES|YES|
|letter:sign|NO|NO|YES|
|letter:revoke|YES|NO|YES|
|dashboard:view|YES|NO|YES|
|report:generate|YES|NO|YES|
|report:export|YES|NO|YES|
|audit:read|YES|NO|NO|
|user:manage|YES|NO|NO|
|settings:manage|YES|NO|NO|

## **3.3 Data Encryption Strategy**
- Transport Layer: TLS 1.3 enforced via reverse proxy (Nginx). HSTS header enabled with 1-year max-age.
- Database: PostgreSQL native encryption at rest via filesystem-level encryption (LUKS for self-hosted, managed encryption for cloud PostgreSQL).
- Sensitive Fields: PII fields (NIK, phone, address) can be encrypted at application level using AES-256-GCM with envelope encryption pattern. Encryption keys managed via environment variables (production: use HashiCorp Vault or AWS KMS).
- Backup Encryption: All database backups encrypted with GPG before offsite transfer.
- File Storage: Uploaded photos stored with randomized filenames (UUID). Direct URL access requires authentication middleware.

## **3.4 Input Validation Strategy**
Defense-in-depth validation at every layer:

- Frontend (React): Form-level validation using React Hook Form + Zod schema. Provides instant user feedback. This is a UX feature, NOT a security measure.
- API Middleware (Express): Joi or Zod schema validation middleware. Every route has a corresponding validation schema. Rejects malformed requests before they reach controllers.
- Service Layer: Business rule validation (e.g., cannot register death for already-deceased citizen). These are domain logic checks that validation schemas cannot capture.
- Database Layer: PostgreSQL constraints (NOT NULL, CHECK, UNIQUE, FK) as the final safety net. Triggers for complex invariants.

## **3.5 SQL Injection Mitigation**
- Parameterized queries exclusively via Knex.js query builder. RAW SQL is prohibited except through knex.raw() with parameter bindings.
- No string concatenation in any SQL query construction. Code review checklist item.
- Database user has minimal privileges: SELECT, INSERT, UPDATE on data tables; INSERT, SELECT only on audit\_logs; no DDL permissions.
- ORM/query builder output logging in development to verify parameterization.

## **3.6 Rate Limiting**
- Global: 100 requests per minute per IP address (configurable).
- Auth endpoints (/login, /register): 5 requests per minute per IP. Prevents credential stuffing.
- Export/report endpoints: 10 requests per minute per user. Prevents abuse.
- Implementation: express-rate-limit with Redis store (or in-memory store for single-instance deployment).

## **3.7 Additional Security Headers**
helmet({

`  `contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"] } },

`  `hsts: { maxAge: 31536000, includeSubDomains: true },

`  `frameguard: { action: 'deny' },

`  `noSniff: true,

`  `xssFilter: true,

`  `referrerPolicy: { policy: 'strict-origin-when-cross-origin' }

})

## **3.8 Backup & Disaster Recovery**
- Daily automated pg\_dump with --format=custom (compressed). Scheduled via cron or systemd timer.
- Retention policy: 7 daily, 4 weekly, 12 monthly backups.
- Offsite replication: Encrypted backups copied to separate storage (different datacenter or cloud bucket).
- Recovery testing: Monthly restoration drill to verify backup integrity.
- RPO (Recovery Point Objective): 24 hours (daily backup cadence).
- RTO (Recovery Time Objective): 4 hours (includes restoration, verification, DNS cutover).
- Optional: PostgreSQL WAL archiving for point-in-time recovery (PITR) to achieve RPO < 1 hour.


# **PHASE 4 — SCALABILITY & PRODUCTION READINESS**

## **4.1 Environment Separation**

|**Environment**|**Purpose**|**Database**|**Debug Mode**|**External Services**|
| :- | :- | :- | :- | :- |
|development|Local developer machine|Local PostgreSQL (Docker)|ON, verbose logging|Mocked|
|staging|Pre-production testing|Separate PostgreSQL instance|ON, structured logging|Sandbox/test accounts|
|production|Live system|Managed/dedicated PostgreSQL|OFF, structured JSON logging|Live credentials|

Each environment has its own .env file managed through dotenv. Production secrets are managed via environment variables injected at deployment time (never committed to version control).

## **4.2 CI/CD Strategy**
CI/CD pipeline using GitHub Actions (or GitLab CI):

**Pipeline Stages:**

1. Lint: ESLint + Prettier check on all changed files.
1. Test: Run unit tests (Jest) and integration tests. Minimum 80% coverage gate.
1. Security Scan: npm audit, Snyk or Trivy for dependency vulnerabilities.
1. Build: Create production build (React build, Node.js bundle).
1. Docker Build: Build and tag Docker images.
1. Push: Push images to container registry (GHCR, Docker Hub, or private registry).
1. Deploy (Staging): Auto-deploy to staging on merge to develop branch.
1. Deploy (Production): Manual approval gate, then deploy on merge to main branch.

## **4.3 Deployment Architecture**
Recommended deployment for village-scale (single-instance):

[Client Browser] --> [Nginx Reverse Proxy (TLS termination)] --> [Node.js App (PM2 cluster)] --> [PostgreSQL]

`                                                              `--> [Static Files (React build)]

For SaaS multi-tenant deployment:

[Cloudflare CDN] --> [Load Balancer] --> [Node.js Cluster (Docker Swarm/K8s)] --> [PostgreSQL (per-tenant schema)]

## **4.4 VPS vs Cloud Discussion**

|**Factor**|**VPS (e.g., IDCloudHost, Biznet Gio)**|**Cloud (AWS, GCP, Azure)**|
| :- | :- | :- |
|Cost (Monthly)|Rp 150K-500K for 2 vCPU, 4GB RAM|Rp 500K-2M+ for equivalent|
|Data Residency|Indonesian datacenter guaranteed|Requires region selection (ap-southeast-1)|
|Management Overhead|Higher (manual updates, security patches)|Lower (managed services)|
|Scalability|Vertical only (resize VPS)|Horizontal + vertical, auto-scaling|
|Compliance|Easier for Indonesian data sovereignty|Requires careful region configuration|
|Best For|Single village, low budget, MVP phase|SaaS multi-tenant, high availability|

Recommendation: Start with Indonesian VPS (IDCloudHost or Biznet Gio) for MVP and single-village deployment. Migrate to cloud when scaling to multi-tenant SaaS.

## **4.5 Docker Strategy**
\# docker-compose.yml (Production)

services:

`  `app:

`    `build: .

`    `restart: always

`    `environment:

`      `- NODE\_ENV=production

`      `- DATABASE\_URL=postgresql://...

`    `ports:

`      `- '3000:3000'

`    `depends\_on:

`      `- db

`    `healthcheck:

`      `test: ['CMD', 'curl', '-f', 'http://localhost:3000/api/v1/health']

`      `interval: 30s

`      `timeout: 10s

`      `retries: 3

`  `db:

`    `image: postgres:16-alpine

`    `restart: always

`    `volumes:

`      `- pgdata:/var/lib/postgresql/data

`    `environment:

`      `POSTGRES\_DB: sidesa

`      `POSTGRES\_USER: sidesa\_app

`      `POSTGRES\_PASSWORD: ${DB\_PASSWORD}

`  `nginx:

`    `image: nginx:alpine

`    `ports:

`      `- '80:80'

`      `- '443:443'

`    `volumes:

`      `- ./nginx.conf:/etc/nginx/nginx.conf

`      `- ./ssl:/etc/nginx/ssl

volumes:

`  `pgdata:

## **4.6 Database Migration Strategy**
Using Knex.js migrations with the following conventions:

- Migration files named with timestamp prefix: 20260218120000\_create\_users\_table.js
- Each migration has an up() and down() function (reversible migrations).
- Migrations are idempotent and tested in CI before deployment.
- Production migrations are run as a pre-deployment step in the CI/CD pipeline.
- Schema changes require a review by at least one other developer.
- No destructive migrations (DROP COLUMN, DROP TABLE) without a multi-step deprecation process.

## **4.7 Logging Strategy**
- Library: Winston with JSON structured logging.
- Log Levels: error, warn, info, debug (production: info and above only).
- Request Logging: Morgan middleware logging method, URL, status, response time.
- Correlation ID: Every request gets a unique X-Request-ID header (UUID), propagated through all log entries for request tracing.
- Log Rotation: logrotate (Linux) or Winston daily-rotate-file transport. 30-day retention.
- Centralized Logging (future): Ship logs to ELK stack or Grafana Loki.

## **4.8 Monitoring Strategy**
- Health Check Endpoint: GET /api/v1/health returns database connectivity, disk space, memory usage.
- Application Metrics: Response time (p50, p95, p99), error rate, active connections, request throughput.
- Infrastructure: CPU, memory, disk I/O monitoring via Prometheus node\_exporter or Netdata.
- Alerting: Email/Telegram notifications on: error rate > 5%, response time p95 > 2s, disk usage > 85%, database connection failures.
- Uptime Monitoring: External uptime checker (UptimeRobot, Hetrixtools) pinging health endpoint.


# **PHASE 5 — COMPLETE TECHNICAL DOCUMENTS**

## **5.1 Software Requirements Specification (SRS) Summary**
Document ID: VPMS-SRS-001 | Version: 1.0 | Classification: Confidential

**1. Purpose**

This SRS defines the functional and non-functional requirements for the Village Population Management System (VPMS/SiDesa). The system digitizes civil registration, family card management, vital events recording, migration tracking, and official letter generation for Indonesian village administrations.

**2. Scope**

The system covers the complete lifecycle of village population administration: citizen registration (CRUD), family card management, birth registration, death registration, migration in/out workflows, digital letter generation with template engine, role-based dashboard analytics, audit logging, and reporting. Out of scope for v1.0: integration with national Dukcapil/SIAK system, biometric identification, mobile native application.

**3. Stakeholders**

Primary: Village Head (Kepala Desa), Village Secretary (Sekretaris Desa), Village Staff. Secondary: District Office (Kecamatan), Regency Civil Registration Office (Disdukcapil). Tertiary: Citizens requesting services.

**4. System Constraints**

Technology: React (frontend), Express.js/Node.js (backend), PostgreSQL (database). Deployment: Indonesian VPS or cloud with data residency compliance. Language: UI in Bahasa Indonesia, code and documentation in English.

**5. Detailed Requirements Reference**

See Phase 1 Section 1.4 (Functional Requirements) and Section 1.5 (Non-Functional Requirements) for complete requirement specifications.

## **5.2 System Architecture Document Summary**
Document ID: VPMS-SAD-001 | Pattern: Modular Monolith | Style: Layered (4-tier)

The system follows a Modular Monolith architecture deployed as a single process with clearly separated internal modules. Each module (auth, citizen, family-card, birth, death, migration, letter, dashboard, audit) owns its routes, controllers, services, and repositories. Cross-module communication uses direct service injection with interface boundaries. The backend follows a strict 4-layer architecture: Routes -> Controllers -> Services -> Repositories. The frontend is a React SPA with feature-based folder organization, communicating with the backend via RESTful APIs. See Phase 2 for complete architectural details.

## **5.3 Database Design Document Summary**
Document ID: VPMS-DDD-001 | RDBMS: PostgreSQL 16 | Normalization: 3NF

Core tables: users (authentication), citizens (population registry), family\_cards (KK registry), family\_card\_members (KK-citizen junction), births (birth events), deaths (death events), migrations (migration events with approval workflow), letter\_templates (document templates), letters (generated documents), audit\_logs (immutable change log). See Phase 2, Section 2.5 for complete table definitions, relationships, indexing strategy, and constraints.

## **5.4 API Specification Document Summary**
Document ID: VPMS-API-001 | Style: RESTful | Base URL: /api/v1

The API exposes 30+ endpoints organized by resource. All endpoints return a standard JSON envelope with success, data, and meta (pagination) fields. Error responses include a machine-readable error code and human-readable message. Authentication uses Bearer JWT tokens. Authorization is enforced per-endpoint via RBAC middleware. API documentation is auto-generated via Swagger/OpenAPI annotation. See Phase 2, Section 2.4 for the complete endpoint catalog.

## **5.5 Security Architecture Document Summary**
Document ID: VPMS-SEC-001

Authentication: Dual-token JWT (access: 15min RS256, refresh: 7d httpOnly cookie with rotation). Authorization: RBAC with 3 roles and 24 permissions. Encryption: TLS 1.3 in transit, AES-256 at rest for PII. Input validation: 4-layer defense (frontend, middleware, service, database). SQL injection prevention: parameterized queries via Knex.js. Rate limiting: per-IP and per-endpoint. Security headers via Helmet.js. Account lockout after 5 failed attempts. See Phase 3 for complete security design.

## **5.6 Deployment Guide Summary**
Document ID: VPMS-DEP-001

**Prerequisites:**

- Ubuntu 22.04+ LTS server with minimum 2 vCPU, 4GB RAM, 40GB SSD
- Docker 24+ and Docker Compose 2.x installed
- Domain name with SSL certificate (Let's Encrypt via Certbot)
- PostgreSQL 16 (Docker image or managed service)

**Deployment Steps:**

1. Clone repository and configure environment variables (.env).
1. Run docker-compose build to build application images.
1. Run database migrations: docker-compose exec app npx knex migrate:latest.
1. Run seed data (admin user): docker-compose exec app npx knex seed:run.
1. Configure Nginx reverse proxy with TLS termination.
1. Start services: docker-compose up -d.
1. Verify health: curl https://yourdomain.com/api/v1/health.
1. Configure automated backups via cron.
1. Set up uptime monitoring.

## **5.7 Development Roadmap**

|**Sprint**|**Duration**|**Deliverables**|
| :- | :- | :- |
|Sprint 0 — Foundation|2 weeks|Project scaffolding, Docker setup, database migrations, CI/CD pipeline, authentication system, RBAC framework, audit logging infrastructure|
|Sprint 1 — Core Data|3 weeks|Citizen CRUD (full), family card management, citizen-KK linking, search and filtering, pagination, data validation|
|Sprint 2 — Vital Events|2 weeks|Birth registration, death registration, status cascading (death->citizen status, death->KK membership), event history|
|Sprint 3 — Migration|2 weeks|Migration in/out workflows, approval chain, status transitions, migration history tracking|
|Sprint 4 — Letters|2 weeks|Letter template engine, 8 letter types, PDF generation, letter numbering system, letter tracking|
|Sprint 5 — Dashboard & Reports|2 weeks|Admin dashboard widgets, demographic charts, trend analytics, report generation, CSV/Excel export|
|Sprint 6 — Polish & Security|2 weeks|UI/UX refinement, performance optimization, security audit, penetration testing, load testing|
|Sprint 7 — UAT & Launch|2 weeks|User acceptance testing with real village staff, bug fixes, documentation finalization, production deployment, training|

Total estimated timeline: 17 weeks (approximately 4 months) with a 2-person development team.

## **5.8 Coding Standards Guide**

**JavaScript/Node.js Standards:**

- Style: Airbnb ESLint config with Prettier for formatting.
- Naming: camelCase for variables/functions, PascalCase for classes/components, UPPER\_SNAKE\_CASE for constants, kebab-case for file names.
- Functions: Prefer async/await over callbacks. Never use .then().catch() chains in controllers.
- Error handling: All async route handlers wrapped in try/catch or asyncHandler utility. Never swallow errors silently.
- Comments: JSDoc for all exported functions. Inline comments only for 'why', not 'what'.
- Testing: Jest for unit/integration tests. Test files co-located with source (module.test.js). Describe/it pattern.
- Imports: Group by: (1) node built-ins, (2) external packages, (3) internal modules. Separated by blank line.

**React Standards:**

- Components: Functional components with hooks. No class components.
- State: Zustand for global state (auth, UI). React Query for server state (API data caching, invalidation).
- Forms: React Hook Form + Zod for validation.
- Styling: Tailwind CSS with component-level utility classes. No inline styles. Custom components in a design system directory.
- Routing: React Router v6 with lazy loading for route-level code splitting.

**SQL/Database Standards:**

- All queries via Knex.js query builder. Raw SQL only for complex queries with knex.raw() and parameter bindings.
- Table names: snake\_case, plural (citizens, family\_cards).
- Column names: snake\_case (birth\_date, created\_at).
- Every table has: id (UUID PK), created\_at, updated\_at. Soft-deletable tables add deleted\_at.

## **5.9 Git Branching Strategy**
The project follows a simplified Git Flow model:

|**Branch**|**Purpose**|**Merges To**|**Protection**|
| :- | :- | :- | :- |
|main|Production-ready code|—|Protected: requires PR, 1 review, passing CI|
|develop|Integration branch for features|main (via release)|Protected: requires PR, passing CI|
|feature/{ticket-id}-{desc}|Individual feature development|develop|No direct push to develop|
|bugfix/{ticket-id}-{desc}|Bug fixes|develop|Same as feature|
|hotfix/{ticket-id}-{desc}|Critical production fixes|main + develop|Emergency: 1 review minimum|
|release/{version}|Release preparation|main + develop|Version bump, final testing|

**Commit Convention: Conventional Commits**

feat(citizen): add NIK validation on registration

fix(auth): prevent token refresh race condition

docs(api): update swagger annotations for migration endpoints

chore(deps): bump express to 4.19.0


# **PHASE 6 — CLAUDE CODE EXECUTION PROMPTS**
The following prompts are designed for use with Claude Code CLI to scaffold and build each system component. Each prompt is self-contained, specifies exact file paths, and follows modular design principles.

## **6.1 Master Prompt: Backend Scaffold (Express + PostgreSQL)**

PROMPT FOR CLAUDE CODE:

You are a senior backend engineer building a production-grade Express.js REST API for a Village Population Management System (SiDesa). Set up the complete backend project scaffold with the following specifications:

**PROJECT STRUCTURE:**

Create a Node.js project in /server with the following modular monolith structure:

server/

`  `src/config/ (index.js, database.js, jwt.js)

`  `src/modules/auth/ (routes, controller, service, repository, validation)

`  `src/modules/citizen/ (routes, controller, service, repository, validation)

`  `src/modules/family-card/ (same pattern)

`  `src/modules/birth/ (same pattern)

`  `src/modules/death/ (same pattern)

`  `src/modules/migration/ (same pattern)

`  `src/modules/letter/ (same pattern)

`  `src/modules/dashboard/ (same pattern)

`  `src/modules/audit/ (same pattern)

`  `src/middleware/ (authenticate.js, authorize.js, validate.js, rateLimiter.js, errorHandler.js, requestLogger.js)

`  `src/shared/errors/ (AppError.js, errorCodes.js)

`  `src/shared/utils/ (asyncHandler.js, pagination.js, nikValidator.js)

`  `src/shared/constants/ (roles.js, permissions.js, enums.js)

`  `src/database/knexfile.js

`  `src/app.js, src/server.js

**TECHNICAL REQUIREMENTS:**

- Express.js 4.x with strict middleware ordering: cors, helmet, requestLogger, rateLimiter, json parser, routes, errorHandler.
- Knex.js as query builder for PostgreSQL with connection pooling (min: 2, max: 10).
- Joi for request validation schemas.
- Winston for structured JSON logging with correlation ID (X-Request-ID).
- bcrypt (cost factor 12) for password hashing.
- jsonwebtoken for JWT operations.
- express-rate-limit with per-route configuration.
- helmet for security headers.
- cors configured for specific frontend origin.
- dotenv for environment configuration.
- Create comprehensive .env.example with all required variables.
- Create package.json with scripts: start, dev (nodemon), migrate, seed, test, lint.

**CODING STANDARDS:**

- All async handlers wrapped in asyncHandler utility.
- AppError class hierarchy: ValidationError, NotFoundError, AuthenticationError, AuthorizationError, ConflictError.
- Global error handler returns consistent JSON envelope: { success, error: { code, message, details } }.
- Every module follows the pattern: routes -> controller -> service -> repository.
- Controllers contain ZERO business logic. Services contain ALL business logic. Repositories contain ONLY database queries.
- Use JSDoc comments on all exported functions.

## **6.2 Master Prompt: Frontend Scaffold (React)**

PROMPT FOR CLAUDE CODE:

You are a senior frontend engineer building a production-grade React application for the Village Population Management System (SiDesa). Create a complete React project scaffold using Vite with the following specifications:

**PROJECT STRUCTURE:**

client/

`  `src/components/common/ (Button, Input, Select, Modal, Table, Pagination, Alert, Badge, Card, LoadingSpinner, EmptyState, ConfirmDialog)

`  `src/components/layout/ (MainLayout, Sidebar, Header, ProtectedRoute)

`  `src/features/auth/ (LoginPage, useAuth hook)

`  `src/features/dashboard/ (DashboardPage, StatCard, PopulationChart, TrendChart, RecentActivity)

`  `src/features/citizens/ (CitizenListPage, CitizenDetailPage, CitizenFormPage, CitizenSearchFilters)

`  `src/features/family-cards/ (same page pattern)

`  `src/features/births/, deaths/, migrations/, letters/, reports/, audit/, settings/

`  `src/hooks/ (useAuth, usePagination, useDebounce, useToast)

`  `src/services/ (api.js with Axios interceptors, authService, citizenService, etc.)

`  `src/store/ (authStore.js using Zustand, uiStore.js)

`  `src/utils/ (formatDate, formatNIK, formatCurrency, validators)

`  `src/constants/ (routes, roles, enums, letterTypes)

**TECHNICAL REQUIREMENTS:**

- Vite for build tooling with React 18+.
- React Router v6 with lazy loading on all feature routes.
- Zustand for auth/UI global state. React Query (TanStack Query) for all server state.
- React Hook Form + Zod for form validation.
- Tailwind CSS for styling. No component library — build custom design system.
- Axios with request/response interceptors for auth token injection and 401 auto-redirect.
- Recharts for dashboard charts.
- react-to-print for letter printing.
- UI language: Bahasa Indonesia for all labels, messages, and placeholders.
- Responsive layout: Sidebar navigation (collapsible), header with user menu, main content area.
- Dark mode support (optional, Tailwind dark: prefix).

## **6.3 Prompt: Database Migration Files**

PROMPT FOR CLAUDE CODE:

Generate complete Knex.js migration files for the Village Population Management System database. Create the following migration files in server/src/database/migrations/ with timestamp-based naming:

1. 20260101000001\_enable\_extensions.js — Enable uuid-ossp and pg\_trgm extensions.
1. 20260101000002\_create\_users\_table.js — Users table with all columns as specified in the schema (see Phase 2 Section 2.5.2).
1. 20260101000003\_create\_citizens\_table.js — Citizens table with all 30+ columns, self-referencing FKs for mother/father NIK, soft delete support.
1. 20260101000004\_create\_family\_cards\_table.js — Family cards table with head\_citizen\_id FK.
1. 20260101000005\_create\_family\_card\_members\_table.js — Junction table with unique partial index on (family\_card\_id, citizen\_id) WHERE is\_active = true.
1. 20260101000006\_create\_births\_table.js — Birth records with FKs to citizens for child, mother, father, reporter.
1. 20260101000007\_create\_deaths\_table.js — Death records with FK to citizen.
1. 20260101000008\_create\_migrations\_table.js — Migration records with approval workflow fields.
1. 20260101000009\_create\_letter\_templates\_table.js — Letter template storage.
1. 20260101000010\_create\_letters\_table.js — Generated letters with FK to template and citizen.
1. 20260101000011\_create\_audit\_logs\_table.js — Append-only audit log with BIGSERIAL PK, JSONB for old/new values.
1. 20260101000012\_create\_refresh\_tokens\_table.js — Refresh token storage for JWT rotation.
1. 20260101000013\_create\_indexes.js — All indexes as specified in Section 2.5.3 including GIN trigram index on citizens.full\_name.

**REQUIREMENTS:**

- Every migration must have both up() and down() functions (fully reversible).
- Use table.uuid('id').primary().defaultTo(knex.raw('gen\_random\_uuid()')) for primary keys.
- Use table.timestamps(true, true) for created\_at/updated\_at with timezone.
- Add appropriate CHECK constraints using knex.raw().
- Add comments on complex columns using .comment().

## **6.4 Prompt: Authentication System**

PROMPT FOR CLAUDE CODE:

Implement the complete authentication system for the SiDesa backend in server/src/modules/auth/. Create:

- auth.routes.js: POST /login, POST /refresh, POST /logout, GET /me. Apply rate limiter (5/min) on login.
- auth.controller.js: Handle HTTP request/response. Extract credentials, call service, set httpOnly cookie for refresh token, return access token in response body.
- auth.service.js: (1) login(): Verify username exists, check account lock status, compare password with bcrypt, generate access token (JWT RS256, 15min) and refresh token (random bytes, 7d), store hashed refresh token in DB, reset failed attempts on success, increment on failure, lock after 5 failures for 30 minutes. (2) refresh(): Validate refresh token from cookie, check against DB, implement token rotation (invalidate old, issue new), return new access+refresh tokens. (3) logout(): Invalidate refresh token in DB, clear cookie.
- auth.repository.js: CRUD for users table and refresh\_tokens table.
- auth.validation.js: Joi schemas for login (username: required string, password: required string min 8) and refresh (no body required, token from cookie).

**SECURITY REQUIREMENTS:**

- NEVER return password\_hash in any response.
- Access token payload: { userId, username, role, permissions[] }. Do not include sensitive data.
- Refresh token cookie: httpOnly=true, secure=true (production), sameSite='strict', path='/api/v1/auth'.
- Log all authentication events to audit log: LOGIN\_SUCCESS, LOGIN\_FAILURE, LOGOUT, TOKEN\_REFRESH.

## **6.5 Prompt: RBAC System**

PROMPT FOR CLAUDE CODE:

Implement the Role-Based Access Control system for SiDesa:

- server/src/shared/constants/roles.js: Export ROLES enum { ADMIN: 'admin', STAFF: 'staff', KEPALA\_DESA: 'kepala\_desa' }.
- server/src/shared/constants/permissions.js: Export PERMISSIONS object mapping each role to an array of permission strings (e.g., 'citizen:create', 'citizen:read', etc.) as defined in Phase 3 Section 3.2 permission matrix. Export a helper function hasPermission(role, permission) that checks the matrix.
- server/src/middleware/authenticate.js: Middleware that (1) extracts Bearer token from Authorization header, (2) verifies JWT signature and expiry, (3) attaches user object to req.user, (4) returns 401 with INVALID\_TOKEN or TOKEN\_EXPIRED error code on failure.
- server/src/middleware/authorize.js: Higher-order middleware factory: authorize(...requiredPermissions) returns middleware that checks if req.user.role has ALL required permissions. Returns 403 with INSUFFICIENT\_PERMISSIONS error code on failure.
- Usage pattern in routes: router.get('/citizens', authenticate, authorize('citizen:read'), citizenController.list)

## **6.6 Prompt: Audit Logging System**

PROMPT FOR CLAUDE CODE:

Implement the audit logging system for SiDesa:

- server/src/modules/audit/audit.service.js: (1) log(userId, action, entityType, entityId, oldValues, newValues, req) — inserts an audit record with IP address and user agent from request. (2) This must be non-blocking: use setImmediate or a dedicated write queue so audit logging never slows down the main request. (3) Gracefully handle logging failures (log error but do not crash request).
- server/src/modules/audit/audit.repository.js: INSERT-only repository. No update or delete methods. Query methods: findByEntity(entityType, entityId), findByUser(userId, dateRange), findAll(filters, pagination).
- server/src/modules/audit/audit.controller.js + audit.routes.js: GET /api/v1/audit-logs with filters: entity\_type, entity\_id, user\_id, action, date\_from, date\_to. Paginated. Admin-only access.
- Integration pattern: In each service (citizen, family-card, etc.), after successful CREATE/UPDATE/DELETE, call auditService.log(). Pass the old values (for update/delete) and new values (for create/update) as JSONB.

## **6.7 Prompt: Dashboard Analytics**

PROMPT FOR CLAUDE CODE:

Implement the dashboard analytics system:

**Backend (server/src/modules/dashboard/):**

- dashboard.service.js: (1) getSummary() — Returns: total citizens (by status), gender distribution, religion distribution, education distribution, age group distribution (0-5, 6-17, 18-25, 26-45, 46-60, 60+), total active KK, average family size. All using optimized aggregate queries. (2) getTrends(period) — Returns monthly counts for last 12 months: births, deaths, migrations in/out. (3) getLetterStats(period) — Returns letter issuance count by type for given period.
- dashboard.repository.js: Optimized PostgreSQL aggregate queries using GROUP BY, COUNT, DATE\_TRUNC. Use CTEs (Common Table Expressions) for complex multi-aggregate queries to avoid multiple round trips.
- dashboard.controller.js + dashboard.routes.js: GET /summary, GET /trends?period=12m, GET /letter-stats?period=12m. Admin and Kepala Desa access.

**Frontend (client/src/features/dashboard/):**

- DashboardPage.jsx: Grid layout with StatCard components (total population, total KK, births this month, deaths this month). Population pyramid chart. Religion/education pie charts. Monthly trend line chart (births, deaths, migrations). Recent activity feed.
- Use Recharts for all chart components. Use React Query for data fetching with 5-minute stale time.

## **6.8 Prompt: Digital Document Generator System**

PROMPT FOR CLAUDE CODE:

Implement the letter/document generation system:

**Backend:**

- server/src/modules/letter/letter.service.js: (1) generateLetter(templateCode, citizenId, extraData, userId) — Fetches citizen data, fetches template, renders template with Handlebars (citizen fields + extraData + system fields like letter number, date, village info), saves generated HTML to letters table, generates PDF via Puppeteer, returns letter record. (2) generateLetterNumber(templateCode) — Auto-generates sequential letter number in format: {sequence}/{template\_code}/{roman\_month}/{year}. Sequence resets annually. Thread-safe using PostgreSQL advisory lock or SELECT FOR UPDATE. (3) getLetterPdf(letterId) — Returns PDF buffer for download.
- server/src/modules/letter/templates/ directory: Create Handlebars HTML templates for each letter type: surat-keterangan-domisili.hbs, surat-keterangan-usaha.hbs, surat-keterangan-tidak-mampu.hbs, surat-keterangan-kelahiran.hbs, surat-keterangan-kematian.hbs, surat-pengantar.hbs, surat-keterangan-belum-menikah.hbs, surat-keterangan-pindah.hbs.
- Each template must include: village header with official formatting, letter number, date (Indonesian format: 18 Februari 2026), body text with Handlebars variables ({{citizen.full\_name}}, {{citizen.nik}}, etc.), purpose section, signature block (Kepala Desa name, position, stamp placeholder).
- PDF generation: Use Puppeteer in headless mode to convert rendered HTML to PDF with A4 page size, appropriate margins, and print-quality rendering.

**Frontend:**

- LetterGeneratePage.jsx: Step wizard: (1) Select letter type, (2) Search and select citizen, (3) Fill additional fields (purpose, specific data), (4) Preview rendered letter, (5) Confirm and generate. Include print button and PDF download button.

## **6.9 Prompt: Seed Data**

PROMPT FOR CLAUDE CODE:

Create comprehensive seed files for the SiDesa database in server/src/database/seeds/:

1. 01\_users.js: Create 3 users: (1) admin (Admin Desa, username: admin, password: Admin@2026!), (2) staff (Staff, username: staff, password: Staff@2026!), (3) kepala\_desa (Kepala Desa, username: kepaladesa, password: Kades@2026!). Hash passwords with bcrypt.
1. 02\_letter\_templates.js: Seed all 8 letter templates with template codes (SKD, SKU, SKTM, SKL, SKKM, SP, SKBM, SKP), names in Indonesian, and Handlebars body templates.
1. 03\_citizens.js: Generate 50 realistic Indonesian citizen records with valid NIK format (16 digits: 6 digits area code + 6 digits birth date (DD for female adds 40) + 4 digits sequence), realistic names (mix of Javanese, Sundanese, Batak, Minang names), proper addresses with RT/RW, varied religions, education levels, occupations, and marital statuses. Include mix of genders, ages (0-80), and statuses.
1. 04\_family\_cards.js: Create 15 family cards and link the 50 citizens as members with appropriate relationships (Kepala Keluarga, Istri, Anak, etc.). Ensure each KK has exactly one Kepala Keluarga.
1. 05\_births.js: Create 5 birth records linked to child citizens and their parents.
1. 06\_deaths.js: Create 2 death records with corresponding citizen status updates.
1. 07\_migrations.js: Create 3 migration records (1 approved in, 1 approved out, 1 pending).

**CRITICAL: All seed data must be realistic and internally consistent. NIK numbers must validate correctly. Family relationships must make logical sense. Dates must be consistent (parent older than child, death date after birth date, etc.).**

## **6.10 Prompt: Production Docker Setup**

PROMPT FOR CLAUDE CODE:

Create a production-ready Docker setup for SiDesa:

**Files to create:**

- Dockerfile (multi-stage build): Stage 1 (builder): node:20-alpine, install dependencies, copy source. Stage 2 (runner): node:20-alpine, copy only node\_modules and built files, create non-root user (sidesa), set NODE\_ENV=production, expose port 3000, healthcheck with curl, CMD ['node', 'src/server.js'].
- docker-compose.yml: Services: app (built from Dockerfile, env vars from .env, depends on db, restart always, healthcheck), db (postgres:16-alpine, persistent volume, resource limits), nginx (nginx:alpine, ports 80/443, TLS config, depends on app). Volumes: pgdata (persistent), nginx-conf, ssl-certs.
- docker-compose.dev.yml: Override for development: app mounts source as volume (hot reload with nodemon), db exposes port 5432 locally, no nginx (direct access to app:3000).
- nginx/nginx.conf: Production Nginx config with: TLS 1.3, HTTP/2, gzip compression, security headers, proxy\_pass to app:3000 for /api, serve static React build for all other paths, rate limiting zone, access/error logs.
- .dockerignore: node\_modules, .git, .env, \*.md, tests/, .vscode/.
- scripts/backup.sh: Automated PostgreSQL backup script using pg\_dump, compress with gzip, retain last 30 daily + 12 monthly, log to /var/log/sidesa-backup.log.
- scripts/restore.sh: Restore from backup with safety confirmation prompt.

**SECURITY:**

- App container runs as non-root user.
- Database credentials from environment variables (never hardcoded).
- Nginx drops server version header.
- Docker network isolates db from external access (only app can reach db).


# **PHASE 7 — STRATEGIC CONSIDERATIONS**

## **7.1 Risk Analysis**

|**Risk**|**Probability**|**Impact**|**Mitigation**|
| :- | :- | :- | :- |
|Data loss due to hardware failure|Medium|Critical|Daily automated backups, offsite replication, RAID storage|
|Security breach (unauthorized access to PII)|Medium|Critical|RBAC, encryption, audit logs, regular security audits, penetration testing|
|User resistance to digital system adoption|High|High|Phased rollout, hands-on training, hybrid (digital+paper) transition period, intuitive UI design|
|Internet connectivity issues in rural villages|High|Medium|Progressive Web App (PWA) with offline capability for read operations, local caching, sync on reconnect|
|Single point of failure (single server)|Medium|High|Health monitoring, automated restart (PM2/Docker), hot standby for critical deployments|
|NIK data quality issues from legacy manual records|High|Medium|Data import validation pipeline, batch validation tools, reconciliation workflow|
|Regulatory changes in data protection laws|Low|Medium|Modular compliance layer, regular legal review, configurable data retention policies|
|Performance degradation with data growth|Low|Medium|Indexing strategy, query optimization, pagination enforcement, archival strategy for historical data|
|Developer turnover / bus factor|Medium|Medium|Comprehensive documentation, coding standards, automated tests, modular architecture|

## **7.2 Future Feature Expansion**

### **7.2.1 Dukcapil API Integration**
The most critical future integration is with the national civil registration system (SIAK/Dukcapil) operated by the Ministry of Home Affairs (Kemendagri). This would enable: real-time NIK verification against national database, automated birth/death certificate number retrieval, KK number validation and cross-reference, population data synchronization with national records. Implementation requires MOU with Disdukcapil at kabupaten level and adherence to their API specifications (typically SOAP-based web services with X.509 certificate authentication).

### **7.2.2 Additional Planned Features**
- E-Signature: Digital signature integration (BSrE — Balai Sertifikasi Elektronik) for legally binding digital letter signing.
- Offline Mode (PWA): Service worker caching for read operations when internet is unavailable. Sync queue for write operations.
- Mobile App: React Native wrapper for field data collection (e.g., RT/RW visiting households).
- Multi-Village Tenancy: Schema-per-tenant or row-level security for SaaS deployment.
- Kecamatan Dashboard: Aggregated cross-village reporting for district administration.
- Citizen Self-Service Portal: Citizens can check their registration status and request letters online.
- WhatsApp Integration: Notification to citizens when their requested letter is ready.
- OCR Document Scanning: Scan and digitize legacy paper records.
- Data Export for BPS: Formatted export for Indonesian Central Statistics Agency (BPS) reporting.

## **7.3 Performance Optimization Ideas**
- Database: Connection pooling (PgBouncer for high concurrency), materialized views for dashboard aggregates (refreshed via cron), partial indexes on status columns, table partitioning on audit\_logs by date range.
- Application: Response caching (Redis) for dashboard data with 5-minute TTL, lazy loading on frontend routes, image optimization (sharp/webp for citizen photos), pagination on all list endpoints (no unbounded queries).
- Infrastructure: CDN for static assets (Cloudflare), Nginx micro-caching for read-heavy endpoints, HTTP/2 server push for critical CSS/JS, gzip/brotli compression.
- Search: PostgreSQL full-text search with tsvector for citizen name search, pg\_trgm for fuzzy matching, consider Elasticsearch/Meilisearch if search volume exceeds PostgreSQL capabilities.

## **7.4 Monetization Model (If Productized)**
If SiDesa is productized as a GovTech SaaS platform:

|**Model**|**Description**|**Price Range (IDR/month)**|**Target**|
| :- | :- | :- | :- |
|Freemium (Desa Basic)|Up to 1,000 citizens, basic features, community support|Free|Small villages, pilot programs|
|Desa Pro|Up to 10,000 citizens, full features, email support, PDF watermark removed|Rp 200,000 - 500,000|Medium villages|
|Kecamatan Bundle|10 village instances, district dashboard, aggregated reporting|Rp 2,000,000 - 5,000,000|District governments|
|Kabupaten Enterprise|Unlimited villages, dedicated support, on-premise option, SLA guarantee, custom integrations|Custom (Rp 10M+)|Regency governments|
|Implementation Services|On-site training, data migration, customization|Project-based|Any tier|

## **7.5 Government SaaS Strategy**
Entering the Indonesian GovTech market requires a specific go-to-market approach:

- Entry Point: Target village fund (Dana Desa) allocation for IT systems. Many villages have budget for digitization under the village fund program but lack vendor options.
- Procurement Channel: Register on LKPP (Lembaga Kebijakan Pengadaan Barang/Jasa Pemerintah) e-katalog for direct government procurement eligibility.
- Pilot Strategy: Offer free deployment to 5-10 villages in one kabupaten. Use success stories for marketing. Village heads are influential in peer networks.
- Partnership: Partner with local ISPs or telco companies (Telkom, Telkomsel) who already have government relationships and rural connectivity infrastructure.
- Compliance: Obtain ISO 27001 certification for information security. Register the electronic system with Kominfo as required by GR 71/2019.
- Sustainability: Offer annual support contracts. Government procurement cycles are annual, so align licensing with fiscal year (January-December).
- Data Sovereignty: Guarantee Indonesian data residency. Use Indonesian cloud providers (Biznet Gio, Telkom Sigma, IDCloudHost) for government trust.


# **APPENDIX A — Environment Variables Reference**

\# Application

NODE\_ENV=production

PORT=3000

APP\_NAME=SiDesa

APP\_URL=https://sidesa.yourdomain.com

FRONTEND\_URL=https://sidesa.yourdomain.com

\# Database

DB\_HOST=localhost

DB\_PORT=5432

DB\_NAME=sidesa

DB\_USER=sidesa\_app

DB\_PASSWORD=<strong-random-password>

DB\_POOL\_MIN=2

DB\_POOL\_MAX=10

\# JWT

JWT\_ACCESS\_SECRET=<256-bit-random-secret>

JWT\_REFRESH\_SECRET=<256-bit-random-secret>

JWT\_ACCESS\_EXPIRY=15m

JWT\_REFRESH\_EXPIRY=7d

\# Security

BCRYPT\_ROUNDS=12

RATE\_LIMIT\_WINDOW\_MS=60000

RATE\_LIMIT\_MAX=100

AUTH\_RATE\_LIMIT\_MAX=5

ACCOUNT\_LOCK\_DURATION\_MINUTES=30

MAX\_FAILED\_LOGIN\_ATTEMPTS=5

\# Logging

LOG\_LEVEL=info

LOG\_FORMAT=json

\# Village Information (for letter generation)

VILLAGE\_NAME=Desa Sukamakmur

VILLAGE\_DISTRICT=Kecamatan Sukaresmi

VILLAGE\_REGENCY=Kabupaten Cianjur

VILLAGE\_PROVINCE=Jawa Barat

VILLAGE\_HEAD\_NAME=H. Ahmad Supriatna, S.Sos

VILLAGE\_HEAD\_NIP=197205151998031004

# **APPENDIX B — Technology Stack Summary**

|**Layer**|**Technology**|**Version**|**Purpose**|
| :- | :- | :- | :- |
|Runtime|Node.js|20 LTS|Server-side JavaScript runtime|
|Backend Framework|Express.js|4\.x|HTTP server and routing|
|Database|PostgreSQL|16|Relational data storage|
|Query Builder|Knex.js|3\.x|SQL query builder and migrations|
|Authentication|jsonwebtoken|9\.x|JWT token generation/verification|
|Password Hashing|bcrypt|5\.x|Adaptive password hashing|
|Validation|Joi|17\.x|Request schema validation|
|Logging|Winston|3\.x|Structured logging|
|Security Headers|Helmet|7\.x|HTTP security headers|
|Rate Limiting|express-rate-limit|7\.x|Request rate limiting|
|Frontend Framework|React|18\.x|UI component library|
|Build Tool|Vite|5\.x|Frontend build and dev server|
|State Management|Zustand|4\.x|Client-side state|
|Server State|TanStack Query|5\.x|API data caching|
|Forms|React Hook Form|7\.x|Form state management|
|Schema Validation|Zod|3\.x|Frontend validation schemas|
|Charts|Recharts|2\.x|Dashboard visualizations|
|Styling|Tailwind CSS|3\.x|Utility-first CSS|
|HTTP Client|Axios|1\.x|API requests|
|PDF Generation|Puppeteer|21\.x|HTML to PDF conversion|
|Template Engine|Handlebars|4\.x|Letter template rendering|
|Process Manager|PM2|5\.x|Node.js process management|
|Reverse Proxy|Nginx|1\.25|TLS termination, static serving|
|Containerization|Docker|24\.x|Application containerization|
|Testing|Jest|29\.x|Unit and integration testing|
|Linting|ESLint|8\.x|Code quality enforcement|
|Formatting|Prettier|3\.x|Code formatting|






**END OF DOCUMENT**

Village Population Management System — Technical Architecture Blueprint v1.0.0

Generated: February 2026
Page  — Confidential
