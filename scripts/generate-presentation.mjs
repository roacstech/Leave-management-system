import pptxgen from "pptxgenjs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Presentation
const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title = "Leave Management System - Roles, Responsibilities & Operational Flows";
pres.author = "ROACS Corporation";
pres.company = "Embassy of India / ROACS Corporation";

// Color Palette Constants
const COLORS = {
  NAVY_DARK: "0F172A",     // Slate 900
  NAVY_CARD: "1E293B",     // Slate 800
  INDIGO_PRIMARY: "4F46E5",// Indigo 600
  INDIGO_LIGHT: "EEF2FF",  // Indigo 50
  TEAL_ACCENT: "0D9488",   // Teal 600
  TEAL_LIGHT: "F0FDFA",    // Teal 50
  AMBER_ACCENT: "D97706",  // Amber 600
  AMBER_LIGHT: "FEF3C7",   // Amber 100
  EMERALD: "059669",       // Emerald 600
  ROSE_ACCENT: "E11D48",   // Rose 600
  TEXT_MAIN: "1E293B",     // Slate 800
  TEXT_MUTED: "64748B",    // Slate 500
  BORDER_COLOR: "CBD5E1",  // Slate 300
  BORDER_DASHED: "94A3B8", // Slate 400
  BG_PAGE: "F8FAFC",       // Slate 50
  BG_WHITE: "FFFFFF",
  BG_PLACEHOLDER: "F1F5F9",// Slate 100
};

// Helper: Add Standard Header
function addSlideHeader(slide, title, category, subtitle) {
  // Category Pill
  slide.addShape(pres.ShapeType.rect, {
    x: 0.6,
    y: 0.35,
    w: 2.2,
    h: 0.28,
    fill: { color: COLORS.INDIGO_LIGHT },
    line: { color: COLORS.INDIGO_PRIMARY, width: 1 },
    rectRadius: 0.1,
  });
  slide.addText(category.toUpperCase(), {
    x: 0.6,
    y: 0.35,
    w: 2.2,
    h: 0.28,
    fontSize: 9,
    bold: true,
    color: COLORS.INDIGO_PRIMARY,
    align: "center",
    valign: "middle",
  });

  // Title
  slide.addText(title, {
    x: 0.6,
    y: 0.68,
    w: 8.8,
    h: 0.45,
    fontSize: 18,
    bold: true,
    color: COLORS.NAVY_DARK,
    valign: "top",
  });

  // Subtitle / context
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.6,
      y: 1.1,
      w: 8.8,
      h: 0.3,
      fontSize: 11,
      color: COLORS.TEXT_MUTED,
      valign: "top",
    });
  }
}

// Helper: Add Screenshot Placeholder Box
function addScreenshotPlaceholder(slide, opts) {
  const { x, y, w, h, screenTitle, route, captureDetails } = opts;

  // Outer container box with dashed border
  slide.addShape(pres.ShapeType.rect, {
    x,
    y,
    w,
    h,
    fill: { color: COLORS.BG_PLACEHOLDER },
    line: { color: COLORS.BORDER_DASHED, width: 1.5, dashType: "dash" },
    rectRadius: 0.15,
  });

  // Top badge
  slide.addShape(pres.ShapeType.rect, {
    x: x + 0.2,
    y: y + 0.2,
    w: 2.4,
    h: 0.32,
    fill: { color: COLORS.NAVY_CARD },
    rectRadius: 0.08,
  });
  slide.addText("📷 SCREENSHOT ZONE", {
    x: x + 0.2,
    y: y + 0.2,
    w: 2.4,
    h: 0.32,
    fontSize: 9,
    bold: true,
    color: "FFFFFF",
    align: "center",
    valign: "middle",
  });

  // Screen Title & Route
  slide.addText(screenTitle, {
    x: x + 0.2,
    y: y + 0.6,
    w: w - 0.4,
    h: 0.35,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
    valign: "middle",
  });

  slide.addText(`URL: ${route}`, {
    x: x + 0.2,
    y: y + 0.95,
    w: w - 0.4,
    h: 0.25,
    fontSize: 9.5,
    color: COLORS.INDIGO_PRIMARY,
    bold: true,
    valign: "middle",
  });

  // Central dashed inner box where the image will be placed
  const innerH = h - 2.1;
  slide.addShape(pres.ShapeType.rect, {
    x: x + 0.2,
    y: y + 1.25,
    w: w - 0.4,
    h: innerH,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.08,
  });

  slide.addText(
    [
      { text: "📷\n", options: { fontSize: 24 } },
      { text: "[ PASTE SCREENSHOT HERE ]\n", options: { fontSize: 11, bold: true, color: COLORS.TEXT_MUTED } },
      { text: "Replace or overlay this box with your screen capture", options: { fontSize: 8.5, color: COLORS.BORDER_DASHED } }
    ],
    {
      x: x + 0.3,
      y: y + 1.35,
      w: w - 0.6,
      h: innerH - 0.2,
      align: "center",
      valign: "middle",
    }
  );

  // Footer instructions: What to capture
  slide.addText(
    [
      { text: "Capture Checklist: ", options: { bold: true, color: COLORS.NAVY_DARK } },
      { text: captureDetails, options: { color: COLORS.TEXT_MUTED } }
    ],
    {
      x: x + 0.2,
      y: y + h - 0.75,
      w: w - 0.4,
      h: 0.65,
      fontSize: 8.5,
      valign: "top",
    }
  );
}

