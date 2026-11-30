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

export interface GhostCandidateRecord {
  id: string;
  workspace_id: string;
  source_id: string | null;
  accepted_task_id: string | null;
  item_type: "task" | "follow_up" | "event" | "commitment";
  title: string;
  original_title: string;
  owner: string | null;
  due_date: string | null;
  raw_deadline_text: string | null;
  normalized_due_iso: string | null;
  deadline_certainty:
    | "explicit_datetime"
    | "date_only"
    | "relative"
    | "event_based"
    | "ambiguous"
    | "none";
  is_conditional: boolean;
  condition_trigger: string | null;
  confidence: "high" | "medium" | "needs_review";
  confidence_reason: string | null;
  evidence_verified: boolean;
  priority: "low" | "medium" | "high";
  source_snippet: string;
  original_snippet: string;
  review_status: "pending" | "accepted" | "dismissed";
  dismiss_reason: "not_a_task" | "already_done" | "duplicate" | "not_mine" | null;
  user_edited: boolean;
  fingerprint: string;
  created_at: string;
  updated_at: string;
}

export interface VaultRuleRecord {
  id: string;
  workspace_id: string;
  source_doc_id: string;
  rule_type:
    | "owner_routing"
    | "sop_trigger"
    | "sla_deadline"
    | "escalation_rule"
    | "response_policy"
    | "response_style"
    | "communication_guardrail";
  applies_to: string[];
  title: string;
  original_title: string;
  trigger_condition: string;
  expected_action: string;
  default_owner: string | null;
  default_owner_id: string | null;
  source_snippet: string;
  original_snippet: string;
  evidence_verified: boolean;
  review_status: "pending_review" | "approved" | "dismissed";
  is_active: boolean;
  is_stale: boolean;
  user_edited: boolean;
  source_content_hash: string;
  fingerprint: string;
  created_at: string;
  updated_at: string;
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
    workspaceName: "Agency: Q4 Campaign",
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
    workspaceName: "Sales: Acme Corp",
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
  dueType: "explicit" | "relative";
  priority: "high" | "medium" | "low";
  sourcePhrase: string;
  calendar: {
    startCol: number; // 1 = Mon .. 5 = Fri
    endCol: number;
    keywords: string;
    exactTime: string;
  };
}

export type DraftVoice = "direct" | "warm" | "executive";

