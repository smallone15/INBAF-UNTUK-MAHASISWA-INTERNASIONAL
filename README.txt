
INBAF v2.1
Indonesian Language Assessment Framework

==================================================
1. PROJECT OVERVIEW
==================================================

INBAF is a web-based Indonesian language placement
assessment application designed to assess learners'
Indonesian language proficiency.

The application provides student access, assessment
management, placement tests, assessment results,
and skill performance information.

This repository contains the React frontend
application and its Supabase integration.

==================================================
2. TECHNOLOGY STACK
==================================================

- React 19
- Vite 7
- JavaScript (ES Modules)
- Supabase JavaScript Client
- CSS

==================================================
3. PROJECT STRUCTURE
==================================================
src/
  main.jsx
  INBAF-main-listening-tts.jsx
  admin-redesign.css
  result-proportion-fix.css
  styles-edited-temp.css
  lib/
    supabase.js

public/
  edumark/

index.html
package.json
package-lock.json
.gitignore
README.txt

Application entry point:
src/main.jsx

Supabase client configuration:
src/lib/supabase.js

==================================================
4. REQUIREMENTS
==================================================

- Node.js
- npm
- Access to the configured Supabase project

==================================================
5. INSTALLATION
==================================================

1. Clone or download this repository.
2. Open the project directory in CMD or PowerShell.
3. Install dependencies:

   npm ci

4. Create a local environment file named:

   .env.local

5. Add the following configuration:

   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key

6. Start the development server:

   npm run dev

7. Open the local URL provided by Vite.

==================================================
6. ENVIRONMENT VARIABLES AND SECURITY
==================================================

The application reads Supabase configuration from
environment variables.

Required variables:

- VITE_SUPABASE_URL
- VITE_SUPABASE_PUBLISHABLE_KEY

IMPORTANT:

- Never commit .env.local to Git.
- Never expose Supabase service_role keys.
- Never store database passwords or secret keys
  in frontend source code.
- Supabase publishable keys are intended for
  frontend use and are not user-specific secrets.
- User authentication and data access must be
  protected through Supabase Auth and properly
  configured Row Level Security (RLS) policies.

Each authenticated user should only be allowed
to access data permitted by the database policies.

==================================================
7. BUILD AND PRODUCTION PREVIEW
==================================================

To create a production build:

   npm run build

To preview the production build locally:

   npm run preview

The generated production files are placed in:

   dist/

==================================================
8. DATABASE AND DEPLOYMENT NOTES
==================================================

This repository does not include database dumps,
database passwords, or private credentials.

The application currently depends on its configured
Supabase backend.

The final campus deployment architecture,
database hosting, and server integration must be
confirmed with the university IT team.

Do not assume that the current development
configuration is already approved for production.

==================================================
9. VERSION CONTROL
==================================================

Git is used to track source code changes and
development history.

Backup and temporary development files are excluded
from the repository through .gitignore.

The active application entry point is src/main.jsx.

==================================================
END OF README
==================================================