// ==========================================
// SLIDE 1: Title Slide (Dark Executive Theme)
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.NAVY_DARK };

  // Decorative Accent bar
  slide.addShape(pres.ShapeType.rect, {
    x: 0.8,
    y: 1.2,
    w: 0.15,
    h: 2.8,
    fill: { color: COLORS.INDIGO_PRIMARY },
  });

  // Subtitle / Organization
  slide.addText("EMBASSY OF INDIA / ROACS CORPORATION", {
    x: 1.1,
    y: 1.2,
    w: 8.0,
    h: 0.3,
    fontSize: 11,
    bold: true,
    color: COLORS.AMBER_ACCENT,
    charSpacing: 2,
  });

  // Main Title
  slide.addText("Leave Management System (LMS)", {
    x: 1.1,
    y: 1.55,
    w: 8.0,
    h: 0.9,
    fontSize: 28,
    bold: true,
    color: "FFFFFF",
  });

  // Deck Description
  slide.addText("Role-Based Responsibilities, Operational Dashboards & End-to-End Approval Workflows", {
    x: 1.1,
    y: 2.5,
    w: 8.0,
    h: 0.45,
    fontSize: 14,
    color: "94A3B8",
  });

  // Roles Pill Ribbon
  const roles = [
    { title: "EMPLOYEE", desc: "Staff Officer" },
    { title: "TEAM LEAD", desc: "Line Manager" },
    { title: "ADMINISTRATOR", desc: "HR / Establishment" },
    { title: "CEO", desc: "Executive / HOM" },
  ];

  roles.forEach((r, idx) => {
    const rx = 1.1 + idx * 2.05;
    slide.addShape(pres.ShapeType.rect, {
      x: rx,
      y: 3.3,
      w: 1.9,
      h: 0.85,
      fill: { color: COLORS.NAVY_CARD },
      line: { color: "334155", width: 1 },
      rectRadius: 0.1,
    });
    slide.addText(r.title, {
      x: rx,
      y: 3.4,
      w: 1.9,
      h: 0.3,
      fontSize: 10,
      bold: true,
      color: "FFFFFF",
      align: "center",
    });
    slide.addText(r.desc, {
      x: rx,
      y: 3.7,
      w: 1.9,
      h: 0.3,
      fontSize: 8.5,
      color: "94A3B8",
      align: "center",
    });
  });

  // Footer
  slide.addText("Automated Multi-Tier Approval Hierarchy • Dual Timezone (EDT / IST) • Real-Time Audit Trail", {
    x: 1.1,
    y: 4.8,
    w: 8.0,
    h: 0.3,
    fontSize: 9,
    color: "64748B",
  });
}

// ==========================================
// SLIDE 2: Executive Architecture Overview
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "System Architecture & 4-Tier Role Governance", "Overview", "Hierarchical structure designed for diplomatic missions & corporate enterprises");

  // 4 Cards layout
  const cards = [
    {
      role: "1. Staff Employee",
      sub: "Operational End-User",
      color: COLORS.INDIGO_PRIMARY,
      items: [
        "View personal leave balances (EL, CL, SL, etc.)",
        "Apply for leaves, half-days & station travel",
        "Claim Comp-Off from weekend/holiday overtime",
        "Track live approval progress & notifications",
      ]
    },
    {
      role: "2. Team Lead (TL)",
      sub: "First-Line Supervisor",
      color: COLORS.TEAL_ACCENT,
      items: [
        "Review reportees' leave applications (PENDING_TL)",
        "Approve, Reject (with remarks), or Escalate to Admin",
        "Monitor Team Calendar heatmap & prevent outages",
        "Track daily check-in / check-out team attendance",
      ]
    },
    {
      role: "3. Administrator",
      sub: "HR & Establishment Bureau",
      color: COLORS.AMBER_ACCENT,
      items: [
        "Process escalated leaves & senior staff requests",
        "Maintain Master Data: Officers, Roles & Depts",
        "Configure Leave policies, Quotas & Carry-forward",
        "Monitor Dual Timezone Clocks (US & India)",
      ]
    },
    {
      role: "4. Chief Executive Officer",
      sub: "Head of Mission / Executive",
      color: COLORS.ROSE_ACCENT,
      items: [
        "Strategic oversight of mission workforce readiness",
        "Sanction high-level leaves & Head of Mission notes",
        "Executive KPIs: Attendance Rate & Outages Today",
        "Monitor Team Lead distribution & export audit reports",
      ]
    }
  ];

  cards.forEach((c, idx) => {
    const x = 0.6 + idx * 2.25;
    slide.addShape(pres.ShapeType.rect, {
      x,
      y: 1.45,
      w: 2.1,
      h: 3.7,
      fill: { color: "FFFFFF" },
      line: { color: COLORS.BORDER_COLOR, width: 1 },
      rectRadius: 0.12,
    });

    // Top border colored bar
    slide.addShape(pres.ShapeType.rect, {
      x,
      y: 1.45,
      w: 2.1,
      h: 0.1,
      fill: { color: c.color },
      rectRadius: 0.05,
    });

    slide.addText(c.role, {
      x: x + 0.15,
      y: 1.65,
      w: 1.8,
      h: 0.35,
      fontSize: 11,
      bold: true,
      color: COLORS.NAVY_DARK,
    });

    slide.addText(c.sub, {
      x: x + 0.15,
      y: 1.95,
      w: 1.8,
      h: 0.25,
      fontSize: 8.5,
      color: c.color,
      bold: true,
    });

    // Items list
    const textBullets = c.items.map(txt => ({
      text: `•  ${txt}\n\n`,
      options: { fontSize: 8.5, color: COLORS.TEXT_MAIN, breakLine: true }
    }));

    slide.addText(textBullets, {
      x: x + 0.15,
      y: 2.3,
      w: 1.8,
      h: 2.6,
      valign: "top",
    });
  });
}

