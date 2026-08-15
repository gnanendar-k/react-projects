# Expense Tracker

A single-page React app for tracking expenses: add, edit, and delete entries, then filter by month and category, sort them, and see per-month and per-category totals.

## Features

- Add, edit, and delete expenses via a controlled form (`src/components/ExpenseForm/ExpenseForm.tsx`).
- Money stored and summed in integer cents to avoid floating-point bugs (`src/types.ts`, `src/utils/format.ts`).
- Filter by month and category, and sort by date, amount, or category, ascending or descending (`src/components/ExpenseFilters/ExpenseFilters.tsx`).
- Monthly total plus per-category breakdown (`src/components/ExpenseSummary/ExpenseSummary.tsx`).
- "By month" navigation to jump between months (`src/components/MonthOverview/MonthOverview.tsx`).
- Persistence to `localStorage` through a custom generic hook (`src/hooks/useLocalStorageState.ts`).
- Seeded with sample expenses on first run so the UI is not empty (`seedExpenses` in `src/components/ExpenseApp/ExpenseApp.tsx`).
- Typed throughout with TypeScript, including a shared domain model (`src/types.ts`).

## Run it

```bash
npm install
npm run dev
```

Other scripts from `package.json`:

- `npm run build` -- type-check (`tsc -b`) then production build (`vite build`)
- `npm run lint` -- oxlint
- `npm run preview` -- serve the production build locally

## Key files

| Path | What it does |
| --- | --- |
| `src/main.tsx` | Entry point: mounts `<App />` inside `<StrictMode>`. |
| `src/App.tsx` | Top-level layout; renders `<ExpenseApp />`. |
| `src/types.ts` | Domain types: `Expense`, `ExpenseCategory`, `SortBy`, `SortDir`, `ExpenseInput`. |
| `src/components/ExpenseApp/ExpenseApp.tsx` | State owner; wires filters, summary, list, and month overview together. |
| `src/components/ExpenseForm/ExpenseForm.tsx` | Add/edit form with validation and dollar-to-cents conversion. |
| `src/components/ExpenseList/ExpenseList.tsx` | Renders the filtered list or an empty-state message. |
| `src/components/ExpenseRow/ExpenseRow.tsx` | One expense row with Edit/Delete actions. |
| `src/components/ExpenseFilters/ExpenseFilters.tsx` | Month, category, sort-by, and sort-direction controls. |
| `src/components/ExpenseSummary/ExpenseSummary.tsx` | Month total and per-category totals. |
| `src/components/MonthOverview/MonthOverview.tsx` | Month buttons that select which month is shown. |
| `src/components/ExpenseHeader/ExpenseHeader.tsx` | Page title and expense count. |
| `src/hooks/useLocalStorageState.ts` | Generic `useState` + `localStorage` sync hook. |
| `src/utils/format.ts` | Currency, date, and month formatting helpers. |
| `src/data/categories.ts` | Static category list and label lookup. |

## Architecture

State lives in one place: `ExpenseApp` owns every slice of state (expenses, selected month, category filter, sort options, and which expense is being edited) and passes values plus callbacks down to presentational components. Derived values such as the monthly list, totals, and sorted view are computed with `useMemo`, so the derived work only reruns when its inputs change. `useLocalStorageState` wraps `useState` to persist the expenses array across reloads.

```
src/
  main.tsx
  App.tsx
  types.ts
  data/categories.ts
  hooks/useLocalStorageState.ts
  utils/format.ts
  components/
    ExpenseApp/ExpenseApp.tsx
    ExpenseForm/ExpenseForm.tsx
    ExpenseList/ExpenseList.tsx
    ExpenseRow/ExpenseRow.tsx
    ExpenseFilters/ExpenseFilters.tsx
    ExpenseSummary/ExpenseSummary.tsx
    MonthOverview/MonthOverview.tsx
    ExpenseHeader/ExpenseHeader.tsx
```

## Docs

See `docs/BUILDING.md` for a basics-to-advanced walkthrough of how the app is built.
