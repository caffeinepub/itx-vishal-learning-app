# ITX Vishal Learning App

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- A branded learning platform called "ITX Vishal Learning App"
- Home/dashboard page with featured courses
- Course listing page with categories (e.g., Networking, Security, Cloud, Programming)
- Individual course detail page with modules/lessons list
- Lesson viewer with text content and progress tracking
- User enrollment and progress tracking per course
- Admin area to create/manage courses, modules, and lessons
- User authentication (login/signup)

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Select authorization component for user auth and role-based access (admin vs student)
2. Generate Motoko backend with:
   - Course, Module, Lesson data models
   - CRUD for courses/modules/lessons (admin)
   - Enrollment and progress tracking per user
   - Role management (admin/student)
3. Build React frontend with:
   - Landing/home page with hero and featured courses
   - Courses browse page with category filters
   - Course detail page with module/lesson list
   - Lesson viewer page
   - Admin dashboard to manage courses/modules/lessons
   - Auth flows (login/signup)