// ==========================================
// SLIDE 3: Role 1 - Employee: Responsibilities & Dashboard
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Employee Role: Responsibilities & Workspace", "Role 1: Employee", "Individual workspace for tracking attendance, balances, and requesting leaves");

  // Left Content Column
  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Core Responsibilities & Capabilities", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const empBullets = [
    { title: "Balance Monitoring", text: "Track Annual Entitlement, Availed, and Remaining balance for all sanctioned leave types." },
    { title: "Leave Application", text: "Submit single/multi-day leaves with half-day toggles, station leave details, and contact info." },
    { title: "Compensatory Off (Comp-Off)", text: "Log weekend or holiday duty hours to claim compensatory leave credits." },
    { title: "Holiday Calendar", text: "View comprehensive list of official Embassy & diplomatic holidays." },
    { title: "Real-time Tracking", text: "View live approval stage (Pending TL vs Pending Admin) and cancel draft/pending applications." },
  ];

  let currentY = 1.95;
  empBullets.forEach(b => {
    slide.addText(
      [
        { text: `✓ ${b.title}: `, options: { bold: true, color: COLORS.INDIGO_PRIMARY, fontSize: 9 } },
        { text: b.text, options: { color: COLORS.TEXT_MAIN, fontSize: 8.5 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.55,
        valign: "top",
      }
    );
    currentY += 0.58;
  });

  // Right Screenshot Placeholder
  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "Employee Main Dashboard",
    route: "/employee/dashboard",
    captureDetails: "Capture the Leave Balance Cards (EL, CL, SL), Monthly Interactive Calendar, Recent Applications, and Quick 'Apply Leave' trigger button.",
  });
}

// ==========================================
// SLIDE 4: Role 1 - Employee: Apply Leave Flow & Drawer
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Employee Flow: Applying for Leave & Station Travel", "Role 1: Employee Flow", "Intelligent application drawer with auto-deduction and diplomatic outstation tracking");

  // Left Content Column
  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Step-by-Step Leave Submission Process", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const steps = [
    { step: "Step 1", title: "Select Leave Type", desc: "Choose Earned Leave, Casual Leave, Sick Leave, or Comp-off with live quota indicators." },
    { step: "Step 2", title: "Date Range & Duration", desc: "Select From / To dates. Toggle Full Day or Half Day (First / Second half); system calculates working days." },
    { step: "Step 3", title: "Station Leave Declaration", desc: "If leaving the station/country, declare outstation travel, station details, leave address & contact phone." },
    { step: "Step 4", title: "Reason & Supporting Docs", desc: "Provide mandatory reason and attach medical certificate or travel memo if required by policy." },
    { step: "Step 5", title: "Submission & Routing", desc: "Application is validated and assigned initial state: PENDING_TL (or PENDING_ADMIN for TLs)." },
  ];

  let currentY = 1.95;
  steps.forEach(s => {
    slide.addText(
      [
        { text: `[${s.step}] `, options: { bold: true, color: COLORS.AMBER_ACCENT, fontSize: 8.5 } },
        { text: `${s.title}: `, options: { bold: true, color: COLORS.NAVY_DARK, fontSize: 9 } },
        { text: s.desc, options: { color: COLORS.TEXT_MUTED, fontSize: 8.5 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.55,
        valign: "top",
      }
    );
    currentY += 0.58;
  });

  // Right Screenshot Placeholder
  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "Apply Leave Drawer & Station Modal",
    route: "/employee/dashboard (Click 'Apply Leave')",
    captureDetails: "Capture the slide-out drawer showing: Leave Type selector, Date Pickers, Half-Day options, Station Leave toggle, Address fields, and Submit button.",
  });
}

// ==========================================
// SLIDE 5: Role 1 - Employee: My Leaves & Timeline Tracking
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Employee Flow: Tracking My Leaves & Audit Timeline", "Role 1: Employee Flow", "Transparent leave tracking with complete audit lifecycle modal");

  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Lifecycle & History Management", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const trackItems = [
    { title: "Status Filtering", desc: "Filter requests by All, Pending Review, Approved, Rejected, or Cancelled." },
    { title: "Leave Timeline Modal", desc: "Click any record to inspect the multi-tier timeline showing submission date, TL action, and Admin approval." },
    { title: "Cancellation Policy", desc: "Employees can voluntarily cancel a leave request while it is still in PENDING_TL or PENDING_ADMIN state." },
    { title: "Comp-Off Credit Verification", desc: "Track status of weekend overtime claims (Pending -> Approved -> Balance Credited)." },
  ];

  let currentY = 1.95;
  trackItems.forEach(t => {
    slide.addText(
      [
        { text: `• ${t.title}: `, options: { bold: true, color: COLORS.INDIGO_PRIMARY, fontSize: 9 } },
        { text: t.desc, options: { color: COLORS.TEXT_MAIN, fontSize: 8.5 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.7,
        valign: "top",
      }
    );
    currentY += 0.72;
  });

  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "My Leaves History & Timeline View",
    route: "/employee/my-leaves",
    captureDetails: "Capture the My Leaves table with status badges (Approved, Pending TL, Escalated), action buttons, and the Leave Timeline popup modal.",
  });
}

