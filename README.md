# TrustDesk AI

**Evidence-backed AI recommendations for customer support teams.**

TrustDesk AI is a prototype AI workflow copilot designed for Customer Support Team Leads handling refund requests and escalations at mid-sized businesses.

Its goal is to make AI-assisted support decisions more trustworthy by showing supporting evidence, identifying missing or conflicting information, and keeping humans in control of final decisions.

## Project Links

- **Live Prototype:** [TrustDesk AI](https://screenshot-story-mimic-52.lovable.app/)
- **GitHub Repository:** [pixel-perfect-replica](https://github.com/DebarghyaSarkar-alt/pixel-perfect-replica)
- **Built With:** [Lovable](https://lovable.dev/)

## Problem Statement

AI workflow tools often lose users' trust because they:

- Make confident but inaccurate recommendations.
- Provide answers without sufficient supporting evidence.
- Fail to identify conflicting internal policy documents.
- Require users to manually verify every recommendation.
- Do not provide a transparent correction and review process.

These problems can reduce the time-saving value of AI and discourage teams from using it consistently.

## Proposed Solution

TrustDesk AI focuses on three core capabilities:

### 1. Evidence-Backed Recommendations
Displays supporting evidence, relevant ticket information, policy excerpts, and document versions alongside AI recommendations.

### 2. Confidence-Based Human Review
Identifies uncertain cases, missing information, and conflicting policy sources. Cases requiring verification are routed for human review instead of receiving unsupported automatic decisions.

### 3. Human Corrections and Audit Trail
Allows team leads to approve, reject, or override AI recommendations. Records decisions and reasons in an audit log for transparency.

## Key Features

- Refund ticket dashboard
- AI recommendation and confidence indicators
- Inline evidence and source references
- Conflicting policy detection
- Missing-document verification workflow
- Human review and override
- Decision audit log
- Demo data persistence using localStorage

## Demo Scenarios

| Scenario | Expected AI Behaviour |
|---|---|
| Eligible refund | Provide an evidence-backed recommendation |
| Conflicting policies | Flag the conflict and require human review |
| Missing invoice | Identify missing information and request verification |

## Technology Stack

- React
- TypeScript
- Tailwind CSS
- Lucide Icons
- localStorage
- Lovable

## Prototype Workflow

The intended reviewer journey:

1. Open the application.
2. Explore the refund dashboard.
3. Select a refund ticket.
4. Review the AI recommendation and supporting evidence.
5. Inspect uncertainty or conflicting information.
6. Approve, reject, or override the recommendation.
7. View the recorded decision in the audit log.

## Important Note

This is an internship assignment prototype. AI responses, policy documents, customer records, and ticket information are simulated demo data.

The application does not connect to real company systems, process actual payments, or issue refunds.

## Running Locally

Make sure Node.js and npm are installed.

```bash
git clone https://github.com/DebarghyaSarkar-alt/pixel-perfect-replica.git

cd pixel-perfect-replica

npm install

npm run dev
```

## Project Documentation

The following documentation will be maintained in this repository:

- `01_user_research.md` — User interviews, findings, and assumptions invalidated.
- `02_competitive_teardown.md` — Competitive testing and observations.
- `03_prd_and_strategy.md` — Product requirements, prioritisation, and failure matrix.
- `05_metrics_and_experiment.md` — Success metrics, AI guardrails, and experiment criteria.

## Screenshots

Prototype and competitive testing screenshots will be maintained in the `screenshots/` directory.

## Assignment

**KIIT 2028 Batch — Product Intern Take-Home Assignment**

Project: TrustDesk AI
