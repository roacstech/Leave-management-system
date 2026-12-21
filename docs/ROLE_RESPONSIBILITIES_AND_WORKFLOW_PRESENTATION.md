# Leave Management System (LMS) — Roles, Responsibilities & Operational Flows
**Interactive Presentation Deck & Operational Architecture Guide**  
*Embassy of India / ROACS Corporation*

---

## Executive Summary
This document provides a slide-by-slide master blueprint for the generated presentation:
`Leave_Management_System_Roles_and_Flows.pptx`

The system implements a **4-tier role-based governance model**:
1. **Employee (Staff Member / Officer)** — End-user workspace for leaves, comp-offs, station leaves, and attendance.
2. **Team Lead (TL / Line Manager)** — First-line supervisor adjudicating team requests, capacity planning, and escalations.
3. **Administrator (HR / Establishment Bureau)** — Centralized mission governance, escalated adjudications, dual US-India timezone synchronization, and master configuration.
4. **Chief Executive Officer (CEO / Head of Mission)** — Macro workforce analytics, executive approvals for senior officers, and diplomatic oversight.

---

## End-to-End Operational Lifecycle Workflow

```mermaid
flowchart TD
    subgraph Employee_Actions["1. Staff Employee / Officer"]
        A[Fill Leave Application Form] --> B{Leave Type & Duration}
        B -->|Single / Multi-Day| C[Calculate Working Days]
        B -->|Half-Day Session| D[First Half / Second Half: 0.5 Day]
        C & D --> E{Station Leave?}
        E -->|Yes| F[Fill Outstation Address & Emergency Phone]
        E -->|No| G[Standard Station]
        F & G --> H[Attach Supporting Medical/Official Docs]
        H --> I[Submit Application]
    end

    subgraph Initial_Routing["2. Dynamic Route Verification"]
        I --> J{Who Applied?}
        J -->|Staff Member| K[Status: PENDING_TL]
        J -->|Team Lead or Admin| L[Status: PENDING_ADMIN]
    end

    subgraph TL_Review["3. Team Lead (TL) Review Queue"]
        K --> M[TL Inspects Team Heatmap & Capacity]
        M --> N{TL Decision}
        N -->|Approve| O[Status: APPROVED]
        N -->|Reject| P[Status: REJECTED with mandatory comment]
        N -->|Escalate| Q[Status: PENDING_ADMIN with escalation note]
    end

    subgraph Admin_CEO_Review["4. Admin & CEO Executive Review"]
        L & Q --> R[Admin / CEO Executive Queue]
        R --> S{Executive Decision}
        S -->|Approve| O
        S -->|Reject| P
    end

    subgraph System_Automation["5. Automated Lifecycle Execution"]
        O --> T[Atomic Balance Deduction]
        T --> U[Update Daily Outages & Attendance Matrix]
        U --> V[Dispatch Real-Time In-App Socket.io Alert]
        V --> W[Send Automated Email Notification]
        W --> X[Record Immutable AuditLog Entry]
        
        P --> Y[Refund/Keep Balance Untouched]
        Y --> V
    end
```

---

## Slide-by-Slide Deck Blueprint & Screenshot Guides

---

### Slide 1: Title Slide
- **Slide Category:** Title & Cover
- **Slide Title:** Leave Management System (LMS)
- **Subtitle:** Role-Based Responsibilities, Operational Dashboards & End-to-End Approval Workflows
- **Theme:** Dark Executive Navy (`#0F172A`)
- **Key Badges:** EMPLOYEE • TEAM LEAD • ADMINISTRATOR • CHIEF EXECUTIVE OFFICER
- **Presenter Notes:**
  > "Welcome. Today we present the enterprise Leave Management System designed for the Embassy of India / ROACS Corporation. We will explore how the application orchestrates workforce management across 4 distinct organizational tiers, from frontline staff members to the Head of Mission and CEO."

---

### Slide 2: Executive Architecture Overview
- **Slide Category:** System Overview
- **Slide Title:** System Architecture & 4-Tier Role Governance
- **Subtitle:** Hierarchical structure designed for diplomatic missions & corporate enterprises
- **Layout:** 4 Structured Role Columns
- **Core Content:**
  - **Employee:** Balance monitoring, leave applications, comp-off claims, holiday calendar.
  - **Team Lead:** Direct reportee reviews (`PENDING_TL`), 3-way actions (Approve, Reject, Escalate), team capacity heatmap.
  - **Administrator:** Centralized adjudication (`PENDING_ADMIN`), dual timezone mission clocks, master data administration.
  - **CEO:** Strategic workforce metrics, organizational attendance rate, outage rate, executive approvals.