// ==========================================
// SLIDE 6: Role 2 - Team Lead: Responsibilities & Portal
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Team Lead (TL) Role: Responsibilities & Portal", "Role 2: Team Lead", "Operational line manager balancing individual team capacity and project delivery");

  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Team Lead Key Responsibilities", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const tlBullets = [
    { title: "Team Leave Adjudication", text: "First-tier reviewer for all leave requests from direct reportees (initial status PENDING_TL)." },
    { title: "Three-Way Action Authority", text: "Authority to Approve, Reject with detailed remarks, or Escalate to Administration." },
    { title: "Team Capacity & Calendar", text: "Maintain mission readiness by preventing concurrent team outages via the visual team calendar." },
    { title: "Team Attendance Oversight", text: "Track daily present, absent, late-coming, and on-leave headcount for the section." },
    { title: "Dual Portal Access", text: "Seamlessly manages team approvals while retaining personal employee leave balance features." },
  ];

  let currentY = 1.95;
  tlBullets.forEach(b => {
    slide.addText(
      [
        { text: `✓ ${b.title}: `, options: { bold: true, color: COLORS.TEAL_ACCENT, fontSize: 9 } },
        { text: b.text, options: { color: COLORS.TEXT_MAIN, fontSize: 8.5 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.55,
        valign: "top",
      }
    );
    currentY += 0.58;
  });

  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "Team Lead Unified Dashboard",
    route: "/tl/dashboard",
    captureDetails: "Capture the TL Dashboard showing: Pending Approval badge count, Quick Action cards, Team Calendar Widget, and personal balance overview.",
  });
}

// ==========================================
// SLIDE 7: Role 2 - Team Lead: Approval & Escalation Flow
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Team Lead Flow: Approvals, Rejections & Escalation", "Role 2: TL Flow", "Streamlined decision pathways with automated notification dispatch");

  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("The 3 Decision Pathways", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const pathways = [
    {
      action: "1. APPROVE",
      color: COLORS.EMERALD,
      desc: "For routine leaves within policy. Instantly transitions request to APPROVED. Deducts user balance, updates attendance & dispatches email + in-app notification."
    },
    {
      action: "2. REJECT",
      color: COLORS.ROSE_ACCENT,
      desc: "If project crunch or excessive concurrent leaves occur. Requires mandatory rejection comment. Status becomes REJECTED; employee receives immediate notification."
    },
    {
      action: "3. ESCALATE TO ADMIN",
      color: COLORS.AMBER_ACCENT,
      desc: "Used for leaves exceeding TL discretion, extended medical leaves, or station leaves requiring Head of Mission clearance. Transitions status to PENDING_ADMIN."
    }
  ];

  let currentY = 1.95;
  pathways.forEach(p => {
    slide.addText(p.action, {
      x: leftX + 0.2,
      y: currentY,
      w: leftW - 0.4,
      h: 0.25,
      fontSize: 9.5,
      bold: true,
      color: p.color,
    });
    slide.addText(p.desc, {
      x: leftX + 0.2,
      y: currentY + 0.25,
      w: leftW - 0.4,
      h: 0.6,
      fontSize: 8.5,
      color: COLORS.TEXT_MAIN,
      valign: "top",
    });
    currentY += 0.88;
  });

  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "TL Leave Requests Queue & Modals",
    route: "/tl/leave-requests",
    captureDetails: "Capture the Pending Requests list, the green 'Approve' button, red 'Reject' button, and the 'Escalate to Admin' confirmation modal with reason input.",
  });
}

// ==========================================
// SLIDE 8: Role 2 - Team Lead: Team Calendar & Attendance
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Team Lead: Team Heatmap & Attendance Oversight", "Role 2: TL Tools", "Strategic team coverage analysis and daily presence monitoring");

  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Team Roster & Calendar Capabilities", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const calendarTools = [
    { title: "Team Leave Heatmap", desc: "Visual multi-member calendar grid displaying planned leaves across current and upcoming months." },
    { title: "Conflict Prevention", desc: "Identifies overlapping absences across critical officers prior to granting approval." },
    { title: "Team Attendance Log", desc: "Live records of daily employee check-ins, check-outs, tardiness, and working hours." },
    { title: "Roster Management", desc: "Quick lookup of all team members, designations, assigned sections, and individual leave quotas." },
  ];

  let currentY = 1.95;
  calendarTools.forEach(c => {
    slide.addText(
      [
        { text: `• ${c.title}: `, options: { bold: true, color: COLORS.TEAL_ACCENT, fontSize: 9 } },
        { text: c.desc, options: { color: COLORS.TEXT_MAIN, fontSize: 8.5 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.7,
        valign: "top",
      }
    );
    currentY += 0.72;
  });

  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "Team Calendar & Attendance Matrix",
    route: "/tl/team-calendar or /tl/team-attendance",
    captureDetails: "Capture the Team Calendar with color-coded leave bars per officer, and the Team Attendance table showing check-in times and status tags.",
  });
}

