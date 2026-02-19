# SiDesa – Backend Master Specification
Version: 1.0
Type: Web Programming Academic Project
Stack: Express.js + PostgreSQL

---

# 1. Project Purpose

Build a simplified but realistic Village Population Management System backend
for a Web Programming course.

The system must demonstrate:

- REST API development
- Authentication with JWT
- Role-based access control
- Relational database usage
- CRUD operations
- Real-world administrative workflows

This is NOT an enterprise system.
Keep it simple and beginner-friendly.

---

# 2. Tech Stack

- Node.js
- Express.js
- PostgreSQL
- pg (node-postgres)
- bcrypt
- jsonwebtoken
- dotenv

No advanced patterns.
No repository layer.
No over-engineering.

---

# 3. Folder Structure (Simple)

server/
  routes/
  controllers/
  config/
  middleware/
  app.js
  server.js

Keep logic inside controllers.
Use async/await.

---

# 4. Database Design

## 4.1 users

- id (UUID)
- username (unique)
- password_hash
- role ('admin','staff','kepala_desa')
- created_at

---

## 4.2 citizens

- id (UUID)
- nik (16 char unique)
- full_name
- birth_place
- birth_date
- gender ('L','P')
- religion
- marital_status
- education
- occupation
- address
- rt
- rw
- status ('active','deceased','migrated_out')
- created_at
- deleted_at (nullable for soft delete)

Important:
- Never hard delete citizens.
- Use soft delete (update deleted_at).

---

## 4.3 family_cards

- id (UUID)
- kk_number (unique)
- address
- rt
- rw
- created_at

---

## 4.4 family_members

- id
- family_card_id (FK)
- citizen_id (FK)
- relationship
- is_active (boolean)

Rule:
One citizen can only have one active family membership.

---

## 4.5 births

- id
- child_citizen_id (FK)
- mother_id (FK)
- father_id (FK)
- birth_date
- birth_place
- created_at

Birth Flow:
1. Insert child into citizens
2. Insert record into births
3. Add child into family_members

---

## 4.6 deaths

- id
- citizen_id (FK)
- death_date
- death_place
- cause
- created_at

Death Flow:
1. Insert into deaths
2. Update citizen.status = 'deceased'
3. Set family_members.is_active = false

---

## 4.7 migrations

- id
- citizen_id (FK)
- type ('in','out')
- origin_address
- destination_address
- migration_date
- status ('pending','approved')
- created_at

Migration Flow:

If type = 'out':
- Update citizen.status = 'migrated_out'
- Deactivate family membership

If type = 'in':
- Insert citizen
- Insert migration record

---

# 5. Authentication

POST /auth/login

Body:
{
  username,
  password
}

Response:
{
  token,
  user: { id, username, role }
}

Use JWT middleware:
authenticateToken

Role rules:
- admin → full access
- staff → read + create events
- kepala_desa → dashboard + approvals

---

# 6. API Endpoints

## Citizens
GET /citizens
POST /citizens
PUT /citizens/:id
DELETE /citizens/:id  (soft delete)

---

## Family Cards
GET /family-cards
POST /family-cards
POST /family-cards/:id/members

---

## Birth
POST /births

---

## Death
POST /deaths

---

## Migration
POST /migrations

---

## Dashboard
GET /dashboard

Return:
{
  total_citizens,
  total_family_cards,
  total_male,
  total_female,
  total_deceased
}

---

# 7. AI Development Rules (IMPORTANT)

You are building an academic backend project.

Rules:

- Keep code beginner-friendly.
- Do not add unnecessary abstractions.
- Use async/await.
- Use parameterized PostgreSQL queries.
- Always use try/catch.
- Always validate required fields.
- Never hard delete citizens.
- Keep folder structure simple.
- Follow the development order strictly.

---

# 8. Development Order

1. Setup Express server
2. Setup PostgreSQL connection
3. Implement authentication
4. Implement citizen CRUD
5. Implement family cards
6. Implement birth
7. Implement death
8. Implement migration
9. Implement dashboard

Do not skip steps.
Do not over-engineer.
Keep everything simple.
