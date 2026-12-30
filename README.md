# TrustDesk AI

**Evidence-backed AI recommendations for customer support teams.**

TrustDesk AI is a prototype AI workflow copilot designed for customer support team leads handling refund requests and escalations.

It helps support teams make better decisions by showing the evidence behind AI recommendations, identifying missing or conflicting information, and keeping humans in control of final decisions.

## Problem

AI tools can lose users' trust when they:
- Make confident but inaccurate recommendations.
- Provide answers without showing supporting evidence.
- Fail to identify conflicting policy documents.
- Require users to manually verify every recommendation.

## Solution

TrustDesk AI focuses on three core capabilities:

1. **Evidence-backed recommendations:** Shows supporting evidence, policy versions and relevant ticket information.
2. **Confidence-based human review:** Flags uncertain cases and conflicting sources instead of making unsupported decisions.
3. **Correction and audit trail:** Records human approvals, rejections and overrides with reasons.

## Key Features

- Refund ticket dashboard
- AI recommendation and confidence indicators
- Inline evidence and source references
- Conflicting policy detection
- Missing-document verification workflow
- Human review and override
- Audit log
- Persistent demo data using localStorage

## Demo Scenarios

| Scenario | Expected behaviour |
|---|---|
| Eligible refund | Evidence-backed recommendation |
| Conflicting policies | Human review required |
| Missing invoice | Request verification |

## Technology Stack

- React
- TypeScript
- Tailwind CSS
- Lucide Icons
- localStorage

## Important Note

This is an internship assignment prototype. AI responses and company policy documents are simulated demo data. The application does not connect to real company systems or issue actual refunds.

## Running Locally

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <REPOSITORY_NAME>
npm install
npm run dev
```

## Project Links

- **Live Demo:** [Add your deployed URL]
- **GitHub Repository:** [Add your repository URL]

## Built For

KIIT 2028 Batch — Product Intern Take-Home Assignment.