// ==========================================
// SLIDE 9: Role 3 - Admin: Responsibilities & Global Overview
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Administrator Role: Organization Governance", "Role 3: Administrator", "Centralized administration, dual timezone mission sync, and policy compliance");

  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Administrator Core Duties", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const adminDuties = [
    { title: "Dual Timezone Sync", text: "Monitors live US Washington EDT and India IST mission clocks on the dashboard for diplomatic coordination." },
    { title: "Escalated Adjudications", text: "Acts as the definitive approval authority for all requests escalated from Team Leads (PENDING_ADMIN)." },
    { title: "Direct Officer Approvals", text: "Reviews and sanctions leave requests submitted directly by Team Leads and administrative officers." },
    { title: "Master Data Management", text: "Complete CRUD authority over Departments, Roles, Officers Roster, Leave Types, and Mission Holidays." },
    { title: "System Policy Configuration", text: "Sets office timings, grace periods, half-day hour marks, carry-forward rules, and email alert toggles." },
  ];

  let currentY = 1.95;
  adminDuties.forEach(d => {
    slide.addText(
      [
        { text: `✓ ${d.title}: `, options: { bold: true, color: COLORS.AMBER_ACCENT, fontSize: 9 } },
        { text: d.text, options: { color: COLORS.TEXT_MAIN, fontSize: 8.5 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.55,
        valign: "top",
      }
    );
    currentY += 0.58;
  });

  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "Admin Central Dashboard",
    route: "/admin/dashboard",
    captureDetails: "Capture Dual Embassy Clocks (US & India), Total Workforce metrics, On Leave Today cards, Monthly Trend chart, and Actionable Requests badge.",
  });
}

// ==========================================
// SLIDE 10: Role 3 - Admin: Escalated Leave Processing
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Admin Flow: Escalated & Direct Leave Processing", "Role 3: Admin Flow", "Comprehensive leave adjudications with administrative remarks and policy overrides");

  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Admin Processing Workflow", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const adminFlowSteps = [
    { title: "1. Intake Queue (PENDING_ADMIN)", desc: "Contains leaves escalated by TLs and direct submissions from TLs/Managers." },
    { title: "2. Escalation Audit Inspection", desc: "Admin reviews original employee submission, reason, attached documents, and the TL's escalation remarks." },
    { title: "3. Discretionary HOM & Policy Check", desc: "Verifies compliance with Embassy Head of Mission discretionary allowances and outstation travel requirements." },
    { title: "4. Final Adjudication", desc: "Admin executes Approve or Reject with optional Admin Title Notes. The system logs the approver ID and role." },
  ];

  let currentY = 1.95;
  adminFlowSteps.forEach(s => {
    slide.addText(
      [
        { text: `${s.title}: `, options: { bold: true, color: COLORS.AMBER_ACCENT, fontSize: 9 } },
        { text: s.desc, options: { color: COLORS.TEXT_MAIN, fontSize: 8.5 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.7,
        valign: "top",
      }
    );
    currentY += 0.72;
  });

  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "Admin Leave Requests Queue",
    route: "/admin/leaves",
    captureDetails: "Capture the Leave Requests table with tabs (Actionable, Escalated, Approved, Rejected), Department filters, and detailed Review Drawer.",
  });
}

// ==========================================
// SLIDE 11: Role 3 - Admin: Master Data & System Settings
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Admin Master Data & System Settings", "Role 3: Admin Master", "Complete organizational setup: Departments, Roles, Officers, Policies & Timings");

  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Master Configuration Modules", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const masterModules = [
    { name: "Departments (/admin/departments)", desc: "Create mission sections/teams, assign Team Leads, and manage active departmental status." },
    { name: "Officers Roster (/admin/employees)", desc: "Manage officer profiles, designations, assigned sections, reporting lines, and credentials." },
    { name: "Leave Types (/admin/leave-types)", desc: "Define leave codes, annual quotas, paid/unpaid flags, carry-forward caps, and attachment rules." },
    { name: "System Settings (/admin/settings)", desc: "Configure office timings (9 AM - 6 PM), grace periods, working days, and notification switches." },
  ];

  let currentY = 1.95;
  masterModules.forEach(m => {
    slide.addText(
      [
        { text: `⚙ ${m.name}\n`, options: { bold: true, color: COLORS.INDIGO_PRIMARY, fontSize: 8.5 } },
        { text: m.desc, options: { color: COLORS.TEXT_MUTED, fontSize: 8.2 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.7,
        valign: "top",
      }
    );
    currentY += 0.72;
  });

  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "Master Management & Settings View",
    route: "/admin/settings or /admin/leave-types",
    captureDetails: "Capture Leave Types configuration builder (allocations, carry forward) and System Settings (working hours, grace periods, notification toggles).",
  });
}

// ==========================================
// SLIDE 12: Role 4 - CEO: Executive Dashboard & KPIs
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "CEO Role: Executive Overview & Strategic KPIs", "Role 4: CEO / HOM", "High-level command center for organizational attendance, outages, and team performance");

  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Executive Intelligence & Oversight", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const ceoDuties = [
    { title: "Macro Workforce KPIs", text: "Instant visibility into Total Workforce, Active Teams, Active Team Leads, and Pending Executive Approvals." },
    { title: "Today Outages & Attendance", text: "Live headcount of officers currently present, late arrivals, and staff on sanctioned leave today." },
    { title: "Leave Category Distribution", text: "Analytics on leave utilization across categories (Casual, Earned, Sick, Station)." },
    { title: "Team Lead Performance", text: "Monitors Team Lead effectiveness, team sizes, and approval turnaround speeds." },
    { title: "Executive Clearance", text: "Ultimate sanctioning authority for diplomatic leaves, extended outstation periods, and executive staff." },
  ];

  let currentY = 1.95;
  ceoDuties.forEach(d => {
    slide.addText(
      [
        { text: `✓ ${d.title}: `, options: { bold: true, color: COLORS.ROSE_ACCENT, fontSize: 9 } },
        { text: d.text, options: { color: COLORS.TEXT_MAIN, fontSize: 8.5 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.55,
        valign: "top",
      }
    );
    currentY += 0.58;
  });

  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "CEO Executive Dashboard",
    route: "/ceo/dashboard",
    captureDetails: "Capture Executive KPI stat cards (Total Workforce, Attendance Rate %, On Leave Today), Today Outages roster, and Category breakdown charts.",
  });
}

