# GPS Report Form + Interactive Map Implementation Plan

## Overview
Create dedicated Report Form page with live GPS + text fields → submit stores to localStorage → Map page shows Leaflet with markers/pins + popups.

## Steps (Approved Plan)
- [x] 1. Install deps: `pnpm add leaflet react-leaflet @types/leaflet` + dev types. (Done)
- [x] 2. Add Leaflet CSS to `app/globals.css`. (Done)
- [x] 3. Update `components/ui/report-issue-form.tsx`: Add GPS button, lat/lng fields, store coords. (Done, fixed TS errors)
- [ ] 4. Create `components/pages/report-form.tsx`: New dedicated page (standalone form).
- [ ] 5. Update `components/pages/map.tsx`: Leaflet MapContainer, Markers with GPS coords, popups (title/desc/image).
- [ ] 6. Update routing/nav in `app/page.tsx` + sidebar (`components/sidebar.tsx`): Add 'report-form'.
- [ ] 7. Add sample data script/test.
- [ ] 8. Test: GPS → submit → map pin popup.
- [ ] 9. Handle errors (permission denied → manual location).

Current: Step 1 pending user run or exec.

## Tech
- Frontend: Next.js/React (existing).
- Storage: localStorage (existing, no backend needed yet).
- Map: Leaflet (lightweight, no API key).
- UI: shadcn/Tailwind (existing).

Modular: Separate form/map components.

