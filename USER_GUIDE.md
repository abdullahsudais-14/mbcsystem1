# MBC System — Complete User Guide
### Construction ERP · From Registration to Daily Operations

---

## Table of Contents

1. [What is MBC System?](#1-what-is-mbc-system)
2. [User Roles Explained](#2-user-roles-explained)
3. [Subscription Plans](#3-subscription-plans)
4. [Getting Started — Company Registration](#4-getting-started--company-registration)
5. [Logging In](#5-logging-in)
6. [Admin Dashboard](#6-admin-dashboard)
7. [Managing Employees](#7-managing-employees)
8. [Attendance Management](#8-attendance-management)
9. [Construction Sites](#9-construction-sites)
10. [Projects & Work Progress](#10-projects--work-progress)
11. [Payroll & Salary](#11-payroll--salary)
12. [Inventory Management](#12-inventory-management)
13. [Procurement & Purchase Orders](#13-procurement--purchase-orders)
14. [Finance — Invoices & Payments](#14-finance--invoices--payments)
15. [Clients](#15-clients)
16. [Reports](#16-reports)
17. [Field Monitor (Live Tracking)](#17-field-monitor-live-tracking)
18. [Warehouses](#18-warehouses)
19. [Settings](#19-settings)
20. [Employee Mobile Portal (A–Z)](#20-employee-mobile-portal-az)
21. [Activity Tracking — Steps & Calories](#21-activity-tracking--steps--calories)
22. [Offline Mode](#22-offline-mode)
23. [Super Admin Panel](#23-super-admin-panel)
24. [Frequently Asked Questions](#24-frequently-asked-questions)

---

## 1. What is MBC System?

**MBC System** is a Construction ERP (Enterprise Resource Planning) platform built specifically for construction companies. It lets you:

- Track **employee attendance** with GPS and selfie clock-in
- Manage **payroll** — calculate and generate payslips
- Monitor **project progress** in real time with work quantity tracking (sq.ft, bags, tons, etc.)
- Control **inventory** (materials, stock, warehouses)
- Handle **procurement** (purchase orders, vendors, GRN)
- Manage **finance** (invoices, payments, cash flow)
- Live **field monitor** — see where your workers are on the map
- Provide every worker a **mobile portal** to clock in, log work, view salary, and track their own activity

---

## 2. User Roles Explained

| Role | Who Is This | What They Can Do |
|------|------------|------------------|
| **super_admin** | Company owner / system owner | Everything — all modules, all settings, billing, create admins |
| **admin** | Site/office manager | Employees, attendance, payroll, projects, inventory, sites, reports, finance |
| **accountant** | Finance staff | Payroll, clients, finance, procurement, reports |
| **supervisor** | Site foreman | Employees (view), attendance (clock in/out for team), inventory (view), projects (view), field monitor |
| **employee** | Worker on site | Employee Portal only — clock in/out, view salary, attendance history, activity tracking |

> **How roles are assigned:** An Admin creates a user account and assigns their role. Employees never log into the main dashboard — they use the **Employee Portal** at `/employee`.

---

## 3. Subscription Plans

| Feature | Free Trial (14 days) | Starter | Professional | Enterprise |
|---------|---------------------|---------|--------------|------------|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Employees | ✅ | ✅ | ✅ | ✅ |
| Attendance | ✅ | ✅ | ✅ | ✅ |
| Settings | ✅ | ✅ | ✅ | ✅ |
| Sites | ❌ | ✅ | ✅ | ✅ |
| Payroll | ❌ | ✅ | ✅ | ✅ |
| Inventory | ❌ | ✅ | ✅ | ✅ |
| Projects | ❌ | ✅ | ✅ | ✅ |
| Clients | ❌ | ✅ | ✅ | ✅ |
| Reports | ❌ | ✅ | ✅ | ✅ |
| Field Monitor | ❌ | ✅ | ✅ | ✅ |
| Warehouses | ❌ | ❌ | ✅ | ✅ |
| Procurement | ❌ | ❌ | ✅ | ✅ |
| Finance | ❌ | ❌ | ✅ | ✅ |

> Locked features show a **padlock badge** in the sidebar. Hover over them to see which plan is required.

---

## 4. Getting Started — Company Registration

### Step 1 — Create Your Company Account

1. Go to the app URL → click **"Get Started"** or navigate to `/register`
2. Fill in:
   - **Company Name** — e.g. "ABC Construction Ltd"
   - **Your Full Name** — the account owner
   - **Work Email** — this becomes your login
   - **Phone** (optional)
   - **Password** — minimum 8 characters
3. Click **"Create Free Account"**
4. Check your email and click the verification link
5. You're redirected to your **Dashboard** — 14-day free trial starts automatically

> **No credit card required** for the trial.

---

## 5. Logging In

There are **three separate login portals**:

### Admin / Manager Login
- URL: `/login` or `/login/admin`
- For: super_admin, admin, accountant, supervisor

### Employee Portal Login
- URL: `/login/employee`
- For: employees to access their mobile portal
- Uses their **phone number** as the identifier (or email if set)

### Super Admin Login
- URL: `/login/superadmin`
- For: platform-level administrators only

---

## 6. Admin Dashboard

After login, the **Dashboard** shows a real-time overview:

### Stats Cards (top row)
| Card | What it shows |
|------|--------------|
| Total Employees | Active employee count |
| Present Today | How many clocked in today |
| Absent Today | No-shows |
| Active Projects | Projects with status "active" |
| Low Stock Items | Materials below minimum quantity |
| Pending Invoices | Unpaid invoices |
| Pending Payroll | Payrolls not yet processed |

### Tabs on the Dashboard

**Attendance Tab**
- Full table of today's attendance: each employee, clock-in time, clock-out time, hours worked, overtime, site
- Filter by status (Present / Absent / Late)
- Export to CSV with one click

**Payroll Tab**
- This month's payroll summary per employee
- Shows basic salary, present days, net salary, payment status

**Projects Tab**
- All active projects with progress bars, budget vs actual cost

**Sites Tab**
- All construction sites with worker count today and total expenses

### Recent Activity (right panel)
- Live feed of the last 10 system events (attendance, payroll, inventory changes, etc.)

---

## 7. Managing Employees

> **Path:** Sidebar → **Employees**
> **Who can access:** super_admin, admin, supervisor

### Adding a Single Employee

1. Click **"Add Employee"** (top right)
2. Fill in the form:

**Personal Info**
- Full Name *(required)*
- Employee Code *(required, must be unique — e.g. EMP-001)*
- Phone *(required)*
- CNIC / ID Number
- Email (optional — needed for portal login)
- Address

**Employment Details**
- Department
- Designation / Job Title
- Employment Type: Full-time / Part-time / Contract / Daily Wage
- Joining Date
- Site Assignment (links them to a construction site)
- Status: Active / Inactive / Terminated

**Salary**
- Basic Salary (monthly)
- Daily Wage (for daily-wage workers)

**Banking**
- Bank Name
- Account Number

3. Click **"Save Employee"**
4. System generates a QR code for the employee automatically

### Importing Employees in Bulk

1. Click **"Import"** button
2. Download the CSV template
3. Fill in employee data following the template columns
4. Upload the completed CSV
5. Review the preview — fix any errors highlighted in red
6. Click **"Import"** to confirm

### Viewing an Employee's Profile

Click any employee's name → Opens their full profile showing:
- Personal & employment details
- Attendance history for the current month
- This month's payroll data
- Edit button to update information

### Employee QR Code

Each employee has a unique QR code viewable on their profile. Supervisors can scan this code with the **QR Scanner** in the Attendance page to clock them in instantly.

---

## 8. Attendance Management

> **Path:** Sidebar → **Attendance**

### Clock In Methods

| Method | How |
|--------|-----|
| **GPS** | System detects location automatically; warns if too far from site |
| **QR Scan** | Scan employee's QR code with camera |
| **Manual** | Select employee from dropdown and press Clock In |
| **Selfie (Employee Portal)** | Employee takes a selfie photo from their phone |

### Clocking In (Admin/Supervisor)

1. Go to **Attendance** page
2. Select the **Employee** from the dropdown (if supervisor/admin)
3. Optionally select the **Site** — triggers GPS boundary check
4. Click **"Clock In"** — records time + GPS coordinates

### Clocking Out with Work Entry

When you click **"Clock Out"**, a modal appears asking the employee to log their work:

1. **Select Work Type** — Flooring, Plastering, Masonry, Concrete, Roofing, etc. (20 types)
2. **Enter Quantity** — e.g. `150`
3. **Select Unit** — Sq.Ft, Sq.M, Bags, Cubic Ft, Tons, Nos, etc.
4. **Location note** (optional) — "2nd floor, Block A"
5. Add more entries with **"+ Add Another Work Entry"**
6. Click **"Save & Clock Out"** — or "Skip & Clock Out" to log time only

> Work entries appear instantly in the **Project's Work Progress tab**.

### Attendance Calendar

- Click **"Calendar View"** to see the full month in a color-coded grid
- Green = Present, Red = Absent, Yellow = Late, Blue = Leave

### Manual Attendance Correction

1. Find the employee's record
2. Click the edit icon
3. Override clock-in / clock-out times
4. Mark as: Present / Absent / Late / Half Day / Leave

### Exporting Attendance

- Click **"Export"** → downloads a CSV of all attendance for the selected month
- Filterable by date range, employee, status

---

## 9. Construction Sites

> **Path:** Sidebar → **Sites** *(Starter plan and above)*
> **Who can access:** super_admin, admin

### Adding a Site

1. Click **"Add Site"**
2. Fill in:
   - **Site Name** — e.g. "Tower Block A - Lahore"
   - **Location** — address text
   - **Latitude / Longitude** — GPS coordinates of the site center
   - **GPS Radius (meters)** — employees clocking in within this radius are considered on-site (e.g. 200m)
   - **Status:** Active / On Hold / Completed
   - **Start Date / End Date**
3. Click **"Add Site"**

> **Tip:** Open Google Maps, right-click the site → "What's here?" to get exact lat/lng coordinates.

### GPS Boundary Check

When an employee clocks in and a site is selected:
- If they're **within the radius** → clocked in normally
- If they're **outside the radius** → system shows a warning: *"You are 450m away from the site (limit: 200m)"* — attendance is still recorded but flagged

---

## 10. Projects & Work Progress

> **Path:** Sidebar → **Projects** *(Starter plan and above)*

### Creating a Project

1. Click **"New Project"**
2. Fill in:
   - **Project Name** and **Code** (e.g. PROJ-001)
   - **Client** (link to a client record)
   - **Site** (construction site for GPS-based work tracking)
   - **Budget** and **Contract Value**
   - **Start Date / End Date**
   - **Status:** Planning / Active / On Hold / Completed
3. Save

### Project Detail Page

Click any project to open its detail page. It has 4 tabs:

---

#### Tab 1 — Work Progress (Real-Time) 🔴 Live

This tab shows **all work logged by employees at clock-out**, aggregated per work type:

**Summary Cards**
- Work Types tracked (e.g. 5)
- Total Workers who have logged
- Workers active today
- Total hours worked

**Cumulative Work Totals Table**
- Each row: Work Type | Total Quantity | Unit | Entries | Workers | Last Updated
- Example: *Flooring | 2,450 | Sq.Ft | 12 entries | 5 workers | May 22*

**Daily Breakdown (Last 7 Days)**
- Per-day summary: date, worker count, work items with quantities
- Today is highlighted with a green badge

> Updates automatically in real time as workers clock out — no refresh needed.

---

#### Tab 2 — BOQ (Bill of Quantities)

Manage the project's Bill of Quantities:
1. Click **"Add BOQ Item"**
2. Enter: Item No, Description, Category, Quantity, Unit, Unit Rate
3. System calculates Total Amount automatically
4. Track Actual Quantity as work progresses

---

#### Tab 3 — Milestones

Track major project milestones:
1. Click **"Add Milestone"**
2. Enter: Name, Description, Due Date, Status (Pending / In Progress / Completed)
3. Set progress percentage (0–100%)
4. Mark complete when done — system records completion date

---

#### Tab 4 — Daily Progress

Manual daily progress reports (for supervisors):
1. Click **"Add Progress"**
2. Fill: Date, Progress %, Workers Count, Weather
3. Describe work done
4. Note any issues / blockers
5. Save

---

## 11. Payroll & Salary

> **Path:** Sidebar → **Payroll** *(Starter plan and above)*
> **Who can access:** super_admin, admin, accountant

### Generating Payroll

1. Select **Month** and **Year** at the top
2. Click **"Generate Payroll"** — system calculates for all active employees based on:
   - Basic salary / daily wage
   - Present days (from attendance records)
   - Absent deductions
   - Overtime hours × rate
   - Any advance deductions
3. Review each employee's calculation
4. Make adjustments if needed
5. Click **"Approve"** for individual records or bulk-approve

### Payroll Calculation Formula

```
Net Salary = (Basic Salary ÷ Working Days × Present Days)
           + Overtime Amount
           + Total Allowances
           − Total Deductions
           − Advance Deduction
```

### Generating a Payslip (PDF)

1. Find the employee in the payroll list
2. Click the **"Payslip"** icon
3. PDF is generated with:
   - Company logo and name
   - Employee details
   - Monthly breakdown
   - All allowances and deductions
4. Download or print directly

### Salary Advances

1. Go to the employee's profile → **Advances** section
2. Click **"New Advance"**
3. Enter: Amount, Reason, Repayment Months
4. Approve → system automatically deducts the monthly amount from future payrolls

---

## 12. Inventory Management

> **Path:** Sidebar → **Inventory** *(Starter plan and above)*
> **Who can access:** super_admin, admin, supervisor

### Adding Materials

1. Click **"Add Material"**
2. Fill in:
   - Name, Code, Category
   - Unit (kg, bags, pieces, meters, etc.)
   - Current Quantity
   - Minimum Quantity (triggers low stock alert)
   - Unit Cost
   - Warehouse (assign to a storage location)
3. Save

### Stock Movements

Every time material enters or leaves, log it:
1. Click **"Stock Movement"**
2. Select: Type (In / Out / Transfer)
3. Select Material, Quantity, Site/Warehouse
4. Add reference number and notes
5. Save — quantity updates automatically

### Low Stock Alerts

- The Dashboard shows a **Low Stock** counter (red card)
- Go to Inventory → items below minimum quantity show a **red warning badge**
- System can also show an alert banner at the top of the inventory page

### Material Requests

Supervisors can request materials from the field:
1. Go to **Inventory → Material Requests**
2. Click **"New Request"**
3. Select site, urgency level (Normal / Urgent / Critical)
4. Add materials and quantities needed
5. Admin reviews and approves/rejects

### Bulk Import

1. Click **"Import"**
2. Download the Excel/CSV template
3. Fill in your material list
4. Upload → preview → confirm import

---

## 13. Procurement & Purchase Orders

> **Path:** Sidebar → **Procurement** *(Professional plan and above)*
> **Who can access:** super_admin, admin, accountant

### Managing Vendors

1. Go to **Procurement → Vendors**
2. Click **"Add Vendor"**
3. Fill: Name, Contact, Phone, Email, NTN, Bank Account, Credit Limit, Payment Terms (days)

### Creating a Purchase Order

1. Click **"New Purchase Order"**
2. Select:
   - Vendor
   - Project / Site (optional)
   - Expected Delivery Date
3. Add line items: Material, Quantity, Unit Price
4. System calculates: Subtotal, Tax, Discount, Total
5. Click **"Submit for Approval"**

### Approval Workflow

- POs below a threshold: auto-approved
- POs above threshold: sent to Admin for approval
- Admin sees pending POs in the Approval Workflow section
- Approve or Reject with notes

### Goods Receipt Note (GRN)

When materials arrive on site:
1. Go to the PO → click **"Create GRN"**
2. Enter GRN Number, Received Date
3. Confirm received quantities (can be partial)
4. Save → inventory updates automatically

### Importing POs

Bulk-import purchase orders from Excel using the **Import** button — follow the provided template.

---

## 14. Finance — Invoices & Payments

> **Path:** Sidebar → **Finance** *(Professional plan and above)*
> **Who can access:** super_admin, admin, accountant

### Creating an Invoice

1. Go to **Finance → Invoices**
2. Click **"New Invoice"**
3. Fill in:
   - Client, Project (optional)
   - Issue Date, Due Date
   - Line items: Description, Quantity, Unit Price, Tax Rate
   - Discount amount
   - Terms and Notes
4. System calculates: Subtotal, Tax, Total
5. Save → Status = **Unpaid**

### Recording a Payment

1. Open the invoice
2. Click **"Record Payment"**
3. Enter: Amount, Payment Date, Method (Cash / Bank / Cheque), Reference No
4. Save → Invoice balance updates; status changes to **Paid** when fully settled

### Cash Flow View

Shows a timeline of money in vs. money out per month — bar chart comparison.

### Ledger

Double-entry accounting ledger showing all financial transactions with running balances.

### Payment Tracker

Overview of all payments made and received, filterable by date range, type (incoming/outgoing), and method.

---

## 15. Clients

> **Path:** Sidebar → **Clients** *(Starter plan and above)*
> **Who can access:** super_admin, admin, accountant

### Adding a Client

1. Click **"Add Client"**
2. Fill in: Name, Contact Person, Email, Phone, Address, NTN, Credit Limit
3. Save

Clients are linked to **Projects** and **Invoices** for full traceability.

---

## 16. Reports

> **Path:** Sidebar → **Reports** *(Starter plan and above)*
> **Who can access:** super_admin, admin, accountant

Available reports:

| Report | What it shows |
|--------|--------------|
| **Attendance Report** | Daily/monthly attendance with hours, status, GPS data |
| **Payroll Summary** | Monthly salary totals per department/site |
| **Project Progress** | Progress %, budget vs actual per project |
| **Inventory Status** | Stock levels, movements, low-stock items |
| **Financial Summary** | Revenue, expenses, pending invoices |

All reports can be:
- **Filtered** by date range, site, employee, project
- **Exported** to CSV for Excel analysis

---

## 17. Field Monitor (Live Tracking)

> **Path:** Sidebar → **Field Monitor** *(Starter plan and above)*
> **Who can access:** super_admin, admin, supervisor

Shows a **live map** of all clocked-in employees:

- Each worker who has location tracking enabled shows as a **pin** on the map
- Click a pin → see employee name, last GPS update time, accuracy
- Live updates every 60 seconds
- Workers are shown in different colors by site
- Offline workers (no internet) show their last known position with a warning badge

> Employee location is only tracked **while clocked in**. Tracking stops automatically on clock-out.

---

## 18. Warehouses

> **Path:** Sidebar → **Warehouses** *(Professional plan and above)*
> **Who can access:** super_admin, admin

### Adding a Warehouse

1. Click **"Add Warehouse"**
2. Enter: Name, Location, Manager, Site link, Status (Active/Inactive)
3. Save

Warehouses are linked to **materials** — each material can be assigned to a specific warehouse for organized stock tracking.

---

## 19. Settings

> **Path:** Sidebar → **Settings**

### Company Settings

- Update company name, logo, address, phone, email
- These appear on **payslips**, **invoices**, and **reports**

### User Settings (My Profile)

- Change your name, email, password
- Upload a profile photo
- Set notification preferences

### Team Management (Admin only)

- View all portal users (admins, accountants, supervisors)
- Add new team members:
  1. Click **"Add Team Member"**
  2. Enter name, email, phone, role
  3. Set a password
  4. Save — they receive login credentials
- Deactivate users to revoke access immediately

### Notification Settings

- Toggle notifications for: low stock, attendance anomalies, payroll due, new POs

### Billing & Plan Upgrade

1. Go to **Settings → Billing**
2. View current plan and usage (employees used, sites used)
3. Click **"Upgrade Plan"**
4. Select Starter / Professional / Enterprise
5. Complete payment via Stripe
6. New features unlock immediately

---

## 20. Employee Mobile Portal (A–Z)

The **Employee Portal** is a mobile-first interface designed for workers in the field. It is completely separate from the main admin dashboard.

### How to Access
- URL: `/employee` (or tap the link sent by your admin)
- Login: use your **phone number** as username + the password your admin set for you
- Login page: `/login/employee`

---

### Home Screen

The first screen after login shows:
- **Live clock** — current time and date with second precision
- **Week dots** — 7 colored circles showing your attendance for the last 7 days
- **Clock-In / Clock-Out card** — the main action button
- **This Month stats** — Present days, Absent days, Overtime, Net Salary, Leaves, Late Days
- **Quick Access** buttons — Attendance, My Salary, Activity, My Profile
- **Recent Attendance** — last 5 records with times and hours

---

### Clocking In (Selfie Method)

1. Tap the **orange "Tap to Start Your Day"** card
2. Camera opens — position your face inside the oval guide
3. A **GPS chip** appears at the top (green = acquired, amber = loading)
4. Tap the **white circle button** to capture your selfie
5. Review preview → tap **"Confirm"** (or Retake)
6. System clocks you in, saves selfie locally, starts:
   - GPS location tracking (every 60 seconds)
   - Step counter and calorie tracking
7. Toast notification: *"Clocked in! Activity + GPS tracking started."*

---

### Clocking Out with Work Entry

1. Tap **"Pause / Clock Out"** on the active work card
2. A **Work Entry modal** appears:

```
┌─────────────────────────────────┐
│  🔨 Log Today's Work Output     │
├─────────────────────────────────┤
│  Work Entry 1                   │
│  Work Type: [ Flooring ▼ ]      │
│  Quantity: [ 150  ]             │
│  Unit:     [ Sq.Ft ▼ ]         │
│  Location: [ 2nd floor... ]     │
│                                 │
│  ✓ 150 Sq.Ft — Flooring         │
│                                 │
│  + Add Another Work Entry       │
├─────────────────────────────────┤
│  [Skip & Clock Out] [Save & CO] │
└─────────────────────────────────┘
```

3. Select **Work Type** from 20 construction options:
   - Excavation, Foundation, Masonry, Plastering, Flooring, Tiling
   - Painting, Concrete Work, Roofing, Steel/Rebar, Plumbing, Electrical, etc.

4. Enter **Quantity** (e.g. 150)

5. Select **Unit**:
   - Sq.Ft, Sq.M, Cubic Ft, Cubic M, Running Ft, Bags, Pieces, Tons, Kg, Hours

6. Add location note (optional): "Block A, 2nd floor"

7. Add more entries if you did multiple types of work

8. Add general notes if needed

9. Tap **"Save & Clock Out"** — work is logged and clock-out recorded

> Work entries immediately appear in the **Project's Work Progress tab** for management to see in real time.

---

### Resuming Work

After pausing (clocking out), you can come back:
1. The card shows **"Session Paused"** with total hours so far
2. Tap **"Resume Work"** → clocked back in, tracking resumes

---

### Attendance History

- Tap **"History"** in the bottom navigation
- Shows a full calendar view with color-coded days
- Tap any day to see: Clock in time, Clock out time, Hours worked, Status, Site
- Filter by month using the arrows

---

### My Salary

- Tap **"Salary"** in the bottom navigation
- Shows **current month's payslip** if generated by admin:
  - Basic salary, present days, overtime
  - All allowances and deductions
  - **Net salary** highlighted
- Tap **"Download Payslip"** to save the PDF
- View history of past months by selecting from the dropdown

---

### My Profile

- Tap **"Profile"** in the navigation
- View and update:
  - Profile photo
  - Personal details (name, phone, email)
  - Emergency contact
  - Bank account details
  - Change password
- Shows your **employee code** and **QR code** (for supervisor to scan)

---

### My Sites & Projects

- Tap the **"Sites"** option (if visible in navigation)
- Shows all construction sites you are assigned to
- Each site shows: name, location, active projects
- Tap a project to see its progress and milestone status

---

## 21. Activity Tracking — Steps & Calories

Activity tracking runs automatically in the background while you are clocked in.

### What Is Tracked

| Metric | Source | Details |
|--------|--------|---------|
| **Steps** | Phone accelerometer | Counts each step via motion sensor |
| **Calories** | Calculated | 0.04 kcal per step (avg adult estimate) |
| **Distance** | Calculated | Steps × 0.762m average stride |
| **Activity State** | Motion analysis | Active / Idle / Stationary |
| **GPS Location** | Phone GPS | Saved to database every 60 seconds |

### Where to See Your Stats

**On the Home screen** (while clocked in):
- A stats bar shows: **Steps | Calories | Activity State** in real time

**Activity Page** (tap "Activity" in bottom nav):
- Big live counter showing steps, calories, elapsed time
- Activity state banner (Active / Idle / Stationary)
- GPS lock card showing your coordinates
- Detailed steps and calories cards

### Enabling Motion Tracking on iPhone (iOS)

iPhones require explicit permission for the motion sensor:

1. After clocking in, go to the **Activity** tab
2. You'll see: *"Motion Permission Required"*
3. Tap **"Enable Motion Tracking"** button — iOS will show a dialog
4. Tap **"Allow"** in the dialog
5. Steps start counting immediately

If the button doesn't appear:
- Go to **iPhone Settings → Safari → Motion & Orientation Access → ON**

### On Android

No extra permission needed — steps count automatically after clock-in on all Android browsers.

### Activity States

| State | Meaning | Color |
|-------|---------|-------|
| 🟢 **Active** | Movement detected — walking, working | Green |
| 🟡 **Idle** | No movement for 1+ minute | Yellow |
| ⚫ **Stationary** | No movement for 5+ minutes | Grey |

> Step counting works only on mobile devices with an accelerometer (standard on all smartphones). Desktop browsers will always show 0 steps.

---

## 22. Offline Mode

MBC System works even without internet on the Employee Portal:

### What Works Offline

- Viewing attendance history (cached)
- Viewing salary records (cached)
- GPS location is **queued** locally and syncs when connection is restored

### Sync Indicator

- A **green "Online"** badge in the header = connected
- A **red "Offline"** badge = no internet
- When you reconnect, a number badge shows **"X pending"** items being synced
- All queued items sync automatically — you don't need to do anything

---

## 23. Super Admin Panel

> **Path:** `/superadmin/dashboard`
> **Who can access:** super_admin role only

The Super Admin panel manages the **entire platform** across all companies:

### Dashboard
- Total companies (tenants) using the platform
- Active subscriptions breakdown by plan
- Revenue metrics

### Tenants (Companies)
- List of all registered companies
- View their subscription plan, employee count, last activity
- Suspend or reactivate a company
- View their usage statistics

### Billing
- Stripe subscription management
- View all active subscriptions
- Handle refunds or plan changes manually

---

## 24. Frequently Asked Questions

**Q: How do I add a worker who doesn't have a smartphone?**
A: A supervisor or admin can clock them in manually from the Attendance page — select the employee, select the site, and press Clock In. No smartphone needed for the worker.

---

**Q: Can I track multiple sites at once?**
A: Yes. Each employee is assigned to a site, and you can view all sites simultaneously in the Field Monitor. The Dashboard also shows a per-site breakdown.

---

**Q: What happens if GPS is not available when clocking in?**
A: The system falls back to **manual** clock-in. The attendance record is saved with `method: manual` instead of `method: gps`. No location is recorded.

---

**Q: How do work entries (sq.ft, bags, etc.) appear in the project?**
A: When an employee clocks out and logs work (e.g. "150 Sq.Ft — Flooring"), it is saved to their attendance record. The **Project → Work Progress tab** reads all attendance records linked to the project's site and aggregates the totals in real time. No admin action needed.

---

**Q: Can I import my existing employee list from Excel?**
A: Yes. Go to **Employees → Import**, download the template, fill it in Excel, and upload. The system validates each row and shows errors before importing.

---

**Q: How does payroll handle daily-wage workers?**
A: If an employee has a `daily_wage` set, payroll calculates: `Daily Wage × Present Days` instead of the monthly salary formula.

---

**Q: What is the QR code on employee profiles used for?**
A: Supervisors can go to **Attendance → QR Scanner**, point the camera at an employee's QR code (printed on their ID card or shown on their phone), and it instantly clocks them in — faster than searching by name.

---

**Q: Can employees see their location history?**
A: No. Location data is only visible to admins and supervisors in the **Field Monitor**. Employees only see their own steps and activity on their Activity page.

---

**Q: How do I upgrade my plan?**
A: Settings → Billing → Upgrade Plan → select your plan → pay via card through Stripe. Features unlock immediately after payment.

---

**Q: A worker says steps aren't counting on their iPhone — what do I tell them?**
A: Tell them to:
1. Go to the **Activity tab** in the Employee Portal
2. Tap the amber **"Enable Motion Tracking"** button
3. Tap **"Allow"** when iOS asks for permission
4. If it still doesn't work: iPhone **Settings → Safari → Motion & Orientation Access → ON**

---

**Q: What does "Idle" vs "Stationary" mean in activity tracking?**
A: **Idle** = no movement detected for 1 minute (the worker might be taking a short break). **Stationary** = no movement for 5 minutes (worker is sitting, standing still, or has put their phone down).

---

*Last updated: May 2026 | MBC System — Construction ERP*
