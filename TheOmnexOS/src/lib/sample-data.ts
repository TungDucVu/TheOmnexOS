export interface WorkspaceRecord {
  id: string;
  user_id: string;
  name: string;
  tone_of_voice: string;
  created_at: string;
  updated_at?: string;
}

export interface KnowledgeRecord {
  id: string;
  workspace_id: string;
  title: string;
  content: string;
  source_type: "note" | "file" | "email";
  created_at: string;
}

export interface TaskRecord {
  id: string;
  workspace_id: string;
  title: string;
  due_date: string | null;
  priority: "low" | "medium" | "high";
  status: "todo" | "done";
  source_snippet: string | null;
  is_ai_suggested: boolean;
  created_at: string;
}

export const TONE_PRESETS = [
  "Direct, concise, solution-first",
  "Warm, casual, peer-to-peer",
  "Sharp, data-driven B2B sales",
  "Structured, bullet-first agency",
] as const;

export const SANDBOX_SCENARIOS = [
  {
    id: "agency",
    label: "Agency client email",
    workspaceName: "Agency — Q4 Campaign",
    tone: "Structured, bullet-first",
    rawInput:
      "Hi team, October remarketing CPA crept up. Please send a budget optimization plan by Thursday 3 PM. Also verify the new logo v2.4 is on the landing page banners before next week's launch.",
    summary:
      "Client needs a remarketing CPA plan by Thursday 3 PM and logo v2.4 verified on banners before launch.",
    extractedTasks: [
      {
        title: "Send remarketing CPA optimization plan",
        dueDate: "Thu, 15:00",
        priority: "high" as const,
        sourceSnippet:
          "Please send a budget optimization plan by Thursday 3 PM.",
      },
      {
        title: "Verify logo v2.4 on landing page banners",
        dueDate: "Before next week",
        priority: "medium" as const,
        sourceSnippet:
          "verify the new logo v2.4 is on the landing page banners",
      },
    ],
  },
  {
    id: "sales",
    label: "B2B sales call notes",
    workspaceName: "Sales — Acme Corp",
    tone: "Sharp, data-driven",
    rawInput:
      "Demo went well. Clara (Ops Manager) wants the 25-seat Team quote with security terms by tomorrow afternoon. David (CTO) asked for our PostgreSQL RLS architecture doc before Monday.",
    summary:
      "Acme Corp wants a 25-seat quote by tomorrow afternoon and RLS architecture docs before Monday.",
    extractedTasks: [
      {
        title: "Send 25-seat Team quote and security terms to Clara",
        dueDate: "Tomorrow PM",
        priority: "high" as const,
        sourceSnippet:
          "wants the 25-seat Team quote with security terms by tomorrow afternoon.",
      },
      {
        title: "Share PostgreSQL RLS architecture doc with David (CTO)",
        dueDate: "Before Monday",
        priority: "high" as const,
        sourceSnippet:
          "asked for our PostgreSQL RLS architecture doc before Monday.",
      },
    ],
  },
] as const;

export interface PreviewGhostTask {
  id: string;
  title: string;
  due: string;
  priority: "high" | "medium" | "low";
}

export interface PreviewThread {
  id: string;
  code: string;
  title: string;
  sender: string;
  initials: string;
  time: string;
  unread: boolean;
  body: string;
  vaultDoc: string;
  vaultExcerpt: string;
  tasks: PreviewGhostTask[];
  aiDraft: string;
  activity: { text: string; time: string }[];
}

export interface PreviewVaultDoc {
  id: string;
  name: string;
  summary: string;
  content: string;
  updated: string;
}

export interface PreviewAppWorkspace {
  id: string;
  wsCode: string;
  name: string;
  shortName: string;
  tone: string;
  threads: PreviewThread[];
  docs: PreviewVaultDoc[];
}

