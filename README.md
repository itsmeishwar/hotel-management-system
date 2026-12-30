# Grandview Hotel Operations

A staff-only hotel operations demo built with React and Vite. It runs without a backend, API, database setup, account credentials, or environment variables. Sample records are stored in the browser's local storage.

## Run it

Requirements: Node.js 18 or newer.

```bash
npm install --prefix client
npm start
```

Open [http://localhost:5173](http://localhost:5173). To create a production build or run the focused data tests:

```bash
npm run build
npm test
```

## Staff roles

Choose a demo role on the sign-in screen; no password is required. The role selector previews the access available to each team member. It is not real authentication or a security boundary.

- **Administrator / General manager:** all operations, reports, team, and property settings
- **Front desk:** arrivals, reservations, guest profiles, rooms, and folios
- **Reservations:** reservations, guests, and room availability
- **Housekeeping:** room status and cleaning tasks
- **Maintenance:** room status and maintenance requests
- **Finance:** invoices, simulated payments/refunds, and reports
- **Food & beverage manager:** dining operations, reports, and team view
- **Restaurant staff:** dining tables, menu, and order tickets

## Modules

- **Overview:** occupancy, arrivals, open tasks, folios, and current guest movement
- **Front desk & reservations:** create/search stays, record check-in/out, and cancel eligible stays
- **Guests & rooms:** maintain guest profiles, view inventory, and update room status
- **Housekeeping & maintenance:** assign/update service work and report room repairs
- **Dining:** manage tables, menu items, and order tickets; settlement is simulated
- **Finance:** review folios and record demo payments/refunds without collecting card data
- **Reports:** local occupancy, revenue, and service summaries
- **Team & property:** preview staff roles and edit property details

## Local demo data

The app seeds sample guests, stays, rooms, staff, housekeeping jobs, dining orders, and invoices on first use. Edits persist in this browser using `localStorage`; they are not shared across browsers or devices. Use **Reset demo data** in the app navigation to restore the sample set.

All records are illustrative. This demo does not connect to a real property system, process payments, send messages, synchronize bookings, or provide production-grade authentication. The existing `database.sqlite` file is retained but is not read or modified by the app.

## Design resources

The interface uses the Lucide icon set and hotel/food photography loaded from Unsplash image URLs. Photo credits link to Unsplash; if an external image cannot load, the app displays a local visual fallback.