// ==========================================
// SLIDE 13: Role 4 - CEO: Executive Approvals & Roster
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "CEO Flow: Executive Sanctions & Officer Roster", "Role 4: CEO Flow", "High-level approval queue and comprehensive mission personnel oversight");

  const leftX = 0.6;
  const leftW = 4.7;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("Executive Sanction Procedures", {
    x: leftX + 0.2,
    y: 1.6,
    w: leftW - 0.4,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const ceoFlowSteps = [
    { title: "Targeted Role Filters", desc: "CEO can toggle views: Admins Only, Team Leads Only, or All Organization Personnel." },
    { title: "One-Click Quick Approve", desc: "Instant sanctioning with executive confirmation, automatically updating balances and notifying the officer." },
    { title: "Executive Rejection with Remarks", desc: "Rejections require an executive reason recorded in the permanent audit trail." },
    { title: "Exportable Audit Reports", desc: "Generate and download official compliance reports for ministry and board reviews." },
  ];

  let currentY = 1.95;
  ceoFlowSteps.forEach(s => {
    slide.addText(
      [
        { text: `• ${s.title}: `, options: { bold: true, color: COLORS.ROSE_ACCENT, fontSize: 9 } },
        { text: s.desc, options: { color: COLORS.TEXT_MAIN, fontSize: 8.5 } }
      ],
      {
        x: leftX + 0.2,
        y: currentY,
        w: leftW - 0.4,
        h: 0.7,
        valign: "top",
      }
    );
    currentY += 0.72;
  });

  addScreenshotPlaceholder(slide, {
    x: 5.5,
    y: 1.45,
    w: 4.1,
    h: 3.7,
    screenTitle: "CEO Executive Leave Requests",
    route: "/ceo/leave-requests",
    captureDetails: "Capture the Executive Requests table with role filters (Admins Only, TLs Only), status badges, action buttons, and 'Export Report' feature.",
  });
}

// ==========================================
// SLIDE 14: End-to-End Operational Lifecycle & RACI
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "End-to-End Workflow & Governance Matrix (RACI)", "Workflow Matrix", "State transition lifecycle and cross-functional responsibility allocation");

  // State Transition Table
  const rows = [
    [
      { text: "Operational Stage", options: { bold: true, fill: { color: COLORS.NAVY_CARD }, color: "FFFFFF", fontSize: 9 } },
      { text: "Employee", options: { bold: true, fill: { color: COLORS.NAVY_CARD }, color: "FFFFFF", fontSize: 9, align: "center" } },
      { text: "Team Lead (TL)", options: { bold: true, fill: { color: COLORS.NAVY_CARD }, color: "FFFFFF", fontSize: 9, align: "center" } },
      { text: "Administrator", options: { bold: true, fill: { color: COLORS.NAVY_CARD }, color: "FFFFFF", fontSize: 9, align: "center" } },
      { text: "CEO / HOM", options: { bold: true, fill: { color: COLORS.NAVY_CARD }, color: "FFFFFF", fontSize: 9, align: "center" } },
    ],
    [
      { text: "1. Submission (Leave / Comp-off)", options: { fontSize: 8.5, bold: true } },
      { text: "Responsible (R)", options: { fontSize: 8.5, color: COLORS.INDIGO_PRIMARY, bold: true, align: "center" } },
      { text: "Informed (I)", options: { fontSize: 8.5, align: "center" } },
      { text: "Informed (I)", options: { fontSize: 8.5, align: "center" } },
      { text: "Informed (I)", options: { fontSize: 8.5, align: "center" } },
    ],
    [
      { text: "2. Initial Review (PENDING_TL)", options: { fontSize: 8.5, bold: true } },
      { text: "Informed (I)", options: { fontSize: 8.5, align: "center" } },
      { text: "Accountable (A)", options: { fontSize: 8.5, color: COLORS.TEAL_ACCENT, bold: true, align: "center" } },
      { text: "Consulted (C)", options: { fontSize: 8.5, align: "center" } },
      { text: "Informed (I)", options: { fontSize: 8.5, align: "center" } },
    ],
    [
      { text: "3. Escalated Review (PENDING_ADMIN)", options: { fontSize: 8.5, bold: true } },
      { text: "Informed (I)", options: { fontSize: 8.5, align: "center" } },
      { text: "Consulted (C)", options: { fontSize: 8.5, align: "center" } },
      { text: "Accountable (A)", options: { fontSize: 8.5, color: COLORS.AMBER_ACCENT, bold: true, align: "center" } },
      { text: "Accountable (A)", options: { fontSize: 8.5, color: COLORS.ROSE_ACCENT, bold: true, align: "center" } },
    ],
    [
      { text: "4. Sanction / Rejection", options: { fontSize: 8.5, bold: true } },
      { text: "Notified", options: { fontSize: 8.5, align: "center" } },
      { text: "Sign-off (TL Scope)", options: { fontSize: 8.5, align: "center" } },
      { text: "Sign-off (Admin Scope)", options: { fontSize: 8.5, align: "center" } },
      { text: "Sign-off (Exec Scope)", options: { fontSize: 8.5, align: "center" } },
    ],
    [
      { text: "5. Balance Deduction & Audit Log", options: { fontSize: 8.5, bold: true } },
      { text: "Updated", options: { fontSize: 8.5, align: "center" } },
      { text: "Updated", options: { fontSize: 8.5, align: "center" } },
      { text: "System Automatic", options: { fontSize: 8.5, bold: true, align: "center" } },
      { text: "Audited", options: { fontSize: 8.5, align: "center" } },
    ],
  ];

  slide.addTable(rows, {
    x: 0.6,
    y: 1.45,
    w: 8.8,
    h: 2.2,
    border: { pt: 1, color: COLORS.BORDER_COLOR },
    fill: { color: "FFFFFF" },
    valign: "middle",
  });

  // Flow Summary Box
  slide.addShape(pres.ShapeType.rect, {
    x: 0.6,
    y: 3.85,
    w: 8.8,
    h: 1.3,
    fill: { color: COLORS.INDIGO_LIGHT },
    line: { color: COLORS.INDIGO_PRIMARY, width: 1 },
    rectRadius: 0.1,
  });

  slide.addText(
    [
      { text: "Key Operational Rule: ", options: { bold: true, color: COLORS.INDIGO_PRIMARY, fontSize: 10 } },
      { text: "All Employee requests start at PENDING_TL. Team Leads can either APPROVE, REJECT (with comment), or ESCALATE (to PENDING_ADMIN). Admin and CEO hold concurrent executive authority over escalated cases. Any approval automatically initiates atomic balance deduction, recalculates attendance/outage percentages, dispatches real-time WebSocket events, and records immutable AuditLog rows.", options: { fontSize: 9, color: COLORS.TEXT_MAIN } }
    ],
    {
      x: 0.8,
      y: 3.95,
      w: 8.4,
      h: 1.1,
      valign: "top",
    }
  );
}

