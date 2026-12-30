# Machhapuchhre House · Hotel Operations

A staff-only hotel operations demo for a fictional luxury retreat in Pokhara, Nepal. It runs in the browser with sample data stored locally; no backend, API, database setup, account credentials, or environment variables are required.

## Run it

Requirements: Node.js 18 or newer.

```bash
npm install --prefix client
npm start
```

Open [http://localhost:5173](http://localhost:5173). To build the production bundle or run the local data tests:

```bash
npm run build
npm test
```

## Workspaces

Choose a demo department on the welcome screen. Selection is immediate and does not require a password. These preview roles are not real authentication or a security boundary.

- **General manager:** all hotel operations, reports, team, and property settings
- **Front desk & reservations:** arrivals, bookings, guest profiles, rooms, and guest folios
- **Housekeeping:** room readiness and cleaning tasks
- **Maintenance:** room status and repair requests
- **Finance:** folios, simulated payments/refunds, and reports
- **Restaurant service:** tables, menu, and order tickets

## Hotel workflows

- Overview with occupancy, arrivals, open tasks, folios, and guest movement
- Front desk and reservations: search/create stays, check in/out, and cancel eligible stays
- Guest profiles and room inventory/status
- Housekeeping and maintenance work queues
- Dining tables, menu items, and kitchen tickets
- Local finance records and operational reports
- Staff role previews and property details

## Local sample data

First use creates sample guests, stays, rooms, team members, service tasks, dining tickets, and folios. Edits persist in this browser using `localStorage`; they are not shared across browsers or devices. **Reset demo data** restores the sample property. This rebrand uses a new local storage key, leaving older demo records untouched in the browser.

The sample is illustrative. It does not connect to a real property system, process payments, send messages, synchronize bookings, or provide production-grade authentication. The retained `database.sqlite` file is inactive and is not read or modified.

## Design references

The visual direction combines restrained heritage and landscape-led presentation with practical hotel-operations conventions. References reviewed:

- [The Dwarika’s Collection](https://dwarikas.com/) — Nepali heritage, craft, and Himalayan retreat storytelling
- [Hotel Barahi](https://barahi.com/) — homegrown Nepali hospitality and property experiences
- [The Pavilions Hotels & Resorts](https://www.pavilionshotels.com/) — editorial destination imagery
- [Mews hotel PMS](https://www.mews.com/en/property-management-system) — connected operations and guest experience
- [Oracle Hospitality](https://www.oracle.com/hospitality/) — rooms, management, and point-of-sale operations

“Seven-star” is treated as an aspirational visual direction, not a formal hotel rating or certification claim. The sample property and workflows are fictional.

The interface uses Lucide icons and Unsplash-hosted hotel, dining, and mountain photography. Images have a local visual fallback if a remote image is unavailable.
