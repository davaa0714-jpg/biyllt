# User Setup Instructions

## Problem
The application uses hardcoded test user IDs (1 for director, 2 for manager) which don't exist in your database. This causes foreign key constraint violations when trying to create meetings.

## Solution

You need to create these test users in your Supabase database. Follow these steps:

### Option 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Click on "SQL Editor" in the left sidebar
3. Create a new query
4. Copy the contents of `create_test_users.sql` file
5. Run the query

### Option 2: Using Command Line (psql)

If you have psql installed:

```bash
psql -h your-supabase-host.supabase.co -U postgres -d postgres -f create_test_users.sql
```

### What Users Will Be Created

- **Director** (ID 1): director@example.com - "Директор Батаа"
- **Manager** (ID 2): manager@example.com - "Менежер Тугс"  
- **Employee 1** (ID 3): employee1@example.com - "Ажилтан Ням"
- **Employee 2** (ID 4): employee2@example.com - "Ажилтан Болд"
- **Employee 3** (ID 5): employee3@example.com - "Ажилтан Сарай"

A test team "Тестийн баг" (TEAM001) will also be created with employees 3, 4, and 5 as members.

## After Setup

Once the test users are created:
1. The director (ID 1) can create meetings and notifications will be sent to all other users
2. The manager (ID 2) can create meetings and notifications will be sent to all other users
3. Notifications will include all users in the team or all users if no team is specified

## Notification System

When a new meeting is created:
- If the meeting has a `team_id`: All team members (except organizer) receive a notification
- If no `team_id`: All users (except organizer) receive a notification
- Notifications include the meeting title and link to the meetings page