// ==========================================
// SLIDE 15: Real-Time Notifications & Audit Trail
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "System Notifications, Security & Audit Logging", "System Engine", "Multi-channel alerts and tamper-resistant audit infrastructure");

  // 3 Columns layout
  const cols = [
    {
      title: "1. Real-Time In-App Alerts",
      color: COLORS.INDIGO_PRIMARY,
      items: [
        "Powered by Socket.io engine",
        "Instant bell badge update on submission",
        "Popup notification on decision",
        "Mark as read and archive capabilities",
      ]
    },
    {
      title: "2. Automated Email Engine",
      color: COLORS.TEAL_ACCENT,
      items: [
        "Configured via Nodemailer & SMTP",
        "Email sent to TL on new employee submission",
        "Email sent to Employee on Approval / Rejection",
        "Escalation memo emailed to Admin / HOM",
      ]
    },
    {
      title: "3. Immutable Audit Trail",
      color: COLORS.NAVY_DARK,
      items: [
        "AuditLog table captures every action",
        "Stores User ID, Action, Timestamp & Details",
        "Tracks old status -> new status diffs",
        "Exportable for compliance and ministry audits",
      ]
    }
  ];

  cols.forEach((col, idx) => {
    const x = 0.6 + idx * 3.05;
    slide.addShape(pres.ShapeType.rect, {
      x,
      y: 1.45,
      w: 2.85,
      h: 3.7,
      fill: { color: "FFFFFF" },
      line: { color: COLORS.BORDER_COLOR, width: 1 },
      rectRadius: 0.12,
    });

    slide.addShape(pres.ShapeType.rect, {
      x,
      y: 1.45,
      w: 2.85,
      h: 0.1,
      fill: { color: col.color },
      rectRadius: 0.05,
    });

    slide.addText(col.title, {
      x: x + 0.15,
      y: 1.65,
      w: 2.55,
      h: 0.35,
      fontSize: 11,
      bold: true,
      color: COLORS.NAVY_DARK,
    });

    const bullets = col.items.map(it => ({
      text: `✓  ${it}\n\n`,
      options: { fontSize: 9, color: COLORS.TEXT_MAIN, breakLine: true }
    }));

    slide.addText(bullets, {
      x: x + 0.15,
      y: 2.15,
      w: 2.55,
      h: 2.7,
      valign: "top",
    });
  });
}

