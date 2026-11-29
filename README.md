JANMITRA - CIVIC ISSUE REPORTING PLATFORM

JanMitra is a web application where citizens can report local civic issues (potholes, water supply, garbage, streetlights, etc.) with their live GPS location and see the reports as pins on an interactive map. Admins can manage the reports.

FEATURES
- User registration and login with user and admin roles (passwords are hashed with bcrypt)
- Report an issue form with title, description, image and live GPS location (latitude and longitude)
- Interactive map (Leaflet) showing reported issues as pins with popups
- Responsive UI with a sidebar, built with reusable components
- Form validation with React Hook Form and Zod

TECH STACK
- Framework: Next.js 16 (App Router), React 19, TypeScript
- Styling and UI: Tailwind CSS 4, shadcn/ui (Radix UI), Lucide icons
- Maps: Leaflet, React-Leaflet
- Forms and validation: React Hook Form, Zod
- Security: bcryptjs (password hashing)
- Charts: Recharts
- Storage: Browser localStorage and a JSON file (no database yet)
- Package manager: pnpm

PROJECT STRUCTURE
- app/ : Next.js routes and pages
- components/ : UI and page components (form, map, sidebar)
- hooks/ : custom React hooks
- lib/ : helper functions
- public/ : static files
- styles/ : global styles

GETTING STARTED

Prerequisites
- Node.js 20 or newer
- pnpm (install with: npm install -g pnpm)

Run locally
1. git clone
2. cd JanMitra
3. pnpm install
4. pnpm dev
5. Open http://localhost:3000 in your browser

Data file
The app stores users in a local data.json file. This file is not included in the repository because it can contain personal data. Create your own data.json in the project root with this content:
{ "users": [], "reports": [] }

HOW TO USE
1. Register a new account and log in.
2. Open the report form, fill in the details and tap the GPS button to capture your location.
3. Submit the report.
4. Open the map page to see your report as a pin.



ROADMAP
- Move storage from localStorage and JSON to a real database (MySQL or PostgreSQL)
- Add a REST API backend (for example Spring Boot)
- Report status tracking (Reported, In Progress, Resolved)
- Email or in-app notifications
- Automated tests

AUTHOR
Diksha Patil - LinkedIn: linkedin.com/in/diksha-patil5
