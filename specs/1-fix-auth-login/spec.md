# Feature Specification: Fix Authentication and Login Issues

**Feature Branch**: `1-fix-auth-login`
**Created**: 2026-01-06
**Status**: Draft
**Input**: User description: "SYSTEM ACTION: Implement Phase 2 Specs from Google Doc Read the project requirements and finalize the code. We are stuck in a refresh loop and Login is not working. Follow these specs: 1. Backend (main.py): Ensure CORSMiddleware is active for http://localhost:3000. Fix the get_current_user dependency to correctly decode JWT tokens. Ensure create_task saves the user_id from the token. 2. Frontend (index.js): Use a clean useEffect to handle localStorage (Fix the ReferenceError). The axios calls must point to http://127.0.0.1:8000. Login Fix: Use URLSearchParams for the login request body to match FastAPI's OAuth2 expectation. 3. Cleanup: Delete the frontend/.next folder. Run both servers and verify that a user can Register, Login, and see ONLY their own tasks."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Register and Login Successfully (Priority: P1)

As a user, I want to register for an account and log in successfully so that I can access my personal todo list.

**Why this priority**: This is the foundational functionality that allows users to access the application. Without this working, no other features are usable.

**Independent Test**: Can be fully tested by registering a new user, logging in, and verifying access to the application dashboard. Delivers the core value of user authentication.

**Acceptance Scenarios**:

1. **Given** a user is on the registration page, **When** they enter valid credentials and submit, **Then** a new account is created and they can log in.
2. **Given** a user has an account, **When** they enter correct login credentials, **Then** they are authenticated and redirected to their dashboard.

---

### User Story 2 - View Only Personal Tasks (Priority: P1)

As a logged-in user, I want to see only my own tasks so that my data remains private and secure.

**Why this priority**: This is a critical security requirement that ensures data isolation between users.

**Independent Test**: After logging in, a user can only view tasks associated with their account, not tasks from other users.

**Acceptance Scenarios**:

1. **Given** a user is logged in, **When** they view their task list, **Then** only tasks created by that user are displayed.
2. **Given** multiple users exist in the system, **When** each logs in, **Then** they only see their own tasks.

---

### User Story 3 - Secure Session Management (Priority: P2)

As a user, I want my session to be properly managed so that I remain logged in during my usage and am securely logged out when needed.

**Why this priority**: Ensures a good user experience while maintaining security.

**Independent Test**: User can navigate between application pages without losing authentication, and JWT tokens are properly validated.

**Acceptance Scenarios**:

1. **Given** a user is logged in, **When** they navigate between pages, **Then** their authentication status is maintained.
2. **Given** a user's JWT token expires, **When** they make a request, **Then** they are prompted to log in again.

---

### Edge Cases

- What happens when JWT token is malformed or invalid?
- How does the system handle concurrent sessions from different devices?
- What occurs when localStorage is disabled or unavailable in the browser?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST properly configure CORSMiddleware to allow requests from http://localhost:3000
- **FR-002**: System MUST correctly decode JWT tokens in the get_current_user dependency function
- **FR-003**: System MUST save the user_id from the JWT token when creating new tasks
- **FR-004**: Frontend MUST use a clean useEffect hook to handle localStorage operations without causing ReferenceError
- **FR-005**: Frontend MUST direct all API calls to http://127.0.0.1:8000
- **FR-006**: Login functionality MUST use URLSearchParams for the request body to match FastAPI's OAuth2 expectations
- **FR-007**: System MUST ensure users only see tasks associated with their account ID
- **FR-008**: Frontend MUST properly handle localStorage to persist user session data

### Key Entities

- **User**: Represents an authenticated user with unique ID, credentials, and personal tasks
- **Task**: Represents a todo item associated with a specific user ID
- **JWT Token**: Authentication token containing user identity information with expiration

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can register and log in successfully without encountering refresh loops or authentication errors
- **SC-002**: Users can create tasks that are only visible to themselves and not to other users
- **SC-003**: Application handles JWT token validation correctly, maintaining user sessions appropriately
- **SC-004**: Frontend operates without ReferenceError related to localStorage handling
- **SC-005**: All API calls successfully connect to the backend at http://127.0.0.1:8000
- **SC-006**: Login process completes successfully using the OAuth2 flow with URLSearchParams