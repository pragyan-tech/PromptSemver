# PromptSemver

### Semantic Version-Aware Prompt Lifecycle Management Platform

PromptSemver is a MERN stack application designed to manage prompts throughout their lifecycle. It allows users to create and organize prompts, maintain different versions using Semantic Versioning, manage golden test cases, and evaluate prompt versions using an LLM.

The platform helps track prompt changes and evaluation results so that developers can understand how modifications affect prompt behaviour.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Application Architecture](#application-architecture)
- [Installation and Setup](#installation-and-setup)
- [API Overview](#api-overview)
- [Testing and Validation](#testing-and-validation)
- [AI-Assisted Development](#ai-assisted-development)
- [Future Improvements](#future-improvements)
- [Repository](#repository)
- [License](#license)

## Features

### 1. Prompt Management
- Create, view, update, and delete prompts.
- Assign each prompt a unique identifier.
- Organize prompts using descriptions and tags.
- Maintain the latest version of each prompt.

### 2. Semantic Versioning
- Create new versions of existing prompts.
- Support PATCH, MINOR, and MAJOR version changes.
- Automatically increment version numbers.
- Maintain version history and changelogs.
- Validate semantic version formats.

### 3. Golden Test Cases
- Create test cases for individual prompts.
- Define input and expected behaviour.
- Activate or deactivate test cases.
- Update and delete test cases.

### 4. Prompt Evaluation
- Execute prompts against active golden test cases.
- Generate responses using an LLM through OpenRouter.
- Compare generated responses against expected behaviour using an LLM evaluator.
- Store individual test results and evaluation explanations.

Evaluation results are classified into three statuses:

- **PASSED:** The evaluator confirms that the generated response meets the expected behaviour.
- **FAILED:** The evaluator determines that the generated response does not meet the expected behaviour.
- **ERROR:** Evaluation could not be completed because of a technical problem.

### 5. Evaluation History
- Store multiple evaluations for the same prompt version.
- View previous evaluation results.
- Track passed, failed, and error test counts.
- Review generated outputs and evaluation explanations.

### 6. Dashboard
- View total prompts, versions, test cases, and evaluations.
- View recently updated prompts.
- View the latest evaluation and its status.
- Access common actions through quick links.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | CSS |
| Routing | React Router |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| LLM Integration | OpenRouter API |
| Version Control | Git and GitHub |

## Project Architecture

```text
PromptSemver/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   └── Topbar.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Prompts.jsx
│   │   │   ├── PromptForm.jsx
│   │   │   ├── PromptDetails.jsx
│   │   │   ├── TestCases.jsx
│   │   │   ├── VersionForm.jsx
│   │   │   ├── VersionHistory.jsx
│   │   │   └── Evaluations.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   │
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── promptController.js
│   │   ├── testCaseController.js
│   │   └── evaluationController.js
│   │
│   ├── middleware/
│   │
│   ├── models/
│   │   ├── Prompt.js
│   │   ├── PromptVersion.js
│   │   ├── PromptTestCase.js
│   │   └── Evaluation.js
│   │
│   ├── routes/
│   │   ├── promptRoutes.js
│   │   ├── testCaseRoutes.js
│   │   └── evaluationRoutes.js
│   │
│   ├── services/
│   │   ├── semanticVersionService.js
│   │   ├── compatibilityService.js
│   │   ├── llmService.js
│   │   └── evaluationService.js
│   │
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Application Architecture

The application follows a client-server architecture.

1. The React frontend provides the user interface.
2. The frontend communicates with the Express backend through REST APIs.
3. Express controllers handle incoming requests and application logic.
4. Mongoose models interact with MongoDB Atlas.
5. Service modules handle semantic versioning, compatibility checks, and LLM-based evaluation.

The evaluation process works as follows:

1. The user selects a prompt and its version.
2. The backend retrieves its active golden test cases.
3. Each test input is sent to the prompt through the LLM service.
4. The generated response is sent for evaluation against the expected behaviour.
5. The result is recorded as PASSED, FAILED, or ERROR.
6. The evaluation and individual test results are stored in MongoDB.

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or MongoDB connection
- OpenRouter API key

### 1. Clone the repository

```bash
git clone https://github.com/pragyan-tech/PromptSemver.git
cd PromptSemver
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
OPENROUTER_API_KEY=your_openrouter_api_key
```

Replace the placeholder values with your own credentials.

### 4. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

## API Overview

The backend exposes the following REST API routes:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/prompts` | Retrieve all prompts |
| POST | `/api/prompts` | Create a prompt |
| GET | `/api/prompts/:id` | Retrieve a prompt |
| PUT | `/api/prompts/:id` | Update prompt details |
| DELETE | `/api/prompts/:id` | Delete a prompt |
| GET | `/api/prompts/:id/versions` | Retrieve prompt versions |
| POST | `/api/prompts/:id/versions` | Create a new version |
| GET | `/api/test-cases/:promptId` | Retrieve test cases |
| POST | `/api/test-cases/:promptId` | Create a test case |
| PUT | `/api/test-cases/:promptId/:testCaseId` | Update a test case |
| DELETE | `/api/test-cases/:promptId/:testCaseId` | Delete a test case |
| POST | `/api/evaluations/:promptId` | Run prompt evaluation |
| GET | `/api/evaluations/:promptId` | Retrieve evaluation history |

## Testing and Validation

The backend functionality was manually tested using API requests.

The following areas were verified:

- Prompt creation, retrieval, updating, and deletion.
- Duplicate prompt identifier handling.
- Semantic version increments and validation.
- Prompt version history.
- Golden test case CRUD operations.
- Test case cleanup when deleting a prompt.
- Evaluation execution and result persistence.
- Invalid prompt IDs and missing versions.
- Evaluation history retrieval.
- Input validation and error handling.

The frontend was also tested by running the application locally and verifying prompt management, version creation, test case management, evaluation history, and dashboard updates.

## AI-Assisted Development

AI tools were used during development to assist with understanding implementation choices, reviewing code, identifying potential bugs, and improving error handling.

### Code0 Activities

Code0 was used at different development milestones for focused code reviews.

| Area | Review focus | Outcome |
|---|---|---|
| Prompt management | Validation, duplicate identifiers, and error handling | Improved input validation and duplicate handling |
| CRUD operations | Schema defaults and transaction handling | Improved consistency between controllers and database models |
| Version management | Semantic version validation and version increments | Strengthened version validation and conflict handling |
| Golden test cases | Cascade deletion and database indexing | Added cleanup and indexing improvements |
| Evaluation service | JSON parsing, timeouts, partial results, and error handling | Improved evaluation reliability and result tracking |

Suggestions were reviewed against the existing implementation and tested before being accepted. Some suggestions, such as automatic retries and concurrent evaluation requests, were not adopted because of free-model request limits and the need to preserve evaluation history.

## Future Improvements

- Automated frontend and backend test suites.
- More detailed evaluation analytics.
- Improved evaluator reliability and retry handling.
- Prompt compatibility reports across versions.
- User authentication and role-based access.
- Exporting evaluation reports.

## Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Prompt Management
![My Prompts](screenshots/prompts.png)

### Version History
![Version History](screenshots/version-history.png)

### Prompt Evaluation
![Evaluations](screenshots/evaluations.png)

## Repository

GitHub: https://github.com/pragyan-tech/PromptSemver