export const PREVIEW_APP_WORKSPACES: PreviewAppWorkspace[] = [
  {
    id: "agency",
    wsCode: "ws_1111",
    name: "Agency — Nova",
    shortName: "Agency",
    tone: "Structured, bullet-first",
    docs: [
      {
        id: "doc-nv-1",
        name: "Q4_Campaign_Brief.md",
        summary: "Target CPA < $4 · Reports Thu 3 PM",
        content:
          "Q4 objective: +35% online orders with remarketing CPA under $4. Weekly performance recaps go out every Thursday at 3 PM. November budget cap is $14,000.",
        updated: "2d ago",
      },
      {
        id: "doc-nv-2",
        name: "Brand_Assets_v2.4.txt",
        summary: "Dark logo v2.4 · 9:16 & 16:9 specs",
        content:
          "All Q4 landing page banners and social video cuts must use logo v2.4 (dark lockup). Deliver 9:16 vertical and 16:9 horizontal masters via shared Drive.",
        updated: "5d ago",
      },
    ],
    threads: [
      {
        id: "nv-104",
        code: "NV-104",
        title: "Remarketing CPA spike",
        sender: "Marcus",
        initials: "M",
        time: "5m",
        unread: true,
        body: "October remarketing CPA climbed 18%. Send a budget reallocation plan by Thursday 3 PM, and confirm logo v2.4 is on the landing page banners before next week's launch.",
        vaultDoc: "Q4_Campaign_Brief.md",
        vaultExcerpt: "Target CPA < $4 · Weekly report Thu 3 PM",
        tasks: [
          {
            id: "t-nv-1",
            title: "Send remarketing CPA plan",
            due: "Thu 15:00",
            priority: "high",
          },
          {
            id: "t-nv-2",
            title: "Verify logo v2.4 on banners",
            due: "Next week",
            priority: "medium",
          },
        ],
        aiDraft:
          "Hi Marcus — we'll send the remarketing CPA reallocation plan before Thursday 3 PM, targeting under $4 CPA per the Q4 brief. We're also verifying logo v2.4 across all landing page banners ahead of launch.",
        activity: [
          { text: "Ghost Task Detector scanned email from Marcus", time: "5m ago" },
          { text: "Brain Vault matched Q4_Campaign_Brief.md", time: "5m ago" },
        ],
      },
      {
        id: "nv-103",
        code: "NV-103",
        title: "Q4 creative sign-off",
        sender: "Elena",
        initials: "E",
        time: "18m",
        unread: true,
        body: "Hero video cut looks sharp. Please export the 9:16 social variants and share the Drive link before Friday noon.",
        vaultDoc: "Brand_Assets_v2.4.txt",
        vaultExcerpt: "Deliver 9:16 vertical cuts via shared Drive",
        tasks: [
          {
            id: "t-nv-3",
            title: "Export 9:16 social video cuts",
            due: "Fri 12:00",
            priority: "medium",
          },
        ],
        aiDraft:
          "Thanks Elena — exporting the 9:16 social variants with logo v2.4 now. We'll drop the Drive link before Friday noon.",
        activity: [
          { text: "Ghost Task Detector scanned thread from Elena", time: "18m ago" },
          { text: "Brain Vault matched Brand_Assets_v2.4.txt", time: "18m ago" },
        ],
      },
      {
        id: "nv-102",
        code: "NV-102",
        title: "Weekly sync recap",
        sender: "Nova Team",
        initials: "N",
        time: "2h",
        unread: false,
        body: "Agreed to pause broad search ad group and shift $1.2k into retargeting for November.",
        vaultDoc: "Q4_Campaign_Brief.md",
        vaultExcerpt: "November budget cap $14,000",
        tasks: [
          {
            id: "t-nv-4",
            title: "Shift $1.2k budget to retargeting",
            due: "Mon 10:00",
            priority: "low",
          },
        ],
        aiDraft:
          "Logged and scheduled. Broad search is paused and $1.2k shifts into retargeting Monday morning within the $14k cap.",
        activity: [
          { text: "Ghost Task Detector parsed meeting notes", time: "2h ago" },
        ],
      },
    ],
  },
  {
    id: "sales",
    wsCode: "ws_2222",
    name: "Sales — Acme Corp",
    shortName: "Sales",
    tone: "Sharp, data-driven",
    docs: [
      {
        id: "doc-ac-1",
        name: "Team_Pricing_2026.txt",
        summary: "25+ seats · Zero model training",
        content:
          "Team plan starts at 25 seats with PostgreSQL RLS tenant isolation, zero training on customer data, and a 14-day guided pilot.",
        updated: "1d ago",
      },
      {
        id: "doc-ac-2",
        name: "Self_Host_Guide.md",
        summary: "Standalone Docker · EU VPC ready",
        content:
          "Deploy TheOmnexOS via standalone Docker image on any private VPC or on-premise cluster with your own PostgreSQL instance.",
        updated: "4d ago",
      },
    ],
    threads: [
      {
        id: "ac-208",
        code: "AC-208",
        title: "25-seat Team quote & RLS doc",
        sender: "Clara",
        initials: "C",
        time: "8m",
        unread: true,
        body: "Demo landed well. Please send the 25-seat Team quote with security terms by tomorrow afternoon. David (CTO) also wants the PostgreSQL RLS architecture doc before Monday.",
        vaultDoc: "Team_Pricing_2026.txt",
        vaultExcerpt: "25+ seats · PostgreSQL RLS · Zero training",
        tasks: [
          {
            id: "t-ac-1",
            title: "Send 25-seat Team quote to Clara",
            due: "Tomorrow PM",
            priority: "high",
          },
          {
            id: "t-ac-2",
            title: "Share RLS architecture doc with David",
            due: "Before Mon",
            priority: "high",
          },
        ],
        aiDraft:
          "Hi Clara — attaching the 25-seat Team quote with our zero-training security addendum. I'll send David the PostgreSQL RLS isolation brief before Monday.",
        activity: [
          { text: "Ghost Task Detector scanned call notes", time: "8m ago" },
          { text: "Brain Vault matched Team_Pricing_2026.txt", time: "8m ago" },
        ],
      },
      {
        id: "ac-207",
        code: "AC-207",
        title: "EU VPC self-hosting specs",
        sender: "David",
        initials: "D",
        time: "1h",
        unread: true,
        body: "Can we deploy on our own EU VPC with standalone Docker? Send deployment specs for our infra review.",
        vaultDoc: "Self_Host_Guide.md",
        vaultExcerpt: "Standalone Docker image for private VPC",
        tasks: [
          {
            id: "t-ac-3",
            title: "Send Docker & EU VPC deployment specs",
            due: "Wed 17:00",
            priority: "medium",
          },
        ],
        aiDraft:
          "Hi David — yes, TheOmnexOS ships as a standalone Docker image for your EU VPC. Sending the deployment spec and RLS checklist now.",
        activity: [
          { text: "Ghost Task Detector scanned email from David", time: "1h ago" },
          { text: "Brain Vault matched Self_Host_Guide.md", time: "1h ago" },
        ],
      },
      {
        id: "ac-206",
        code: "AC-206",
        title: "Pilot kickoff schedule",
        sender: "Clara",
        initials: "C",
        time: "4h",
        unread: false,
        body: "Targeting a 2-week pilot with 6 ops leads starting Nov 3.",
        vaultDoc: "Team_Pricing_2026.txt",
        vaultExcerpt: "14-day guided pilot included",
        tasks: [
          {
            id: "t-ac-4",
            title: "Provision 6 pilot workspaces for Nov 3",
            due: "Nov 2",
            priority: "low",
          },
        ],
        aiDraft:
          "Confirmed — we'll provision 6 isolated pilot seats ahead of Nov 3 and share onboarding links.",
        activity: [
          { text: "Ghost Task Detector scanned email from Clara", time: "4h ago" },
        ],
      },
    ],
  },
  {
    id: "solo",
    wsCode: "ws_3333",
    name: "Solo — Consulting",
    shortName: "Solo",
    tone: "Direct, concise",
    docs: [
      {
        id: "doc-sl-1",
        name: "Engagement_Rules.md",
        summary: "4h reply SLA · Fixed-scope sprints",
        content:
          "Reply within 4 business hours. Confirm any out-of-scope request as a separate add-on task before starting implementation.",
        updated: "3d ago",
      },
    ],
    threads: [
      {
        id: "sl-019",
        code: "SL-019",
        title: "Next.js caching audit memo",
        sender: "Liam",
        initials: "L",
        time: "14m",
        unread: true,
        body: "Can you review our Next.js App Router caching and send a 1-page findings memo by Wednesday?",
        vaultDoc: "Engagement_Rules.md",
        vaultExcerpt: "Fixed-scope sprint · 4h reply SLA",
        tasks: [
          {
            id: "t-sl-1",
            title: "Deliver Next.js caching audit memo",
            due: "Wed 18:00",
            priority: "high",
          },
        ],
        aiDraft:
          "Hi Liam — confirmed. I'll audit the App Router caching layer and send the 1-page findings memo by Wednesday 6 PM.",
        activity: [
          { text: "Ghost Task Detector scanned email from Liam", time: "14m ago" },
          { text: "Brain Vault matched Engagement_Rules.md", time: "14m ago" },
        ],
      },
      {
        id: "sl-018",
        code: "SL-018",
        title: "Out-of-scope OAuth swap",
        sender: "Maya",
        initials: "M",
        time: "3h",
        unread: false,
        body: "While you're in the repo, could we also swap our OAuth provider to Supabase?",
        vaultDoc: "Engagement_Rules.md",
        vaultExcerpt: "Confirm out-of-scope requests as add-on",
        tasks: [
          {
            id: "t-sl-2",
            title: "Send add-on estimate for OAuth swap",
            due: "Thu 12:00",
            priority: "medium",
          },
        ],
        aiDraft:
          "Happy to handle the Supabase OAuth swap. Since it's outside this sprint, I'll send a quick add-on estimate today.",
        activity: [
          { text: "Ghost Task Detector flagged scope addition", time: "3h ago" },
        ],
      },
    ],
  },
];

