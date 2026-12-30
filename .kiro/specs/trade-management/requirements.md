# Requirements Document

## Introduction

The Trade Management screen is a full-page view in TradeFlow that lets operations teams inspect individual trade records in a structured table. It reuses the existing JSON Server backend and the `Trade` data model already defined in the application. The seed dataset is extended from 180 to 230 trades so the management screen ships with its own 50 dedicated sample rows, keeping the total safely under 200 for the management view alone. Navigation between the Dashboard and Trade Management is handled by a tab or sidebar link in the application shell.

## Glossary

| Term | Definition |
|---|---|
| **Trade Management Screen** | A dedicated full-page view in TradeFlow that displays all trade records in a paginated, sortable table. |
| **Trade Table** | The primary UI element of the Trade Management screen; renders one row per trade with one column per displayed field. |
| **Column** | A single field displayed in the Trade Table (e.g., Trade Ref, Instrument, Quantity). |
| **Status Badge** | A colour-coded chip rendered in the Status column that reflects the trade's current `TradeStatus` value. |
| **Pagination** | Controls at the bottom of the Trade Table that let the user navigate through pages of rows. |
| **Sort** | The ability to reorder Trade Table rows ascending or descending by clicking a column header. |
| **Filter** | A control that restricts the visible rows in the Trade Table to those matching a chosen criterion. |
| **Search** | A free-text input that restricts visible rows to those where the Trade Ref, Instrument, or Counterparty contains the entered string. |
| **Navigation** | The mechanism (tab bar or sidebar) that lets the user switch between the Dashboard and Trade Management screens. |

## Requirements

### Requirement 1: Trade Management Screen Layout

**User Story:** As an operations team member, I want a dedicated full-screen Trade Management page so that I can view all trade records without leaving the application or cluttering the Dashboard.

#### Acceptance Criteria

1.1 THE TradeFlow application SHALL provide a Trade Management screen accessible via navigation from the application shell.

1.2 THE Trade Management screen SHALL occupy the full content area of the application, using the same dark-navy enterprise theme as the Dashboard.

1.3 THE TradeFlow application SHALL display a navigation element (tab bar or sidebar link) that lets the user switch between the Dashboard screen and the Trade Management screen without a full page reload.

---

### Requirement 2: Trade Table Columns

**User Story:** As an operations team member, I want to see the most relevant trade fields in the table so that I can assess each trade's key details at a glance.

#### Acceptance Criteria

2.1 THE Trade Table SHALL display the following columns for each trade record: Trade Ref, Instrument, Asset Class, Counterparty, Notional Value, Currency, Trade Date, Settlement Date, and Status.

2.2 THE Trade Table SHALL render the Status column value as a Status Badge with a colour that matches the accent colour defined for that status in the application design tokens.

2.3 THE Trade Table SHALL format the Notional Value column as a currency-formatted number (e.g., "1,250,000").

2.4 THE Trade Table SHALL display column headers that clearly identify each column.

---

### Requirement 3: Trade Table Data Loading

**User Story:** As an operations team member, I want the Trade Management table to load data from the backend so that I always see the current trade dataset.

#### Acceptance Criteria

3.1 WHEN the Trade Management screen loads, THE TradeFlow system SHALL fetch trade data from the JSON Server REST API endpoint `GET /trades`.

3.2 WHILE trade data is being fetched, THE Trade Management screen SHALL display a loading indicator in the table area.

3.3 IF the JSON Server is unreachable or returns an error, THEN THE Trade Management screen SHALL display an error message and SHALL NOT render any trade rows.

3.4 THE Trade Table SHALL display all trades returned by the API in its initial unfiltered state.

---

### Requirement 4: Pagination

**User Story:** As an operations team member, I want the trade table to be paginated so that large datasets remain readable and performant.

#### Acceptance Criteria

4.1 THE Trade Table SHALL paginate rows with a default page size of 10 rows per page.

4.2 THE Trade Management screen SHALL display pagination controls showing the current page number, total page count, and Previous / Next buttons.

4.3 WHEN the user clicks Next or Previous, THE Trade Table SHALL update to show the corresponding page of rows without a full page reload.

4.4 IF the user is on the first page, THEN the Previous button SHALL be disabled. IF the user is on the last page, THEN the Next button SHALL be disabled.

---

### Requirement 5: Column Sorting

**User Story:** As an operations team member, I want to sort the table by any column so that I can quickly find or group trades of interest.

#### Acceptance Criteria

5.1 THE Trade Table SHALL allow the user to sort rows by clicking any column header.

5.2 WHEN a column header is clicked once, THE Trade Table SHALL sort rows ascending by that column's value.

5.3 WHEN the same column header is clicked again, THE Trade Table SHALL toggle the sort direction to descending.

5.4 THE Trade Table SHALL display a visual sort indicator (arrow or icon) in the active sort column header showing the current sort direction.

5.5 WHEN a sort is applied, THE Trade Table SHALL reset to page 1.

---

### Requirement 6: Status Filter

**User Story:** As an operations team member, I want to filter the trade table by status so that I can focus on a specific category of trades.

#### Acceptance Criteria

6.1 THE Trade Management screen SHALL provide a Status filter control (dropdown or tab set) listing all five trade statuses plus an "All" option.

6.2 WHEN the user selects a status from the filter, THE Trade Table SHALL display only trades whose status matches the selected value.

6.3 WHEN the user selects "All", THE Trade Table SHALL display all trades regardless of status.

6.4 WHEN a filter is applied, THE Trade Table SHALL reset to page 1.

---

### Requirement 7: Free-Text Search

**User Story:** As an operations team member, I want to search for a specific trade by reference, instrument, or counterparty so that I can locate it quickly.

#### Acceptance Criteria

7.1 THE Trade Management screen SHALL provide a search input field.

7.2 WHEN the user types in the search field, THE Trade Table SHALL filter rows to those where the Trade Ref, Instrument, or Counterparty contains the entered string (case-insensitive).

7.3 WHEN the search field is cleared, THE Trade Table SHALL restore the full unfiltered dataset.

7.4 WHEN a search is applied, THE Trade Table SHALL reset to page 1.

---

### Requirement 8: Sample Data

**User Story:** As a demo stakeholder, I want the Trade Management screen to have its own 50-trade sample dataset so that it demonstrates realistic table behaviour.

#### Acceptance Criteria

8.1 THE TradeFlow seed script SHALL generate at least 50 trades visible in the Trade Management screen's table when loaded without any filter or search applied.

8.2 WHERE the sample dataset is seeded, THE trades SHALL include all five statuses, multiple counterparties, multiple instruments, and multiple asset classes to demonstrate realistic filtering behaviour.