---

### Slide 3: Role 1 — Employee: Responsibilities & Dashboard
- **Slide Category:** Role 1: Employee
- **Slide Title:** Employee Role: Responsibilities & Workspace
- **Subtitle:** Individual workspace for tracking attendance, balances, and requesting leaves
- **Layout:** Left details panel + Right Screenshot Box
- **Content:**
  - **Balance Monitoring:** Earned Leave (EL), Casual Leave (CL), Sick Leave (SL), and Comp-Off live balances.
  - **Calendar View:** Monthly interactive calendar highlighting personal leaves and official holidays.
  - **Team Availability:** Visibility into teammates currently on sanctioned leave to plan coordination.
  - **Attendance Integration:** Daily clock-in/out records and working hours calculations.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 1: Employee Main Dashboard                   │
│ Route: http://localhost:3000/employee/dashboard                         │
│ Credentials: employee@lms.com / employee123                             │
│ Capture Checklist:                                                     │
│ [ ] Leave Balance Cards (EL, CL, SL, Remaining & Used days)           │
│ [ ] Interactive Monthly Calendar Widget                                │
│ [ ] Recent Leave Applications status badges                            │
│ [ ] Quick "+ Apply Leave" action button                                │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 4: Role 1 — Employee: Apply Leave Flow & Drawer
- **Slide Category:** Role 1: Employee Flow
- **Slide Title:** Employee Flow: Applying for Leave & Station Travel
- **Subtitle:** Intelligent application drawer with auto-deduction and diplomatic outstation tracking
- **Layout:** Left 5-step process + Right Screenshot Box
- **Content:**
  - **Step 1: Leave Type Selection:** Real-time quota check preventing negative balances unless enabled.
  - **Step 2: Date Range & Duration:** Automated working day calculation excluding observed embassy holidays and weekends.
  - **Step 3: Half-Day Option:** First-half or Second-half session toggle (0.5 day deduction).
  - **Step 4: Station Leave Declaration:** Outstation address, emergency contact phone, and travel justification.
  - **Step 5: Submission & Initial State:** Form validated and submitted to `PENDING_TL`.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 2: Apply Leave Drawer & Station Modal        │
│ Route: http://localhost:3000/employee/dashboard -> Click "Apply Leave"  │
│ Capture Checklist:                                                     │
│ [ ] Slide-out Apply Leave Drawer                                       │
│ [ ] Leave Type dropdown with balance badges                            │
│ [ ] Date pickers with working days counter                             │
│ [ ] "Station Leave" toggle switch with Outstation Address & Phone fields│
│ [ ] File upload / attachment area & Submit button                      │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 5: Role 1 — Employee: My Leaves & Timeline Tracking
- **Slide Category:** Role 1: Employee Flow
- **Slide Title:** Employee Flow: Tracking My Leaves & Audit Timeline
- **Subtitle:** Transparent leave tracking with complete audit lifecycle modal
- **Layout:** Left lifecycle management + Right Screenshot Box
- **Content:**
  - **Filterable Leave History:** Filter by status (All, Approved, Pending, Rejected, Cancelled).
  - **Voluntary Cancellation:** Employees can withdraw applications before review begins.
  - **Leave Timeline Modal:** Step-by-step chronological audit card showing application timestamp, TL review, and final sanction.
  - **Comp-off Tracking:** Verification of overtime hours worked and comp-off days credited.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 3: My Leaves & Timeline Modal                │
