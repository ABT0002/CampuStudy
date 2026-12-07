# CampuStudy

**Repository:** https://github.com/ABT0002/CampuStudy

## Collaborators Involved in the Project

| Team Member | Contributions |
|---|---|
| Joseph Maslanka | Study Group Search UI (US9, PR #26) and its documentation (PR #29). Connected the search and the new Create Study Group form to the backend and fixed the expertise-level format mismatch (PR #39) |
| Abel Sebhatu | Implemented the Express backend for creating and searching study groups, including saving new groups to SQLite and building search queries from the selected filters (PR #38) |
| Muhammad Sayyad | Study Group Details page (US10, PR #30) and its documentation (PR #33). Final README and verification from a fresh clone |
| Tim Burda | SQLite database schema, `npm run db:init` setup script, and database tests (PR #31) |
| Hannah Kuklinski | Frontend CI pipeline with Playwright tests (PR #28), expanded to run the backend tests and check frontend–backend communication (PR #41) |
| Jon Chernus | UML deployment diagram (Sprint 4) |

## Purpose

CampuStudy helps students connect with study groups based on subject, schedule, and study preferences. Students often rely on friends, group chats, or social media to find study partners and even classmates in the same course may have different schedules, locations, and study preferences. CampuStudy helps students discover existing study groups or create one that matches their needs.

**Example scenario:** Ben, a Pitt student enrolled in CS 1501 wants to find a study group before his midterm. He searches for CS 1501 groups that meet on Wednesday afternoons at the Hillman Library, opens a study group from the search results by clicking the **View details** button, reads its details and decides whether he wants to request an invitation to join the study group.

**Core functionality:**
1. **Find Existing Study Groups**
   - Search and filter by subject, meeting time, location, group size, expertise level and study preferences (FR9)
   - View a group's details to find a compatible group (FR10)
2. **Create Your Own Study Group**
   - Specify the subject, meeting time, location and maximum group size (FR3)
   - Choose the expertise level and study preferences (FR3)

## Technology Stack

CampuStudy uses a three-tier client-server architecture consisting of a React frontend, a Node.js/Express backend and a SQLite database

| Layer | Technology | Justification |
|---|---|---|
| Language(s) | JavaScript | Allows the team to use one language across frontend and backend, reducing development complexity |
| Frontend | React (with Vite) | Supports reusable interface components for searching, creating, and viewing study groups, supporting our usability goal (NFR1) |
| Backend | Node.js + Express | Separates application logic and validation from the interface, preparing for authorization checks that support our security design goal (NFR4) |
| Database | SQLite | Lightweight relational storage for users, study groups, memberships, and invitations, with a simple local setup |
| Testing (CI) | Node.js, Playwright, GitHub Actions | Tests the backend and frontend automatically on every pull request and push |

## Architecture

![Subsystem Decomposition](docs/subsystem-decomp.png)

![Deployment Diagram](docs/deployment-diagram.png)

- **Frontend:** React components handle group searching, creation and displaying group details.
- **Backend:** Express separates request handling, validation, and database operations into distinct layers.
- **Database:** SQLite stores study group information and supports retrieving and creating groups.

| Subsystem | Folder |
|---|---|
| User interface | `frontend/src/` |
| Study group management | `backend/src/subsystems/study-group-management/` |
| Group search | `backend/src/subsystems/group-search/` |
| Data management | `backend/src/subsystems/data-management/` |
| Account management, Membership/invitation | `backend/src/subsystems/account-management/`, `membership-invitation/` (planned) |

## Prerequisites

- Git
- Node.js 22.12+ (tested with v24.21.0)
- npm (comes with Node.js) (tested with 11.19.0)

## How to Run the Application

The backend and the frontend run separately, so use two terminals and keep both running.

```
git clone https://github.com/ABT0002/CampuStudy.git
cd CampuStudy
```

**Backend (first terminal):**
```
# In repo root
cd backend
npm install
npm run db:init
npm start
```
The backend runs at `http://localhost:5000`

**macOS users:** AirPlay Receiver uses port 5000. If the page shows "Unable to load study groups" or a 403 error, turn it off in **System Settings -> General -> AirDrop & Continuity -> Airplay Receiver (off)**, then restart the backend.

**Frontend (second terminal):**
```
# In repo root
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173/` in a browser.

## How to Verify the Application

The database starts empty. To test the full create -> save -> search -> details workflow:

1. Click **+ Create Study Group**, enter *CS 1501, Wednesday, 3:00 PM, Hillman Library, 4, Beginner, Collaborative*, and then click **Create Group**.
2. Search for `CS 1501` on **Wednesday** and click on **Search Groups**.
3. Click on **View details** then **Back to search results**. Check if the search filters are kept.
4. Refresh the page (the group is still there because it is saved in the database)

## Validating Code Implementation with Pipelines

On every pull request and push, GitHub Actions runs two jobs:
- **Build job:** makes sure all dependencies for the frontend, backend, and database install.
- **Run Test:** initializes the database, adds test study groups, and runs the backend and frontend tests.

## Current Implementation Status

### Working
- Create a study group (US3, FR3)
- Search for compatible study groups (US9, FR9)
- View study group details (US10, FR10)

### Not Yet Implemented
- University authentication (C2) and accounts (FR1, FR2)
- Editing groups, inviting and removing members, accepting invitations, and leaving groups (FR4–FR8)
- Requesting an invitation (FR11) and viewing joined groups (FR12)

## Features

### Create a Study Group (US3)
Students can create a new study group, which is saved in the SQLite database. Click **+ Create Study Group**, fill out the form, and click **Create Group**. Missing fields or a maximum group size under 2 show an error, and no group is created.

**Current Limitations:** Users do not sign in yet, so the creator is not assigned as the group's administrator.

### Study Group Search UI (US9)
Students can find compatible study groups by course or subject, meeting day, time, location, maximum group size, expertise level, and study preferences. Enter a course or select filters and click **Search Groups**, or click **Clear Filters** to reset. A message is displayed when no groups match.

**Current Limitations:** The search page filters the groups in the browser. The backend search endpoint is available but not yet used by the page.

### Study Group Details Page (US10)
The Study Group Details page allows students to view the details of any study group so they can decide whether they want to join it. Click the **View details** button on a search result to see the group's subject, meeting time, location, maximum group size, expertise level and study preference. **Back to search results** returns to the search results with the user's selected search filters kept intact.

**Current Limitations:** Clicking **Request an invitation** currently displays a "coming soon" message.

## GenAI usage
GenAI was used in making this project. Refer to doc for more information.