// ==========================================
// SLIDE 16: Screenshot Guide & Checklist
// ==========================================
{
  const slide = pres.addSlide();
  slide.background = { color: COLORS.BG_PAGE };
  addSlideHeader(slide, "Screenshot Insertion Guide & Route Map", "Reference Guide", "Step-by-step instructions to populate all designated screenshot zones");

  const leftX = 0.6;
  const leftW = 8.8;

  slide.addShape(pres.ShapeType.rect, {
    x: leftX,
    y: 1.45,
    w: leftW,
    h: 3.7,
    fill: { color: "FFFFFF" },
    line: { color: COLORS.BORDER_COLOR, width: 1 },
    rectRadius: 0.12,
  });

  slide.addText("How to Capture and Insert Your Screenshots", {
    x: leftX + 0.25,
    y: 1.6,
    w: leftW - 0.5,
    h: 0.3,
    fontSize: 12,
    bold: true,
    color: COLORS.NAVY_DARK,
  });

  const instructions = [
    { num: "1", title: "Start Local Server", desc: "Run 'npm run dev' and open http://localhost:3000 in your browser." },
    { num: "2", title: "Log In to Each Role", desc: "Employee (employee@lms.com), TL (tl@lms.com), Admin (admin@lms.com), CEO (ceo@lms.com)." },
    { num: "3", title: "Capture Screens", desc: "Use Windows Snipping Tool (Win + Shift + S) to capture the exact UI areas specified in each slide's checklist." },
    { num: "4", title: "Paste into PowerPoint", desc: "Open this generated .pptx file in PowerPoint or Google Slides, select the white inner box of the placeholder, and press Ctrl + V." },
  ];

  let currentY = 1.95;
  instructions.forEach(ins => {
    slide.addText(
      [
        { text: `Step ${ins.num}: ${ins.title} — `, options: { bold: true, color: COLORS.INDIGO_PRIMARY, fontSize: 9.5 } },
        { text: ins.desc, options: { color: COLORS.TEXT_MAIN, fontSize: 9 } }
      ],
      {
        x: leftX + 0.25,
        y: currentY,
        w: leftW - 0.5,
        h: 0.35,
        valign: "top",
      }
    );
    currentY += 0.38;
  });

  // Table of Slide Routes
  const routeTable = [
    [
      { text: "Slide #", options: { bold: true, fill: { color: COLORS.NAVY_CARD }, color: "FFFFFF", fontSize: 8.5 } },
      { text: "Role", options: { bold: true, fill: { color: COLORS.NAVY_CARD }, color: "FFFFFF", fontSize: 8.5 } },
      { text: "Target Screen", options: { bold: true, fill: { color: COLORS.NAVY_CARD }, color: "FFFFFF", fontSize: 8.5 } },
      { text: "URL Route", options: { bold: true, fill: { color: COLORS.NAVY_CARD }, color: "FFFFFF", fontSize: 8.5 } },
    ],
    [ { text: "Slide 3", options: { fontSize: 8 } }, { text: "Employee", options: { fontSize: 8 } }, { text: "Dashboard & Balances", options: { fontSize: 8 } }, { text: "/employee/dashboard", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 4", options: { fontSize: 8 } }, { text: "Employee", options: { fontSize: 8 } }, { text: "Apply Leave Drawer & Station", options: { fontSize: 8 } }, { text: "/employee/dashboard (Click Apply)", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 5", options: { fontSize: 8 } }, { text: "Employee", options: { fontSize: 8 } }, { text: "My Leaves & Timeline Modal", options: { fontSize: 8 } }, { text: "/employee/my-leaves", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 6", options: { fontSize: 8 } }, { text: "Team Lead", options: { fontSize: 8 } }, { text: "TL Dashboard & Portal", options: { fontSize: 8 } }, { text: "/tl/dashboard", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 7", options: { fontSize: 8 } }, { text: "Team Lead", options: { fontSize: 8 } }, { text: "Leave Approvals & Escalation", options: { fontSize: 8 } }, { text: "/tl/leave-requests", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 8", options: { fontSize: 8 } }, { text: "Team Lead", options: { fontSize: 8 } }, { text: "Team Calendar & Attendance", options: { fontSize: 8 } }, { text: "/tl/team-calendar", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 9", options: { fontSize: 8 } }, { text: "Admin", options: { fontSize: 8 } }, { text: "Admin Central Dashboard", options: { fontSize: 8 } }, { text: "/admin/dashboard", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 10", options: { fontSize: 8 } }, { text: "Admin", options: { fontSize: 8 } }, { text: "Escalated Requests Queue", options: { fontSize: 8 } }, { text: "/admin/leaves", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 11", options: { fontSize: 8 } }, { text: "Admin", options: { fontSize: 8 } }, { text: "Master Data & Settings", options: { fontSize: 8 } }, { text: "/admin/settings", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 12", options: { fontSize: 8 } }, { text: "CEO", options: { fontSize: 8 } }, { text: "CEO Executive Dashboard", options: { fontSize: 8 } }, { text: "/ceo/dashboard", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
    [ { text: "Slide 13", options: { fontSize: 8 } }, { text: "CEO", options: { fontSize: 8 } }, { text: "Executive Approvals Queue", options: { fontSize: 8 } }, { text: "/ceo/leave-requests", options: { fontSize: 8, color: COLORS.INDIGO_PRIMARY } } ],
  ];

  slide.addTable(routeTable, {
    x: leftX + 0.25,
    y: 3.45,
    w: leftW - 0.5,
    h: 1.5,
    border: { pt: 0.5, color: COLORS.BORDER_COLOR },
    fill: { color: "FFFFFF" },
    valign: "middle",
  });
}

// Generate the Presentation File
const outputPath = path.resolve(__dirname, "../Leave_Management_System_Roles_and_Flows.pptx");
console.log(`Writing presentation to: ${outputPath}`);

pres.writeFile({ fileName: outputPath })
  .then(() => {
    console.log("Successfully generated presentation:", outputPath);
  })
  .catch((err) => {
    console.error("Failed to generate presentation:", err);
    process.exit(1);
  });