│ Route: http://localhost:3000/employee/my-leaves                        │
│ Capture Checklist:                                                     │
│ [ ] My Leaves filterable table with status badges                      │
│ [ ] Cancel Request button for pending items                            │
│ [ ] Leave Timeline popup modal showing progression steps               │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 6: Role 2 — Team Lead: Responsibilities & Portal
- **Slide Category:** Role 2: Team Lead
- **Slide Title:** Team Lead (TL) Role: Responsibilities & Portal
- **Subtitle:** Operational line manager balancing individual team capacity and project delivery
- **Layout:** Left responsibilities panel + Right Screenshot Box
- **Content:**
  - **First-Tier Approval Authority:** Adjudicates requests from all assigned section members.
  - **Dual Operational Portal:** Unified dashboard displaying both team pending actions and personal leave balance.
  - **Capacity Safeguards:** Identifies potential coverage gaps before signing off on leave requests.
  - **Team Presence Tracking:** Instant visibility into present, absent, and on-leave headcount for the day.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 4: Team Lead Unified Dashboard               │
│ Route: http://localhost:3000/tl/dashboard                              │
│ Credentials: tl@lms.com / tl123                                        │
│ Capture Checklist:                                                     │
│ [ ] Team Lead Quick Statistics & Action items                          │
│ [ ] Pending Approval count badge in header/sidebar                     │
│ [ ] Team Calendar overview widget                                      │
│ [ ] Personal Leave Balance summary                                     │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 7: Role 2 — Team Lead: Approval & Escalation Flow
- **Slide Category:** Role 2: TL Flow
- **Slide Title:** Team Lead Flow: Approvals, Rejections & Escalation
- **Subtitle:** Streamlined decision pathways with automated notification dispatch
- **Layout:** Left 3-decision pathways + Right Screenshot Box
- **Content:**
  - **Pathway 1: APPROVE:** Validated against department quotas. Immediate transition to `APPROVED`.
  - **Pathway 2: REJECT:** Requires mandatory rejection feedback explaining operational constraints. Status becomes `REJECTED`.
  - **Pathway 3: ESCALATE TO ADMIN:** Required for leaves exceeding TL discretion, long-term medical leaves, or station leaves requiring Head of Mission clearance. Transitions status to `PENDING_ADMIN`.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 5: TL Leave Requests Approval Queue          │
│ Route: http://localhost:3000/tl/leave-requests                         │
│ Capture Checklist:                                                     │
│ [ ] Pending Requests table with employee avatar & section              │
│ [ ] Green "Approve" button & Red "Reject" button                       │
│ [ ] "Escalate to Admin" action button and reason modal                 │
│ [ ] Detailed Review Drawer with employee contact details & notes       │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 8: Role 2 — Team Lead: Team Calendar & Attendance
- **Slide Category:** Role 2: TL Tools
- **Slide Title:** Team Lead: Team Heatmap & Attendance Oversight
- **Subtitle:** Strategic team coverage analysis and daily presence monitoring
- **Layout:** Left tools panel + Right Screenshot Box
- **Content:**
  - **Team Availability Heatmap:** Multi-officer calendar grid plotting overlapping absences.
  - **Daily Attendance Roster:** Check-in timestamps, late arrivals, and working hours per officer.
  - **Team Member Directory:** Roster displaying designations, contact information, and current leave balances.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 6: Team Calendar & Attendance Matrix         │
│ Route: http://localhost:3000/tl/team-calendar or /tl/team-attendance   │
│ Capture Checklist:                                                     │
│ [ ] Team Calendar grid with color-coded bars per team member           │
│ [ ] Team Attendance table with Check-in / Check-out timestamps         │
│ [ ] Team Members roster card list                                      │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 9: Role 3 — Admin: Responsibilities & Global Overview
- **Slide Category:** Role 3: Administrator
- **Slide Title:** Administrator Role: Organization Governance
- **Subtitle:** Centralized administration, dual timezone mission sync, and policy compliance
- **Layout:** Left responsibilities panel + Right Screenshot Box
- **Content:**
  - **Dual Mission Clocks:** Real-time synchronized clocks for Washington DC (EDT) and New Delhi (IST).
  - **Escalated Adjudications:** Final operational sign-off on requests forwarded from Team Leads (`PENDING_ADMIN`).
  - **Direct Senior Staff Approvals:** Handles leave submissions directly filed by Team Leads and Admins.
  - **Organization Health Metrics:** Total workforce headcount, daily outage rates, and monthly trend analytics.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 7: Admin Central Dashboard                   │
