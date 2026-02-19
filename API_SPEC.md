# API Specification

Base URL: /api

---

# Auth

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

---

# Citizens

GET /citizens
POST /citizens
PUT /citizens/:id
DELETE /citizens/:id  (soft delete)

---

# Family Cards

GET /family-cards
POST /family-cards
POST /family-cards/:id/members

---

# Birth

POST /births

Flow:
1. Insert child to citizens
2. Insert birth record
3. Add to family_members

---

# Death

POST /deaths

Flow:
1. Insert death record
2. Update citizen.status = 'deceased'
3. Deactivate family membership

---

# Migration

POST /migrations

If type = out:
- Update citizen.status = 'migrated_out'
- Deactivate family membership

---

# Dashboard

GET /dashboard

Returns:
{
  total_citizens,
  total_family_cards,
  total_male,
  total_female,
  total_deceased
}