export interface PreviewThread {
  id: string;
  code: string;
  title: string;
  sender: string;
  initials: string;
  time: string;
  unread: boolean;
  sourceChannel: {
    type: "email" | "slack" | "notes";
    label: string;
  };
  body: string;
  vaultDoc: string;
  vaultExcerpt: string;
  tasks: PreviewGhostTask[];
  roughDraft: string;
  aiDraft: string;
  voiceDrafts: Record<DraftVoice, string>;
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
    name: "Agency: Nova",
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
        sourceChannel: { type: "email", label: "Email · Inbox" },
        body: "October remarketing CPA climbed 18%. Send a budget reallocation plan by Thursday 3 PM, and confirm logo v2.4 is on the landing page banners before next week's launch.",
        vaultDoc: "Q4_Campaign_Brief.md",
        vaultExcerpt: "Target CPA < $4 · Weekly report Thu 3 PM",
        tasks: [
          {
            id: "t-nv-1",
            title: "Send remarketing CPA reallocation plan",
            due: "Due Thursday, 3 PM",
            dueType: "explicit",
            priority: "high",
            sourcePhrase: "Send a budget reallocation plan by Thursday 3 PM",
            calendar: {
              startCol: 1,
              endCol: 4,
              keywords: "CPA plan",
              exactTime: "Thu 15:00",
            },
          },
          {
            id: "t-nv-2",
            title: "Verify logo v2.4 on landing page banners",
            due: "Before launch",
            dueType: "relative",
            priority: "medium",
            sourcePhrase:
              "confirm logo v2.4 is on the landing page banners before next week's launch",
            calendar: {
              startCol: 1,
              endCol: 5,
              keywords: "Logo v2.4",
              exactTime: "Fri · Before launch",
            },
          },
        ],
        roughDraft:
          "hey Marcus, saw CPA went up, will send over a budget plan by Thu 3pm and double check logo v2.4 on the banners...",
        aiDraft:
          "Hi Marcus, we'll send the remarketing CPA reallocation plan before Thursday 3 PM, targeting under $4 CPA per the Q4 brief. We're also verifying logo v2.4 across all landing page banners ahead of launch.",
        voiceDrafts: {
          direct:
            "Hi Marcus, we'll send the remarketing CPA reallocation plan before Thursday 3 PM, targeting under $4 CPA per the Q4 brief. We're also verifying logo v2.4 across all landing page banners ahead of launch.",
          warm:
            "Hey Marcus, thanks for flagging the CPA bump! We're putting together the reallocation plan now and will get it to you before Thursday at 3 PM, keeping our under-$4 target in mind. We'll also double-check logo v2.4 on every launch banner.",
          executive:
            "Marcus: two updates per Q4_Campaign_Brief.md: (1) Remarketing CPA reallocation plan (<$4 target) will arrive by Thu 15:00. (2) Logo v2.4 banner verification is underway prior to next week's launch.",
        },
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
        sourceChannel: { type: "slack", label: "Slack · #nova-creative" },
        body: "Hero video cut looks sharp. Please export the 9:16 social variants and share the Drive link before Friday noon.",
        vaultDoc: "Brand_Assets_v2.4.txt",
        vaultExcerpt: "Deliver 9:16 vertical cuts via shared Drive",
        tasks: [
          {
            id: "t-nv-3",
            title: "Export 9:16 social video cuts & share Drive link",
            due: "Due Friday, 12 PM",
            dueType: "explicit",
            priority: "medium",
            sourcePhrase:
              "export the 9:16 social variants and share the Drive link before Friday noon",
            calendar: {
              startCol: 2,
              endCol: 5,
              keywords: "9:16 cuts",
              exactTime: "Fri 12:00",
            },
          },
        ],
        roughDraft:
          "hey Elena, glad u liked the cut, exporting the 9:16 clips now, will drop the link before Fri noon...",
        aiDraft:
          "Thanks Elena, exporting the 9:16 social variants with logo v2.4 now. We'll drop the Drive link before Friday noon.",
        voiceDrafts: {
          direct:
            "Thanks Elena, exporting the 9:16 social variants with logo v2.4 now. We'll drop the Drive link before Friday noon.",
          warm:
            "So glad the hero cut landed well, Elena! Exporting the 9:16 variants with logo v2.4 now, and I'll share the Drive folder link well before Friday noon.",
          executive:
            "Elena: confirmed. 9:16 social masters (logo v2.4 dark lockup) are rendering and will be delivered via shared Drive before Fri 12:00.",
        },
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
        sourceChannel: { type: "notes", label: "Meeting notes · Sync" },
        body: "Agreed to pause broad search ad group and shift $1.2k into retargeting for November.",
        vaultDoc: "Q4_Campaign_Brief.md",
        vaultExcerpt: "November budget cap $14,000",
        tasks: [
          {
            id: "t-nv-4",
            title: "Shift $1.2k budget from broad search to retargeting",
            due: "For November",
            dueType: "relative",
            priority: "low",
            sourcePhrase:
              "pause broad search ad group and shift $1.2k into retargeting for November",
            calendar: {
              startCol: 3,
              endCol: 5,
              keywords: "Shift $1.2k",
              exactTime: "Nov · Budget",
            },
          },
        ],
        roughDraft:
          "cool, paused broad search and moving the $1.2k into retargeting for Nov...",
        aiDraft:
          "Logged and scheduled. Broad search is paused and $1.2k shifts into retargeting Monday morning within the $14k cap.",
        voiceDrafts: {
          direct:
            "Logged and scheduled. Broad search is paused and $1.2k shifts into retargeting Monday morning within the $14k cap.",
          warm:
            "All set on our side: broad search is paused and we'll move the $1.2k over to retargeting for November, staying comfortably inside the $14k cap.",
          executive:
            "Action logged: broad search paused; $1.2k reallocated to November retargeting within the $14,000 monthly budget cap.",
        },
        activity: [
          { text: "Ghost Task Detector parsed meeting notes", time: "2h ago" },
        ],
      },
    ],
  },
  {
    id: "sales",
    wsCode: "ws_2222",
    name: "Sales: Acme Corp",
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
        sourceChannel: { type: "notes", label: "Demo call notes" },
        body: "Demo landed well. Please send the 25-seat Team quote with security terms by tomorrow afternoon. David (CTO) also wants the PostgreSQL RLS architecture doc before Monday.",
        vaultDoc: "Team_Pricing_2026.txt",
        vaultExcerpt: "25+ seats · PostgreSQL RLS · Zero training",
        tasks: [
          {
            id: "t-ac-1",
            title: "Send 25-seat Team quote & security terms to Clara",
            due: "Mon 27, 3:00 PM",
            dueType: "explicit",
            priority: "high",
            sourcePhrase:
              "send the 25-seat Team quote with security terms by tomorrow afternoon",
            calendar: {
              startCol: 1,
              endCol: 1,
              keywords: "25-seat quote",
              exactTime: "Mon 27, 3:00 PM",
            },
          },
          {
            id: "t-ac-2",
            title: "Share PostgreSQL RLS architecture doc with David",
            due: "Before Monday",
            dueType: "relative",
            priority: "high",
            sourcePhrase:
              "wants the PostgreSQL RLS architecture doc before Monday",
            calendar: {
              startCol: 1,
              endCol: 5,
              keywords: "RLS doc",
              exactTime: "Fri · Before Mon",
            },
          },
        ],
        roughDraft:
          "hey Clara, good chat earlier, will send the 25-seat quote tomorrow pm and get David the RLS doc before Mon...",
        aiDraft:
          "Hi Clara, attaching the 25-seat Team quote with our zero-training security addendum. I'll send David the PostgreSQL RLS isolation brief before Monday.",
        voiceDrafts: {
          direct:
            "Hi Clara, attaching the 25-seat Team quote with our zero-training security addendum. I'll send David the PostgreSQL RLS isolation brief before Monday.",
          warm:
            "Great speaking with you and David today, Clara! I'll have the 25-seat Team quote and security terms over to you by tomorrow afternoon, and I'll send David the RLS architecture doc ahead of Monday.",
          executive:
            "Clara: following up from today's demo: (1) 25-seat Team quote + zero-training addendum by tomorrow afternoon; (2) PostgreSQL RLS isolation architecture brief to David before Monday.",
        },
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
        sourceChannel: { type: "email", label: "Email · Security review" },
        body: "Can we deploy on our own EU VPC with standalone Docker? Send deployment specs for our infra review.",
        vaultDoc: "Self_Host_Guide.md",
        vaultExcerpt: "Standalone Docker image for private VPC",
        tasks: [
          {
            id: "t-ac-3",
            title: "Send Docker & EU VPC deployment specs",
            due: "For infra review",
            dueType: "relative",
            priority: "medium",
            sourcePhrase: "Send deployment specs for our infra review",
            calendar: {
              startCol: 2,
              endCol: 4,
              keywords: "EU VPC specs",
              exactTime: "Thu 17:00",
            },
          },
        ],
        roughDraft:
          "hey David, yep Docker works on EU VPC, sending over the specs for your infra review soon...",
        aiDraft:
          "Hi David, yes, TheOmnexOS ships as a standalone Docker image for your EU VPC. Sending the deployment spec and RLS checklist now.",
        voiceDrafts: {
          direct:
            "Hi David, yes, TheOmnexOS ships as a standalone Docker image for your EU VPC. Sending the deployment spec and RLS checklist now.",
          warm:
            "Hi David, yes, you can absolutely self-host in your EU VPC via standalone Docker! I'm sending over the deployment specs and PostgreSQL setup notes for your infra review.",
          executive:
            "David: confirmed. Standalone Docker deployment supports EU VPC hosting with your own PostgreSQL instance. Deployment specification attached for infra review.",
        },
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
        sourceChannel: { type: "email", label: "Email · Pilot thread" },
        body: "Targeting a 2-week pilot with 6 ops leads starting Nov 3.",
        vaultDoc: "Team_Pricing_2026.txt",
        vaultExcerpt: "14-day guided pilot included",
        tasks: [
          {
            id: "t-ac-4",
            title: "Provision 6 pilot workspaces for ops leads",
            due: "Mon 27, 11:00 AM",
            dueType: "explicit",
            priority: "low",
            sourcePhrase: "2-week pilot with 6 ops leads starting Nov 3",
            calendar: {
              startCol: 1,
              endCol: 1,
              keywords: "6 pilot seats",
              exactTime: "Mon 27, 11:00 AM",
            },
          },
        ],
        roughDraft:
          "sounds good, will set up the 6 pilot seats before Nov 3 and share links...",
        aiDraft:
          "Confirmed: we'll provision 6 isolated pilot seats ahead of Nov 3 and share onboarding links.",
        voiceDrafts: {
          direct:
            "Confirmed: we'll provision 6 isolated pilot seats ahead of Nov 3 and share onboarding links.",
          warm:
            "Excited to kick off the 2-week pilot on Nov 3! I'll get the 6 workspaces set up for your ops leads ahead of time and send over their invites.",
          executive:
            "Nov 3 pilot confirmed: 6 isolated seats for ops leads will be provisioned prior to kickoff under the 14-day guided pilot.",
        },
        activity: [
          { text: "Ghost Task Detector scanned email from Clara", time: "4h ago" },
        ],
      },
    ],
  },
  {
    id: "solo",
    wsCode: "ws_3333",
    name: "Solo: Consulting",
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
        sourceChannel: { type: "email", label: "Email · Client thread" },
        body: "Can you review our Next.js App Router caching and send a 1-page findings memo by Wednesday?",
        vaultDoc: "Engagement_Rules.md",
        vaultExcerpt: "Fixed-scope sprint · 4h reply SLA",
        tasks: [
          {
            id: "t-sl-1",
            title: "Deliver 1-page Next.js caching audit memo",
            due: "Due Wednesday",
            dueType: "explicit",
            priority: "high",
            sourcePhrase: "send a 1-page findings memo by Wednesday",
            calendar: {
              startCol: 1,
              endCol: 3,
              keywords: "Caching memo",
              exactTime: "Wed 18:00",
            },
          },
        ],
        roughDraft:
          "hey Liam, sure I can look at the caching setup and send a quick 1-pager by Wed...",
        aiDraft:
          "Hi Liam, confirmed. I'll audit the App Router caching layer and send the 1-page findings memo by Wednesday.",
        voiceDrafts: {
          direct:
            "Hi Liam, confirmed. I'll audit the App Router caching layer and send the 1-page findings memo by Wednesday.",
          warm:
            "Hey Liam, happy to take a look at the App Router caching setup! I'll put together a crisp 1-page findings memo and send it over by Wednesday.",
          executive:
            "Liam: scoped and confirmed. App Router caching audit will be delivered as a 1-page findings memo by Wednesday.",
        },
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
        sourceChannel: { type: "slack", label: "Slack · Direct message" },
        body: "While you're in the repo, could we also swap our OAuth provider to Supabase?",
        vaultDoc: "Engagement_Rules.md",
        vaultExcerpt: "Confirm out-of-scope requests as add-on",
        tasks: [
          {
            id: "t-sl-2",
            title: "Confirm add-on scope & estimate for OAuth swap",
            due: "Before starting",
            dueType: "relative",
            priority: "medium",
            sourcePhrase: "swap our OAuth provider to Supabase",
            calendar: {
              startCol: 2,
              endCol: 4,
              keywords: "OAuth estimate",
              exactTime: "Thu 12:00",
            },
          },
        ],
        roughDraft:
          "hey Maya, can do the OAuth swap but it's outside this sprint, will send a quick estimate today...",
        aiDraft:
          "Happy to handle the Supabase OAuth swap. Since it's outside this sprint, I'll send a quick add-on estimate today.",
        voiceDrafts: {
          direct:
            "Happy to handle the Supabase OAuth swap. Since it's outside this sprint, I'll send a quick add-on estimate today.",
          warm:
            "Hey Maya, I'd be glad to help migrate OAuth over to Supabase! Because it sits outside our current sprint scope, I'll send a quick add-on estimate so we can slot it in cleanly.",
          executive:
            "Maya: Supabase OAuth migration is outside current sprint scope per Engagement_Rules.md. Sending a fixed-scope add-on estimate for sign-off before implementation.",
        },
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
    name: "Agency: Nova",
    tone_of_voice: "Structured, bullet-first agency",
    created_at: new Date().toISOString(),
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    user_id: "00000000-0000-4000-8000-000000000001",
    name: "Sales: Q4 Pipeline",
    tone_of_voice: "Sharp, data-driven B2B sales",
    created_at: new Date().toISOString(),
  },
];

export const PREVIEW_KNOWLEDGE: KnowledgeRecord[] = [
  {
    id: "aaaa1111-1111-4111-8111-111111111111",
    workspace_id: "11111111-1111-4111-8111-111111111111",
    title: "Q4 Campaign Brief: Nova Retail",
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