│ Route: http://localhost:3000/admin/dashboard                           │
│ Credentials: admin@lms.com / admin123                                  │
│ Capture Checklist:                                                     │
│ [ ] Dual Timezone Embassy Clocks (US Flag / India Flag)                │
│ [ ] Macro Workforce KPI Cards (Total Staff, On Leave Today)            │
│ [ ] Monthly Leave Trends Bar Chart                                     │
│ [ ] Department Coverage Rates widget                                   │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 10: Role 3 — Admin: Escalated Leave Processing
- **Slide Category:** Role 3: Admin Flow
- **Slide Title:** Admin Flow: Escalated & Direct Leave Processing
- **Subtitle:** Comprehensive leave adjudications with administrative remarks and policy overrides
- **Layout:** Left 4-step workflow + Right Screenshot Box
- **Content:**
  - **1. Intake Queue:** Central inbox displaying all requests marked `PENDING_ADMIN`.
  - **2. Escalation Audit:** Reviewing initial employee application reason alongside the TL's escalation remarks.
  - **3. Discretionary Head of Mission (HOM) Checks:** Adding official administrative title notes.
  - **4. Execution:** Final approval or rejection with automatic email updates.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 8: Admin Leave Requests Management Queue     │
│ Route: http://localhost:3000/admin/leaves                              │
│ Capture Checklist:                                                     │
│ [ ] Tabbed requests interface (Actionable, Escalated, Approved)        │
│ [ ] Department and Date Range filters                                  │
│ [ ] Admin Review Drawer with escalation context & HOM Discretionary tag│
│ [ ] Approve / Reject buttons with Administrative Remarks field         │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 11: Role 3 — Admin: Master Data & System Settings
- **Slide Category:** Role 3: Admin Master
- **Slide Title:** Admin Master Data & System Settings
- **Subtitle:** Complete organizational setup: Departments, Roles, Officers, Policies & Timings
- **Layout:** Left master modules list + Right Screenshot Box
- **Content:**
  - **Departments Master (`/admin/departments`):** Setup mission sections and assign Team Leads.
  - **Officers Roster (`/admin/employees`):** Add/edit officers, assign reporting managers, reset credentials.
  - **Leave Types Master (`/admin/leave-types`):** Annual quotas, paid status, carry-forward caps, attachment rules.
  - **System Settings (`/admin/settings`):** Office start/end timings, grace periods, half-day hour limits, working days, and notification switches.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 9: Master Setup & System Settings            │
│ Route: http://localhost:3000/admin/settings or /admin/leave-types      │
│ Capture Checklist:                                                     │
│ [ ] Organization & Attendance Settings (Timings, Grace period)        │
│ [ ] Leave Types Builder (Annual allocation, Carry forward toggle)      │
│ [ ] Notification Preferences (Email & In-app switches)                 │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 12: Role 4 — CEO: Executive Dashboard & KPIs
- **Slide Category:** Role 4: CEO / HOM
- **Slide Title:** CEO Role: Executive Overview & Strategic KPIs
- **Subtitle:** High-level command center for organizational attendance, outages, and team performance
- **Layout:** Left executive intelligence panel + Right Screenshot Box
- **Content:**
  - **Macro Strategic KPIs:** Total Workforce, Active Sections, Active Team Leads, Attendance Rate %.
  - **Today's Outages:** Live list of officers currently absent, duration of absence, and section.
  - **Category Breakdown:** Proportional analysis of leave consumption (Casual vs Earned vs Sick).
  - **Team Lead Oversight:** Performance and headcount distribution across all section managers.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 10: CEO Executive Dashboard                  │
│ Route: http://localhost:3000/ceo/dashboard                             │
│ Credentials: ceo@lms.com / ceo123                                      │
│ Capture Checklist:                                                     │
│ [ ] Executive KPI Banner (Total Workforce, Attendance Rate %, Outages) │
│ [ ] Today's Outages List with Officer names & leave types              │
│ [ ] Leave Category Distribution chart                                  │
│ [ ] Team Leads Oversight & Headcount distribution                      │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 13: Role 4 — CEO: Executive Approvals & Roster
- **Slide Category:** Role 4: CEO Flow
- **Slide Title:** CEO Flow: Executive Sanctions & Officer Roster
- **Subtitle:** High-level approval queue and comprehensive mission personnel oversight
- **Layout:** Left sanction procedures + Right Screenshot Box
- **Content:**
  - **Targeted Scope Filtering:** Toggle between Admins Only, Team Leads Only, or Entire Organization.
  - **Quick Executive Approval:** Instant sanctioning of senior staff and high-impact leaves.
  - **Executive Rejection:** Rejection with mandatory recorded executive rationale.
  - **Report Exporting:** Download official leave and attendance records for executive audits.

