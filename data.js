/* =========================================================
   DataSight — mock data layer
   Everything here is static/randomized in-browser.
   No network calls, no database — safe to deploy as-is.
   ========================================================= */

const DS_DATA = {

  brand: "DataSight",

  user: { name: "Olivia Brooks", role: "Head of Analytics", initials: "OB" },

  notifications: [
    { title: "Weekly report ready", detail: "Q3 Revenue Pulse has finished generating.", time: "2m ago", unread: true },
    { title: "Anomaly detected", detail: "Churn rate spiked 12% in EU region.", time: "38m ago", unread: true },
    { title: "New data source connected", detail: "Salesforce sync completed successfully.", time: "1h ago", unread: true },
    { title: "Copilot suggestion", detail: "3 queries can be optimized to run 4x faster.", time: "3h ago", unread: false },
    { title: "Scheduled export finished", detail: "finance_ledger_2026.csv is ready to download.", time: "Yesterday", unread: false }
  ],

  /* ---------- Overview page ---------- */
  overview: {
    ranges: ["Today", "Week", "Month", "Range"],
    queryVolume: {
      Today:  { total: 2843,  delta: 1.6, points: [12,18,14,22,30,26,34,29,40,36,44,38,50,46,55,49,60,52,58,63] },
      Week:   { total: 19876, delta: 2.4, points: [40,52,48,60,55,70,66,80,74,90,85,100,92,110,104,120,115,130,122,140] },
      Month:  { total: 79675, delta: 2.4, points: [55,60,58,65,70,68,75,80,78,90,88,95,100,98,108,112,118,120,130,140] },
      Range:  { total: 231480,delta: 5.1, points: [20,40,35,60,55,80,70,100,90,120,110,140,130,160,150,180,170,200,190,220] }
    },
    aiQueries: 312,
    aiQueriesDelta: 4.7,
    calendarMonth: "July 2026",
    calendarHighlighted: [11,12,17,18,19,24],
    calendarToday: 14,
    aiCostToday: 18434,

    dataSources: {
      Today: { total: 4365, connected: 2876, syncing: 1489 },
      Week:  { total: 26890, connected: 18200, syncing: 8690 },
      Month: { total: 98230, connected: 71000, syncing: 27230 }
    },
    weeklyBars: {
      labels: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
      connected: [220,260,240,300,502,180,150],
      syncing:   [140,120,160,150,266,90,70]
    },

    topQueries: [
      { name: "Monthly Revenue by Region", tag: "Finance", runs: "39k", trend: "up" },
      { name: "Customer Churn Cohort", tag: "Growth", runs: "31k", trend: "up" },
      { name: "Warehouse Inventory Aging", tag: "Ops", runs: "27k", trend: "down" }
    ],

    userRoles: [
      { label: "Analysts", pct: 46, color: "var(--accent)" },
      { label: "Executives", pct: 32, color: "var(--accent2)" },
      { label: "Engineers", pct: 18, color: "var(--accent3)" },
      { label: "Other", pct: 4,  color: "var(--muted-2)" }
    ],

    regions: [
      { name: "United States", value: "43,987", flag: "🇺🇸" },
      { name: "Australia", value: "32,640", flag: "🇦🇺" },
      { name: "Germany", value: "20,950", flag: "🇩🇪" },
      { name: "Spain", value: "15,314", flag: "🇪🇸" },
      { name: "India", value: "11,204", flag: "🇮🇳" }
    ],
    totalImpressions: "231,841"
  },

  /* ---------- Analytics page ---------- */
  analytics: {
    kpis: [
      { label: "Active Datasets", value: "1,284", delta: 3.2 },
      { label: "Avg Query Latency", value: "412ms", delta: -8.4 },
      { label: "Pipeline Success Rate", value: "99.2%", delta: 0.6 },
      { label: "Monthly Compute Spend", value: "$18,434", delta: 5.1 }
    ],
    revenueByRegion: {
      labels: ["US","EU","APAC","LATAM","MEA"],
      values: [128000, 96500, 74200, 32100, 21400]
    },
    funnels: {
      labels: ["Ingested","Validated","Modeled","Published","Consumed"],
      values: [10000, 8700, 7600, 6900, 6100]
    },
    cohort: [
      [100,82,70,65,60,58],
      [100,78,66,60,55,50],
      [100,85,74,69,64,61],
      [100,80,68,62,57,53]
    ],
    tableRows: [
      { dataset: "sales_transactions", owner: "Finance", rows: "18.2M", freshness: "2m ago", status: "Healthy" },
      { dataset: "customer_events", owner: "Growth", rows: "94.7M", freshness: "5m ago", status: "Healthy" },
      { dataset: "warehouse_inventory", owner: "Ops", rows: "3.1M", freshness: "1h ago", status: "Delayed" },
      { dataset: "support_tickets", owner: "CS", rows: "1.4M", freshness: "12m ago", status: "Healthy" },
      { dataset: "marketing_spend", owner: "Marketing", rows: "620K", freshness: "3h ago", status: "Stale" },
      { dataset: "employee_headcount", owner: "People", rows: "48K", freshness: "1d ago", status: "Healthy" }
    ]
  },

  /* ---------- Copilot page ---------- */
  copilot: {
    suggestions: [
      "Show revenue by region for last quarter",
      "Which customers churned in the last 30 days?",
      "Top 5 products by margin this month",
      "Compare Q2 vs Q3 headcount cost"
    ],
    responses: [
      {
        match: ["revenue", "region"],
        sql: "SELECT region, SUM(amount) AS revenue\nFROM sales_transactions\nWHERE quarter = 'Q3-2026'\nGROUP BY region\nORDER BY revenue DESC;",
        summary: "Q3 revenue is led by the US at $128,000, followed by EU at $96,500. APAC is growing fastest at +18% quarter over quarter.",
        table: { headers: ["Region","Revenue"], rows: [["US","$128,000"],["EU","$96,500"],["APAC","$74,200"],["LATAM","$32,100"],["MEA","$21,400"]] }
      },
      {
        match: ["churn"],
        sql: "SELECT customer_id, last_active_at\nFROM customer_events\nWHERE last_active_at < NOW() - INTERVAL '30 days'\nAND status = 'active';",
        summary: "214 accounts crossed the 30-day inactivity threshold, concentrated in the SMB segment (61%) and the EU region (44%).",
        table: { headers: ["Segment","At-Risk Accounts"], rows: [["SMB","131"],["Mid-Market","58"],["Enterprise","25"]] }
      },
      {
        match: ["product", "margin"],
        sql: "SELECT product_name, (revenue - cost) / revenue AS margin\nFROM product_sales\nWHERE month = CURRENT_MONTH\nORDER BY margin DESC\nLIMIT 5;",
        summary: "The Analytics Pro plan carries the highest margin at 74%, followed by the Copilot Add-on at 69%.",
        table: { headers: ["Product","Margin"], rows: [["Analytics Pro","74%"],["Copilot Add-on","69%"],["Data Connectors","61%"],["Reports Suite","58%"],["Starter Plan","41%"]] }
      },
      {
        match: ["headcount", "q2", "q3"],
        sql: "SELECT quarter, SUM(cost) AS headcount_cost\nFROM employee_headcount\nWHERE quarter IN ('Q2-2026','Q3-2026')\nGROUP BY quarter;",
        summary: "Headcount cost rose 6.3% from Q2 to Q3, driven mainly by engineering hires in the data platform team.",
        table: { headers: ["Quarter","Headcount Cost"], rows: [["Q2-2026","$2.14M"],["Q3-2026","$2.28M"]] }
      }
    ],
    fallback: {
      sql: "-- Copilot generated a general query based on your question\nSELECT *\nFROM analytics_summary\nLIMIT 10;",
      summary: "Here's a general summary based on available datasets. Try mentioning a metric (revenue, churn, margin, headcount) for a more specific breakdown.",
      table: { headers: ["Metric","Value"], rows: [["Active Datasets","1,284"],["Avg Latency","412ms"],["Pipeline Success","99.2%"],["Compute Spend","$18,434"]] }
    }
  },

  /* ---------- Reports (Power BI style) page ---------- */
  reports: [
    { id: "r1", name: "Q3 Revenue Pulse", owner: "Finance", updated: "2m ago", type: "Power BI", views: 1284, chart: "line" },
    { id: "r2", name: "Customer Health Overview", owner: "Growth", updated: "38m ago", type: "Power BI", views: 962, chart: "bar" },
    { id: "r3", name: "Regional Performance Map", owner: "Sales", updated: "1h ago", type: "Power BI", views: 741, chart: "map" },
    { id: "r4", name: "Supply Chain Risk Board", owner: "Ops", updated: "3h ago", type: "SQL Copilot", views: 508, chart: "bar" },
    { id: "r5", name: "Marketing ROI Tracker", owner: "Marketing", updated: "5h ago", type: "Power BI", views: 433, chart: "line" },
    { id: "r6", name: "Headcount & Cost Model", owner: "People", updated: "Yesterday", type: "SQL Copilot", views: 296, chart: "bar" }
  ]
};
