# Requirements Document

## Introduction

TradeFlow is an enterprise web application built with React and TypeScript that provides a Trade Matching and Monitoring System. The initial screen is a Dashboard that gives operations teams a real-time snapshot of trade activity — including volume counts, status breakdowns, and a daily trade volume chart. The backend is provided by JSON Server, and all state changes are persisted to a local JSON database. Sample data is scoped to a maximum of 200 trades.

## Glossary

| Term | Definition |
|---|---|
| **TradeFlow** | The enterprise trade matching and monitoring web application. |
| **Trade** | A financial transaction record with a unique identifier, status, timestamp, and volume amount. |
| **Trade Status** | One of five mutually exclusive states a trade can hold: Received, Matched, Unmatched, Pending Settlement, or Failed. |
| **Dashboard** | The primary screen of TradeFlow that displays aggregated trade metrics and a daily volume chart. |
| **KPI Card** | A summary widget on the Dashboard that displays a single numeric metric and its label. |
| **Daily Trade Volume Chart** | A bar or line chart on the Dashboard that plots the total trade volume per day for the current date range. |
| **JSON Server** | A lightweight REST API server that serves and persists trade data from a local JSON file (`db.json`). |
| **db.json** | The local JSON database file used by JSON Server for data persistence. |
| **Sample Data** | A seed dataset of up to 200 trades pre-loaded into `db.json` for demonstration purposes. |

## Requirements

### Requirement 1: Dashboard KPI Cards

**User Story:** As an operations team member, I want to see five summary trade counts on the Dashboard so that I can assess the current state of all trades at a glance.

#### Acceptance Criteria

1.1 THE TradeFlow Dashboard SHALL display a KPI Card showing the total number of trades in the dataset.

1.2 THE TradeFlow Dashboard SHALL display a KPI Card showing the count of trades whose status is Matched.

1.3 THE TradeFlow Dashboard SHALL display a KPI Card showing the count of trades whose status is Unmatched.

1.4 THE TradeFlow Dashboard SHALL display a KPI Card showing the count of trades whose status is Pending Settlement.

1.5 THE TradeFlow Dashboard SHALL display a KPI Card showing the count of trades whose status is Failed.

1.6 THE TradeFlow Dashboard SHALL display all five KPI Cards simultaneously in a single visual row or grid on the Dashboard.

---

### Requirement 2: Dashboard Data Accuracy

**User Story:** As an operations team member, I want the Dashboard KPI counts to always reflect live data from the backend so that I am never misled by stale or incorrect numbers.

#### Acceptance Criteria

2.1 WHEN the Dashboard loads, THE TradeFlow system SHALL fetch trade data from the JSON Server REST API and derive all KPI counts from that response.

2.2 WHEN the JSON Server returns a successful response, THE TradeFlow Dashboard SHALL compute each KPI count by filtering the returned trades by their status field.

2.3 IF the JSON Server is unreachable or returns an error, THEN THE TradeFlow Dashboard SHALL display an error message and SHALL NOT show stale or zero counts as valid data.

---

### Requirement 3: Daily Trade Volume Chart

**User Story:** As an operations team member, I want a daily trade volume chart on the Dashboard so that I can identify volume trends and anomalies over time.

#### Acceptance Criteria

3.1 THE TradeFlow Dashboard SHALL display a Daily Trade Volume Chart that plots total trade volume aggregated by calendar day.

3.2 WHEN the Dashboard loads, THE TradeFlow system SHALL aggregate trade volume by the trade date field and render the result as the chart dataset.

3.3 THE TradeFlow Dashboard SHALL label the chart's horizontal axis with calendar dates and the vertical axis with trade volume values.

3.4 THE TradeFlow Dashboard SHALL display the Daily Trade Volume Chart and all five KPI Cards on the same screen without requiring the user to navigate away.

---

### Requirement 4: Backend and Data Persistence

**User Story:** As a demo stakeholder, I want all trade data served from JSON Server with persistence to a local JSON file so that the application behaves like a real backend without requiring a full server deployment.

#### Acceptance Criteria

4.1 THE TradeFlow system SHALL use JSON Server as the sole backend, exposing a REST API over `db.json`.

4.2 THE TradeFlow system SHALL seed `db.json` with up to 200 sample trades on first initialization, covering all five trade statuses and multiple calendar days.

4.3 WHEN a trade record is created or updated via the REST API, THE JSON Server SHALL persist the change to `db.json` immediately so that subsequent reads reflect the update.

4.4 WHERE the sample dataset is initialized, THE TradeFlow system SHALL distribute trades across all five statuses and across at least seven distinct calendar days to ensure meaningful chart and KPI data.

---

### Requirement 5: Technology Stack and Project Structure

**User Story:** As a developer, I want the application built with React, TypeScript, and a component-based architecture so that it is maintainable, type-safe, and extensible as an enterprise demo.

#### Acceptance Criteria

5.1 THE TradeFlow application SHALL be implemented using React and TypeScript as the primary UI framework and language.

5.2 THE TradeFlow application SHALL use a component-based architecture where each KPI Card and the chart are independent, reusable components.

5.3 THE TradeFlow application SHALL apply a consistent enterprise-grade visual theme, including a header identifying the application name and a responsive layout that accommodates standard desktop screen widths.

5.4 WHERE a charting capability is required, THE TradeFlow application SHALL use an established React-compatible charting library (such as Recharts or Chart.js via react-chartjs-2) rather than custom SVG rendering.
