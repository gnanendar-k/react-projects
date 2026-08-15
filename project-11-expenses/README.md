# Expense Tracker

A client-side expense tracker built with React 19 and TypeScript that logs, edits, filters, and charts spending, with everything persisted to `localStorage`. The header brand is "Ledger" (`src/App.tsx:91`), while the page title is "Expense Tracker" (`index.html:7`).

## Features

- Add, edit, and delete expenses via `ExpenseForm` and `ExpenseList` (`src/components/ExpenseForm/ExpenseForm.tsx`, `src/components/ExpenseList/ExpenseList.tsx`).
- Money is entered as dollars and stored as integer cents, so arithmetic is exact (`src/utils/money.ts`).
- Search by description, filter by category and month in `Filters` (`src/components/Filters/Filters.tsx`).
- Summary cards show filtered total, count + average, this-month vs last-month delta, top category, and largest expense (`src/components/SummaryCards/SummaryCards.tsx`, `src/utils/stats.ts`).
- Two SVG charts: a category donut and a clickable last-6-months bar chart that filters the list by month (`src/components/Charts/CategoryDonut.tsx`, `src/components/Charts/MonthlyBars.tsx`).
- Expenses persist across reloads through the generic `useLocalStorageState` hook (`src/hooks/useLocalStorageState.ts`).
- First run is seeded with demo expenses via `seedExpenses` (`src/hooks/useExpenses.ts:6`).

## Run it

```
npm install
npm run dev
```

Other scripts from `package.json`: `npm run build` (TypeScript check + Vite build), `npm run lint` (oxlint), `npm run preview`.

## Key files

| Path | What it does |
| --- | --- |
| `src/App.tsx` | Top-level component; owns filter state and all derived data |
| `src/hooks/useExpenses.ts` | Expense CRUD backed by localStorage |
| `src/hooks/useLocalStorageState.ts` | Generic state synced to localStorage |
| `src/components/ExpenseForm/ExpenseForm.tsx` | Add/edit form with inline validation |
| `src/components/ExpenseList/ExpenseList.tsx` | Table of filtered expenses with edit/delete |
| `src/components/Filters/Filters.tsx` | Search box + category and month selects |
| `src/components/SummaryCards/SummaryCards.tsx` | Aggregate stat cards |
| `src/components/Charts/CategoryDonut.tsx` | SVG donut of spending by category |
| `src/components/Charts/MonthlyBars.tsx` | SVG bars for the last 6 months, clickable |
| `src/utils/stats.ts` | `sumExpenses`, `byCategory`, `monthTotals`, `averageExpense` |
| `src/utils/money.ts` | Cents-based currency parse/format |
| `src/utils/date.ts` | Date-key and month-key helpers |
| `src/data/categories.ts` | Category list with colors and `categoryById` lookup |
| `src/types.ts` | `Expense`, `ExpenseDraft`, `CategoryId`, `MonthKey` types |

## Architecture

`App` is the single source of truth: it owns the expense list (from `useExpenses`), the three filter states, and the currently edited id. Everything else is derived from that state with `useMemo` and passed down as props; child components report user actions back through callbacks. Pure data logic (stats, money, dates) lives in `src/utils/` with no React imports, so it is easy to reason about and test.

```
src/
  App.tsx                     state owner + layout
  main.tsx                    React entry point
  types.ts                    shared domain types
  data/categories.ts          category metadata
  hooks/                      useExpenses, useLocalStorageState
  utils/                      stats, money, date (pure functions)
  components/
    ExpenseForm/  ExpenseList/  Filters/  SummaryCards/  Charts/
```

## Docs

See `docs/BUILDING.md` for a walkthrough of how the app is built, from React basics to the state, filtering, chart, and persistence patterns used here.
