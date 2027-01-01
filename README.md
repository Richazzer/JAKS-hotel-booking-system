# JAKS Hall Mbezi — Event Venue Website

A premium website for **JAKS Hall**, an event venue in Mbezi, Dar es Salaam. Visitors can explore the venue spaces, take a 3D virtual tour, browse packages and the gallery, and send booking requests and enquiries. A simple admin dashboard lets staff review them.

**Live site:** [jakshalls.vercel.app](https://jakshalls.vercel.app)

## Features

- **Venue showcase:** the hall's spaces with capacities, amenities and seating layouts.
- **3D virtual tour:** an interactive Three.js scene of the hall with orbit controls and points of interest; picking one flies the camera there with GSAP.
- **Packages & experiences:** tiered event packages (Essential, Signature, Prestige) and the hall, reception and conference experiences.
- **Gallery:** an image gallery of the venue.
- **Booking requests & enquiries:** forms that save each request with a status the admin can update.
- **Admin dashboard:** review bookings and enquiries and change a booking's status. Demo only: the dashboard is protected by a browser-side passcode, not real authentication.

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, TypeScript, Vite |
| 3D & animation | Three.js, GSAP |
| State & routing | Zustand, React Router |
| Linting | Oxlint |
| Hosting | Vercel |

## How data works

The site runs in **mock data mode** by default: venue content comes from built-in data, and bookings and enquiries are stored in the browser's `localStorage`, so the whole site works with no backend.

The service layer in [`src/services/jaksApi.ts`](src/services/jaksApi.ts) is already written for a REST API (`/venues/`, `/packages/`, `/gallery/`, `/settings/`, `/bookings/`). To use one, set:

| Variable | What it is for |
| --- | --- |
| `VITE_USE_MOCK_DATA` | Set to `false` to call the API instead of mock data |
| `VITE_API_BASE_URL` | API base URL, defaults to `http://127.0.0.1:8000/api` |

## Run locally

Needs Node.js 20.19 or newer.

```bash
git clone https://github.com/Richazzer/JAKS-hotel-booking-system.git
cd JAKS-hotel-booking-system
npm install
npm run dev
```

Other scripts:

```bash
npm run build     # type-check and production build
npm run preview   # serve the production build
npm run lint      # Oxlint
```

## Project structure

```
src/
  pages/      Home, Venue, Virtual Tour, Experiences, Gallery, Packages, Booking, Contact, Admin
  engine3d/   Three.js scene for the virtual tour
  services/   data layer (mock data or REST API)
  types/      shared TypeScript types
```

## Status

Frontend complete and live. Next step: connect it to a backend API with real admin sign-in.

## Author

**Raphael Joseph (Rizz)** — AI engineer and Business Information Technology student, University of Dar es Salaam. GitHub: [@Richazzer](https://github.com/Richazzer)
