# Feature Specification: Fix Frontend-Backend Connection (CORS & URLs)

**Feature Branch**: `024-fix-cors-urls`
**Created**: Tue 01/06/2026
**Status**: Draft
**Input**: User description: "SYSTEM ACTION: Fix Frontend-Backend Connection (CORS & URLs) My Login and Register are not responding. Please perform these 3 steps: Update backend/main.py: Add CORSMiddleware to allow all origins, methods, and headers. This is crucial for the browser to allow requests. Python from fastapi.middleware.cors import CORSMiddleware app.add_middleware( CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"], ) Update frontend/pages/index.js: Ensure all fetch/axios URLs are using http://127.0.0.1:8000 instead of localhost:8000. Login Logic: Make sure the Login request sends data as FormData (URL encoded) because FastAPI's OAuth2 expects that format, not JSON. Save all files and tell me when I can refresh the browser."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Successful API Communication (Priority: P1)

As a user, I want the frontend to communicate with the backend without CORS errors so that I can register and log in successfully.

**Why this priority**: Without proper CORS configuration, the frontend cannot communicate with the backend, making the entire application unusable.

**Independent Test**: API requests from the frontend to the backend complete successfully without CORS-related errors in the browser console.

**Acceptance Scenarios**:

1. **Given** the frontend makes requests to the backend, **When** the request is processed, **Then** there should be no CORS errors in the browser console
2. **Given** a user attempts to register or log in, **When** they submit the form, **Then** the request should reach the backend without being blocked by CORS policy

---

### User Story 2 - Correct API Endpoint Usage (Priority: P1)

As a user, I want the frontend to connect to the correct backend URL so that all API requests are properly routed.

**Why this priority**: Using incorrect URLs will result in failed API requests, making registration and login impossible.

**Independent Test**: All API requests from the frontend are sent to the correct backend endpoint (http://127.0.0.1:8000).

**Acceptance Scenarios**:

1. **Given** a user is on the registration/login page, **When** they submit the form, **Then** the request should be sent to http://127.0.0.1:8000
2. **Given** the frontend makes any API request, **When** the request is initiated, **Then** it should use the correct backend URL

---

### User Story 3 - Proper Request Format for Authentication (Priority: P2)

As a user, I want the login request to use the correct data format so that the backend can properly authenticate me.

**Why this priority**: Using incorrect data format will cause authentication to fail even if other components are working correctly.

**Independent Test**: Login requests send data in the format expected by the backend (FormData/URL encoded for OAuth2).

**Acceptance Scenarios**:

1. **Given** a user submits login credentials, **When** the login request is sent, **Then** the data should be formatted as FormData (URL encoded)
2. **Given** a user submits registration credentials, **When** the register request is sent, **Then** the data should be formatted as JSON

---

### Edge Cases

- What happens when the backend server is down or unreachable?
- How does the system handle malformed request data?
- What occurs when the user's session expires during an operation?
- How does the system handle network timeouts?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST configure CORS to allow requests from frontend origin
- **FR-002**: System MUST accept API requests at http://127.0.0.1:8000
- **FR-003**: Login endpoint MUST accept URL-encoded form data (FormData)
- **FR-004**: Register endpoint MUST accept JSON data
- **FR-005**: System MUST return appropriate responses for successful and failed authentication attempts
- **FR-006**: Frontend MUST send all API requests to the correct backend URL (http://127.0.0.1:8000)
- **FR-007**: System MUST handle authentication requests without CORS errors

### Key Entities

- **User**: Represents a registered user with email, password, and authentication status
- **Authentication Request**: Represents a request to authenticate a user with appropriate data format

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of authentication requests complete without CORS-related errors
- **SC-002**: Users can successfully register and log in without network errors in under 30 seconds
- **SC-003**: All API requests are sent to the correct backend endpoint (http://127.0.0.1:8000)
- **SC-004**: Login requests use the correct data format (URL-encoded) and register requests use JSON format