export const PREVIEW_WORKSPACES: WorkspaceRecord[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    user_id: "00000000-0000-4000-8000-000000000001",
    name: "Agency — Nova",
    tone_of_voice: "Structured, bullet-first agency",
    created_at: new Date().toISOString(),
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    user_id: "00000000-0000-4000-8000-000000000001",
    name: "Sales — Q4 Pipeline",
    tone_of_voice: "Sharp, data-driven B2B sales",
    created_at: new Date().toISOString(),
  },
];

export const PREVIEW_KNOWLEDGE: KnowledgeRecord[] = [
  {
    id: "aaaa1111-1111-4111-8111-111111111111",
    workspace_id: "11111111-1111-4111-8111-111111111111",
    title: "Q4 Campaign Brief — Nova Retail",
    content:
      "Q4 goal: +35% online orders with CPA under $4. Brand assets use logo v2.4 (dark). Weekly performance reports go out Thursdays at 3 PM.",
    source_type: "note",
    created_at: new Date().toISOString(),
  },
  {
    id: "aaaa2222-2222-4222-8222-222222222222",
    workspace_id: "22222222-2222-4222-8222-222222222222",
    title: "Team Plan Pricing & Security",
    content:
      "Team plan starts at 25 seats. Includes PostgreSQL RLS workspace isolation and zero training on customer data.",
    source_type: "note",
    created_at: new Date().toISOString(),
  },
];

export const PREVIEW_TASKS: TaskRecord[] = [
  {
    id: "bbbb1111-1111-4111-8111-111111111111",
    workspace_id: "11111111-1111-4111-8111-111111111111",
    title: "Send remarketing CPA plan to Nova Retail",
    due_date: "Thu, 15:00",
    priority: "high",
    status: "todo",
    source_snippet: "Please send a budget optimization plan by Thursday 3 PM.",
    is_ai_suggested: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "bbbb2222-2222-4222-8222-222222222222",
    workspace_id: "22222222-2222-4222-8222-222222222222",
    title: "Send 25-seat Team quote and RLS doc",
    due_date: "Tomorrow PM",
    priority: "high",
    status: "todo",
    source_snippet: "wants the 25-seat Team quote with security terms by tomorrow afternoon.",
    is_ai_suggested: true,
    created_at: new Date().toISOString(),
  },
];
