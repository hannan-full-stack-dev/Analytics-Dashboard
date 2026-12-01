# Analytics Dashboard

A responsive sales analytics dashboard for a Bangladeshi e-commerce business, built with React, TypeScript and Tailwind CSS. It shows revenue, orders and customer data through KPI cards, interactive charts and searchable tables, with light and dark themes.

All data comes from a typed mock API layer (1,000 orders and 200 customers), so the app runs entirely in the browser with no backend. The API layer is isolated in `src/api/`, so it can be replaced with a real REST API later without touching the UI components.

## Features

**Overview**
- KPI cards for revenue, orders, active customers and conversion rate, each compared with the previous period
- Revenue area chart with a daily / weekly toggle
- Sales by category (bar chart), order status distribution (donut chart) and orders by division (Bangladesh)
- Date range filter that refetches the dashboard data

**Orders**
- Sortable, paginated table built with TanStack Table
- Search, status filter and column show / hide
- Export the current view to CSV
- Loading, empty and error states

**Customers**
- Sortable, paginated customer table with search and customer segments
- Customer growth chart (new vs. returning, last 30 days)

**Interface**
- Light and dark mode (follows the system preference and is saved in `localStorage`)
- Responsive layout: fixed sidebar on desktop, slide-in menu on mobile (closes with the X button, the overlay or the Escape key)
- Design tokens (colors, shadows, chart colors) in one file, `src/styles/tokens.css`
- Keyboard accessible controls, ARIA labels and `prefers-reduced-motion` support
- Amounts shown in Bangladeshi taka (৳)

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 18, TypeScript, Vite 6 |
| Styling | Tailwind CSS 3, CSS variables (design tokens), Fira Sans and Fira Code |
| Data fetching | TanStack Query v5 |
| Tables | TanStack Table v8 |
| Charts | Recharts |
| Routing | React Router v7 |
| Utilities | date-fns, lucide-react |
| Tooling | Vitest, tsx |

## Getting started

You need Node.js 18 or newer.

```bash
git clone https://github.com/hannan-full-stack-dev/Analytics-Dashboard.git
cd Analytics-Dashboard
npm install
npm run dev
```

The app opens at `http://localhost:3000`.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm run test` | Run tests with Vitest |
| `npm run generate:data` | Regenerate the mock orders and customers JSON |

## Project structure

```
src/
├─ api/              # Data layer (mock API with simulated network delay)
│  └─ mock/          # Generated orders.json, customers.json and the generator
├─ components/
│  ├─ layout/        # Layout, Sidebar, Topbar
│  └─ overview/      # KPICard, charts, DateRangePicker
├─ hooks/            # useTheme, useDocumentTitle
├─ pages/            # Overview, Orders, Customers
├─ styles/           # tokens.css (design tokens for light and dark themes)
├─ types/            # Order, Customer and dashboard types
└─ utils/            # formatCurrency
scripts/             # Mock data generation scripts
design-system/       # Design system notes and tokens
```

## How the theme works

`useTheme` sets a `data-theme` attribute on `<html>`. The color variables in `src/styles/tokens.css` change under `[data-theme="dark"]`, and Tailwind classes such as `bg-card`, `text-foreground` and `border-border` read those variables. Chart colors use the same tokens, so charts adapt to the theme too.

## Roadmap

- Order details drawer
- Filters synced with the URL, so a view can be shared by link
- Bangla / English language toggle
- Node.js backend with a database, replacing the mock API layer
- Authentication and per-user data

## Author

**Hannan** — [github.com/hannan-full-stack-dev](https://github.com/hannan-full-stack-dev)