```
┌────────────────────────────────────────────────────────────────────────┐
│ 📷 SCREENSHOT PLACEHOLDER 11: CEO Executive Leave Requests Queue       │
│ Route: http://localhost:3000/ceo/leave-requests                        │
│ Capture Checklist:                                                     │
│ [ ] Executive Filter Buttons (Admins Only, Team Leads Only, All)       │
│ [ ] Actionable leave cards with employee designation & reason          │
│ [ ] Quick Approve and Reject action buttons                            │
│ [ ] "Export Report" download trigger                                   │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Slide 14: End-to-End Operational Lifecycle & RACI
- **Slide Category:** Workflow Matrix
- **Slide Title:** End-to-End Workflow & Governance Matrix (RACI)
- **Subtitle:** State transition lifecycle and cross-functional responsibility allocation
- **Layout:** Full-width RACI Table + Key Operational Rules summary box

| Lifecycle Stage | Employee | Team Lead (TL) | Administrator | CEO / HOM |
| :--- | :---: | :---: | :---: | :---: |
| **1. Application Submission** | **Responsible (R)** | Informed (I) | Informed (I) | Informed (I) |
| **2. Initial Review (`PENDING_TL`)** | Informed (I) | **Accountable (A)** | Consulted (C) | Informed (I) |
| **3. Escalated Review (`PENDING_ADMIN`)** | Informed (I) | Consulted (C) | **Accountable (A)** | **Accountable (A)** |
| **4. Final Sanction / Rejection** | Notified | Sign-off (TL Scope) | Sign-off (Admin Scope) | Sign-off (Exec Scope) |
| **5. Balance Deduction & Audit Log** | Updated | Updated | **Automated** | Audited |

---

### Slide 15: Real-Time Notifications & Audit Trail
- **Slide Category:** System Engine
- **Slide Title:** System Notifications, Security & Audit Logging
- **Subtitle:** Multi-channel alerts and tamper-resistant audit infrastructure
- **Layout:** 3 Pillar Cards:
  1. **Socket.io Real-Time Alerts:** Live badge updates on top navigation bar, instant toasts.
  2. **Automated Email Engine:** Nodemailer SMTP templates sent to employees and managers upon submission, approval, or escalation.
  3. **Immutable Audit Trail:** Complete audit logging capturing user ID, timestamp, before/after status diffs, and IP/action details.

---

### Slide 16: Screenshot Insertion Guide & Route Map
- **Slide Category:** Reference Guide
- **Slide Title:** Screenshot Insertion Guide & Route Map
- **Subtitle:** Step-by-step instructions to populate all designated screenshot zones
- **Layout:** Quick 4-Step Instructions + Master URL Route Table

```
Step 1: Start your development server with 'npm run dev' (http://localhost:3000).
Step 2: Log into each persona (Employee, TL, Admin, CEO) in separate browser tabs.
Step 3: Use Windows Snipping Tool (Win + Shift + S) to capture the exact UI area.
Step 4: Open 'Leave_Management_System_Roles_and_Flows.pptx' in PowerPoint or Google Slides,
        click the white inner box of the placeholder, and paste (Ctrl + V).
```

---

## Master Credentials & Route Reference Table

| Role | Email Login | Password | Primary Route | Slide # |
| :--- | :--- | :--- | :--- | :---: |
| **Employee** | `employee@lms.com` | `employee123` | `/employee/dashboard` | **3, 4, 5** |
| **Team Lead** | `tl@lms.com` | `tl123` | `/tl/dashboard` | **6, 7, 8** |
| **Admin** | `admin@lms.com` | `admin123` | `/admin/dashboard` | **9, 10, 11** |
| **CEO** | `ceo@lms.com` | `ceo123` | `/ceo/dashboard` | **12, 13** |

---
*Generated presentation file location:*  
[`Leave_Management_System_Roles_and_Flows.pptx`](file:///d:/Roacs%20Corporation/projects/Leave-Management-system-demo/Leave_Management_System_Roles_and_Flows.pptx)
