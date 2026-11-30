import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for TheOmnexOS by The Omnex Labs, including Google OAuth Limited Use compliance, private workspaces, Microsoft Clarity, and AI processing.",
};

const TOC_ITEMS = [
  { id: "section-1", num: "1", title: "What Information Do We Collect?" },
  { id: "section-2", num: "2", title: "How Do We Process Your Information?" },
  {
    id: "section-3",
    num: "3",
    title: "What Legal Bases Do We Rely On to Process Your Personal Information?",
  },
  {
    id: "section-4",
    num: "4",
    title: "When and With Whom Do We Share Your Personal Information?",
  },
  {
    id: "section-5",
    num: "5",
    title: "Do We Use Cookies and Other Tracking Technologies?",
  },
  {
    id: "section-6",
    num: "6",
    title: "Do We Offer Artificial Intelligence-Based Products?",
  },
  { id: "section-7", num: "7", title: "How Do We Handle Your Social Logins?" },
  {
    id: "section-8",
    num: "8",
    title: "Is Your Information Transferred Internationally?",
  },
  { id: "section-9", num: "9", title: "How Long Do We Keep Your Information?" },
  { id: "section-10", num: "10", title: "How Do We Keep Your Information Safe?" },
  { id: "section-11", num: "11", title: "Do We Collect Information From Minors?" },
  { id: "section-12", num: "12", title: "What Are Your Privacy Rights?" },
  { id: "section-13", num: "13", title: "Controls for Do-Not-Track Features" },
  {
    id: "section-14",
    num: "14",
    title: "Do United States Residents Have Specific Privacy Rights?",
  },
  {
    id: "section-15",
    num: "15",
    title: "How We Handle Your AI Context and Private Data",
  },
  {
    id: "section-16",
    num: "16",
    title: "Third-Party AI Processing and Google API Compliance",
  },
  { id: "section-17", num: "17", title: "Do We Make Updates to This Notice?" },
  {
    id: "section-18",
    num: "18",
    title: "How Can You Contact Us About This Notice?",
  },
  {
    id: "section-19",
    num: "19",
    title: "How Can You Review, Update, or Delete the Data We Collect From You?",
  },
] as const;

const US_PRIVACY_CATEGORIES = [
  {
    category: "A. Identifiers",
    examples:
      "Name, email address, username, account identifier, and basic online identifiers such as IP address",
    collected: "Yes",
  },
  {
    category:
      "B. Personal information as defined in the California Customer Records statute",
    examples:
      "Name, email address, account details, and billing/customer-record information",
    collected: "Yes",
  },
  {
    category:
      "C. Protected classification characteristics under state or federal law",
    examples:
      "Characteristics such as race, ethnicity, gender, age, or marital status",
    collected: "No",
  },
  {
    category: "D. Commercial information",
    examples:
      "Purchase, subscription, transaction, and billing/payment records (planned for future paid plans; not collected during current free MVP)",
    collected: "No (planned for future paid plans)",
  },
  {
    category: "E. Biometric information",
    examples:
      "Fingerprints, voiceprints, facial geometry, or other biometric identifiers",
    collected: "No",
  },
  {
    category: "F. Internet or other similar network activity",
    examples:
      "Service logs, diagnostic data, usage events, and interactions with the Services",
    collected: "Yes",
  },
  {
    category: "G. Geolocation data",
    examples: "Precise GPS or device-location data",
    collected: "No",
  },
  {
    category: "H. Audio, electronic, sensory, or similar information",
    examples: "Audio recordings, video recordings, or other sensory recordings",
    collected: "No",
  },
  {
    category: "I. Professional or employment-related information",
    examples:
      "Employment history, professional qualifications, and job-related information",
    collected: "No",
  },
  {
    category: "J. Education information",
    examples: "Student records or education history",
    collected: "No",
  },
  {
    category: "K. Inferences drawn from collected personal information",
    examples:
      "Profiles or summaries inferred from personal information to predict preferences or characteristics",
    collected: "No",
  },
  {
    category: "Sensitive personal information",
    examples: "Sensitive personal information as defined by applicable privacy laws",
    collected: "No",
  },
] as const;

const LINK_CLS =
  "text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          {/* Document Header */}
          <header className="border-b border-border pb-8">
            <p className="font-mono text-xs text-primary">Legal</p>
            <h1 className="mt-2 text-3xl font-medium tracking-[-0.02em] text-foreground sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Last updated November 30, 2026
            </p>
          </header>

          {/* Intro */}
          <section className="mt-10 space-y-4 text-[15px] leading-7 text-foreground/85">
            <p>
              This Privacy Notice for{" "}
              <strong className="font-medium text-foreground">
                The Omnex Labs (in formation)
              </strong>{" "}
              (doing business as{" "}
              <strong className="font-medium text-foreground">TheOmnexOS</strong>
              ) (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;)
              describes how and why we might access, collect, store, use, and/or
              share (&ldquo;process&rdquo;) your personal information when you
              use our services (&ldquo;Services&rdquo;), including when you:
            </p>
            <ul className="list-disc space-y-1.5 pl-6">
              <li>
                Visit our website at{" "}
                <a href="https://theomnexlabs.com" className={LINK_CLS}>
                  https://theomnexlabs.com
                </a>{" "}
                or any website of ours that links to this Privacy Notice.
              </li>
              <li>
                Use{" "}
                <strong className="font-medium text-foreground">
                  TheOmnexOS
                </strong>
                , an AI operating system and brain for fast decisions.
              </li>
              <li>
                Engage with us in other related ways, including marketing or
                events.
              </li>
            </ul>
            <p>
              <strong className="font-medium text-foreground">
                Questions or concerns?
              </strong>{" "}
              If you do not agree with our policies and practices, please do not
              use our Services. For questions or concerns, contact{" "}
              <a href="mailto:legal@theomnexlabs.com" className={LINK_CLS}>
                legal@theomnexlabs.com
              </a>
              .
            </p>
          </section>

          {/* Summary of Key Points */}
          <section className="mt-8 rounded-lg border border-border bg-card/20 p-5 sm:p-6">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Summary of Key Points
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-foreground/85">
              <li>
                <strong className="font-medium text-foreground">
                  Personal information processed:
                </strong>{" "}
                Depends on how you interact with us and the Services, the
                choices you make, and the products and features you use.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Sensitive personal information:
                </strong>{" "}
                We do not knowingly collect or process sensitive personal
                information.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Information from third parties:
                </strong>{" "}
                We do not collect information from third-party data brokers;
                basic profile details are received from Google only if you sign
                in with Google OAuth.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  How information is processed:
                </strong>{" "}
                To provide, improve, and administer our Services; communicate
                with you; support security and fraud prevention; comply with
                law; and other purposes with your consent.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Sharing:
                </strong>{" "}
                We may share information in specific situations and with
                specific categories of third-party service providers.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Security:
                </strong>{" "}
                We use organizational and technical safeguards (including
                PostgreSQL Row Level Security), though no electronic
                transmission or storage is 100% secure.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Privacy rights:
                </strong>{" "}
                Rights depend on your geographical location and applicable
                privacy law. Email{" "}
                <a href="mailto:legal@theomnexlabs.com" className={LINK_CLS}>
                  legal@theomnexlabs.com
                </a>{" "}
                to exercise them.
              </li>
            </ul>
          </section>

          {/* Table of Contents */}
          <nav
            aria-label="Table of Contents"
            className="mt-8 rounded-lg border border-border bg-card/30 p-5 sm:p-6"
          >
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Table of Contents
            </h2>
            <ol className="mt-4 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
              {TOC_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="inline-flex gap-2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span className="w-5 shrink-0 font-mono text-xs text-muted-foreground/70">
                      {item.num}.
                    </span>
                    <span>{item.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Policy Sections */}
          <div className="mt-12 space-y-12 text-[15px] leading-7 text-foreground/85">
            <section
              id="section-1"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                1. What Information Do We Collect?
              </h2>
              <h3 className="pt-1 text-base font-medium text-foreground">
                Personal information you disclose to us
              </h3>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We collect personal information that you provide to us.
              </p>
              <p>
                We collect personal information that you voluntarily provide
                when you register on the Services, express an interest in
                obtaining information about us or our products and Services,
                participate in activities on the Services, or otherwise contact
                us.
              </p>
              <p>
                The personal information we collect depends on the context of
                your interactions with us and the Services, the choices you
                make, and the products and features you use. It may include:
              </p>
              <ul className="list-disc space-y-1 pl-6">
                <li>Names</li>
                <li>Email addresses</li>
                <li>Job titles</li>
                <li>Usernames</li>
                <li>Contact preferences</li>
                <li>Contact or authentication data</li>
                <li>
                  Billing addresses (if and when paid plans are introduced in
                  the future)
                </li>
                <li>
                  Payment method details (processed by third-party payment
                  processors if and when paid plans are introduced in the
                  future)
                </li>
              </ul>
              <p>
                <strong className="font-medium text-foreground">
                  Sensitive information.
                </strong>{" "}
                We do not knowingly collect or process sensitive personal
                information.
              </p>
              <p>
                <strong className="font-medium text-foreground">
                  Payment data.
                </strong>{" "}
                The Services are currently provided as an early-stage Minimum
                Viable Product (MVP) without active paid billing. If and when
                paid subscription plans launch in the future and you choose to
                make a purchase, payment data will be handled and stored
                directly by third-party payment processors (such as PayPal or
                Stripe). Their privacy notices are available at{" "}
                <a
                  href="https://www.paypal.com/us/legalhub/privacy-full"
                  target="_blank"
                  rel="noreferrer"
                  className={LINK_CLS}
                >
                  PayPal
                </a>{" "}
                and{" "}
                <a
                  href="https://stripe.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className={LINK_CLS}
                >
                  Stripe
                </a>
                .
              </p>
              <p>
                <strong className="font-medium text-foreground">
                  Social media login data.
                </strong>{" "}
                We offer sign-in through Google OAuth. If you choose this
                option, we receive only your name, email address, and profile
                picture (avatar) from Google, as described in{" "}
                <a href="#section-7" className={LINK_CLS}>
                  Section 7
                </a>
                .
              </p>
              <p>
                All personal information you provide must be true, complete, and
                accurate, and you must notify us of any changes.
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Information automatically collected
              </h3>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                Some information, such as your Internet Protocol (IP) address
                and/or browser and device characteristics, is collected
                automatically when you visit our Services.
              </p>
              <p>
                We automatically collect certain information when you visit,
                use, or navigate the Services. This information does not reveal
                your specific identity (like your name or contact information)
                but may include device and usage information, such as IP
                address, browser and device characteristics, operating system,
                language preferences, referring URLs, device name, country,
                location, information about how and when you use our Services,
                and other technical information. This information is primarily
                needed to maintain the security and operation of our Services
                and for internal analytics and reporting.
              </p>
              <p>
                Like many businesses, we also collect information through
                cookies and similar technologies. This includes:
              </p>
              <ul className="list-disc space-y-2 pl-6">
                <li>
                  <strong className="font-medium text-foreground">
                    Log and Usage Data.
                  </strong>{" "}
                  Service-related, diagnostic, usage, and performance
                  information automatically collected by our servers and
                  recorded in log files. Depending on how you interact with us,
                  this may include IP address, device information, browser type
                  and settings, date/time stamps, pages and files viewed,
                  searches, features used, and device event information such as
                  system activity, error reports, and hardware settings.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    Device Data.
                  </strong>{" "}
                  Information about your computer, phone, tablet, or other
                  device used to access the Services. Depending on the device,
                  this may include IP address (or proxy server), device and
                  application identification numbers, browser type, hardware
                  model, Internet service provider and/or mobile carrier,
                  operating system, and system configuration information.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    Location Data.
                  </strong>{" "}
                  The Services are not designed to collect precise GPS or
                  device-location data.
                </li>
              </ul>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Google API
              </h3>
              <p>
                Our use of information received from Google APIs will adhere to
                the{" "}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  target="_blank"
                  rel="noreferrer"
                  className={LINK_CLS}
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements.
              </p>
            </section>

            <section
              id="section-2"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                2. How Do We Process Your Information?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We process your information to provide, improve, and administer
                our Services, communicate with you, for security and fraud
                prevention, and to comply with law. We may also process your
                information for other purposes with your consent.
              </p>
              <ul className="list-disc space-y-2 pl-6">
                <li>
                  <strong className="font-medium text-foreground">
                    To facilitate account creation and authentication and
                    otherwise manage user accounts.
                  </strong>{" "}
                  So you can create and log in to your account and keep it in
                  working order.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    To deliver and facilitate delivery of services to the user.
                  </strong>{" "}
                  To provide the requested service.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    To respond to user inquiries/offer support to users.
                  </strong>{" "}
                  To respond to inquiries and solve potential issues with the
                  requested service.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    To send administrative information to you.
                  </strong>{" "}
                  To send details about products and services, changes to terms
                  and policies, and similar information.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    To fulfill and manage your orders.
                  </strong>{" "}
                  To fulfill and manage orders, payments, returns, and exchanges
                  made through the Services.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    To request feedback.
                  </strong>{" "}
                  To request feedback and contact you about your use of our
                  Services.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    To protect our Services.
                  </strong>{" "}
                  As part of efforts to keep Services safe and secure, including
                  fraud monitoring and prevention.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    To identify usage trends.
                  </strong>{" "}
                  To understand how our Services are used so we can improve
                  them.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    To save or protect an individual&apos;s vital interest.
                  </strong>{" "}
                  When necessary to save or protect an individual&apos;s vital
                  interest, such as to prevent harm.
                </li>
              </ul>
            </section>

            <section
              id="section-3"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                3. What Legal Bases Do We Rely On to Process Your Personal
                Information?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We only process your personal information when we believe it is
                necessary and we have a valid legal reason (i.e., legal basis)
                to do so under applicable law, such as with your consent, to
                comply with laws, to provide services or fulfill contractual
                obligations, to protect your rights, or to fulfill legitimate
                business interests.
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                If you are located in the EU or UK
              </h3>
              <p>
                The General Data Protection Regulation (GDPR) and UK GDPR
                require us to explain the valid legal bases we rely on to
                process your personal information. We may rely on:
              </p>
              <ul className="list-disc space-y-2 pl-6">
                <li>
                  <strong className="font-medium text-foreground">Consent.</strong>{" "}
                  We may process information if you have given permission
                  (consent) to use it for a specific purpose. You can withdraw
                  consent at any time.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    Performance of a Contract.
                  </strong>{" "}
                  We may process information when necessary to fulfill
                  contractual obligations to you, including providing our
                  Services or taking steps at your request before entering into
                  a contract.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    Legitimate Interests.
                  </strong>{" "}
                  We may process information when reasonably necessary to
                  achieve legitimate business interests and those interests do
                  not outweigh your interests and fundamental rights and
                  freedoms, including analyzing Service usage, diagnosing
                  problems and preventing fraud, and improving user experience.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    Legal Obligations.
                  </strong>{" "}
                  We may process information when necessary to comply with legal
                  obligations, such as cooperating with law enforcement or a
                  regulatory agency, exercising or defending legal rights, or
                  disclosing information as evidence in litigation.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    Vital Interests.
                  </strong>{" "}
                  We may process information when necessary to protect your
                  vital interests or those of a third party, such as potential
                  threats to any person&apos;s safety.
                </li>
              </ul>

              <h3 className="pt-2 text-base font-medium text-foreground">
                If you are located in Canada
              </h3>
              <p>
                We may process information if you have given specific permission
                (express consent) for a specific purpose, or where your
                permission can be inferred (implied consent). You can withdraw
                consent at any time. In exceptional cases permitted by Canadian
                law (such as fraud detection, legal subpoenas, business
                transactions, or approved de-identified research), processing
                may occur without consent where legally authorized.
              </p>
            </section>

            <section
              id="section-4"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                4. When and With Whom Do We Share Your Personal Information?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We may share your information in specific situations described
                in this section and/or with the following categories of third
                parties.
              </p>
              <h3 className="pt-1 text-base font-medium text-foreground">
                Vendors, Consultants, and Other Third-Party Service Providers
              </h3>
              <p>
                We may share data with third-party vendors, service providers,
                contractors, or agents (&ldquo;third parties&rdquo;) who perform
                services for us or on our behalf and require access to the
                information to do that work. Categories of third parties may
                include:
              </p>
              <ul className="list-disc space-y-1 pl-6">
                <li>Cloud Computing Services</li>
                <li>Data Analytics Services</li>
                <li>Data Storage Service Providers</li>
                <li>AI Platforms</li>
                <li>Payment Processors</li>
                <li>Performance Monitoring Tools</li>
                <li>User Account Registration &amp; Authentication Services</li>
                <li>Website Hosting Service Providers</li>
              </ul>
              <p>We may also share personal information in these situations:</p>
              <ul className="list-disc space-y-2 pl-6">
                <li>
                  <strong className="font-medium text-foreground">
                    Business Transfers.
                  </strong>{" "}
                  In connection with, or during negotiations of, any merger,
                  sale of company assets, financing, or acquisition of all or a
                  portion of our business by another company.
                </li>
                <li>
                  <strong className="font-medium text-foreground">
                    Affiliates.
                  </strong>{" "}
                  We may share information with affiliates and require them to
                  honor this Privacy Notice.
                </li>
              </ul>
            </section>

            <section
              id="section-5"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                5. Do We Use Cookies and Other Tracking Technologies?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We may use cookies and other tracking technologies to collect
                and store your information.
              </p>
              <p>
                We may use cookies and similar tracking technologies (like web
                beacons, pixels, and browser local storage) to gather
                information when you interact with our Services. Essential
                cookies and session tokens help maintain the security of our
                Services and your account (including Supabase authentication
                sessions), prevent crashes, fix bugs, save workspace
                preferences, and assist with core site functions.
              </p>
              <p>
                We also use{" "}
                <strong className="font-medium text-foreground">
                  Microsoft Clarity
                </strong>{" "}
                on our public marketing pages to understand how visitors
                interact with our website through behavioral metrics, heatmaps,
                and aggregated usage analytics so we can improve usability and
                performance. Microsoft Clarity&apos;s data practices are
                governed by the{" "}
                <a
                  href="https://privacy.microsoft.com/privacystatement"
                  target="_blank"
                  rel="noreferrer"
                  className={LINK_CLS}
                >
                  Microsoft Privacy Statement
                </a>
                .
              </p>
              <p>
                We do not currently use targeted advertising technologies or
                Google Analytics on the Services, and we do not sell personal
                information. If our use of cookies or tracking technologies
                changes, we will update this Privacy Notice and, where required,
                provide appropriate choices or obtain consent.
              </p>
              <p>
                Most web browsers allow you to manage, block, or delete cookies
                through browser settings. Disabling essential authentication
                cookies may prevent you from signing in to your workspace.
              </p>
            </section>

            <section
              id="section-6"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                6. Do We Offer Artificial Intelligence-Based Products?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We offer products, features, or tools powered by artificial
                intelligence, machine learning, or similar technologies.
              </p>
              <h3 className="pt-1 text-base font-medium text-foreground">
                Use of AI Technologies
              </h3>
              <p>
                We provide AI Products through third-party AI service providers
                (&ldquo;AI Service Providers&rdquo;), currently{" "}
                <strong className="font-medium text-foreground">
                  Google&apos;s Gemini API
                </strong>{" "}
                (on its Free Tier during the MVP stage). As outlined in this
                Privacy Notice, the inputs you submit to AI features (such as
                captured threads, notes, and drafting instructions) and
                resulting outputs are transmitted to and processed by these AI
                Service Providers to enable your use of the AI Products for
                purposes outlined in{" "}
                <a href="#section-3" className={LINK_CLS}>
                  Section 3
                </a>
                . You must not use AI Products in any way that violates the
                terms or policies of any AI Service Provider.
              </p>
              <h3 className="pt-1 text-base font-medium text-foreground">
                Our AI Products
              </h3>
              <ul className="list-disc space-y-1 pl-6">
                <li>Ghost Task detection and structured action extraction</li>
                <li>Workspace-grounded AI reply drafting</li>
                <li>Natural language processing and text analysis</li>
                <li>AI insights and productivity workflows</li>
              </ul>
              <h3 className="pt-1 text-base font-medium text-foreground">
                How We Process Your Data Using AI
              </h3>
              <p>
                All personal information and workspace context processed using
                our AI Products is handled in line with this Privacy Notice, our{" "}
                <Link href="/terms" className={LINK_CLS}>
                  Terms of Service
                </Link>
                , and our database-layer Multi-Workspace Isolation controls
                (PostgreSQL Row Level Security). See{" "}
                <a href="#section-15" className={LINK_CLS}>
                  Section 15
                </a>{" "}
                and{" "}
                <a href="#section-16" className={LINK_CLS}>
                  Section 16
                </a>{" "}
                for full details on MVP Free Tier AI processing.
              </p>
            </section>

            <section
              id="section-7"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                7. How Do We Handle Your Social Logins?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                If you choose to sign in to our Services using Google OAuth, we
                receive limited profile information from your Google account.
              </p>
              <p>
                When you choose Google sign-in, Google shares the profile
                information required to authenticate your account. This
                information is limited to:
              </p>
              <ul className="list-disc space-y-1 pl-6">
                <li>Your name</li>
                <li>Your email address</li>
                <li>Your profile picture (avatar)</li>
              </ul>
              <p>
                We do not request or collect your Google contacts, friends list,
                Google Drive files, Gmail contents, or other Google account data
                through the sign-in process.
              </p>
              <p>
                We use the information received from Google only to create or
                authenticate your account, display the relevant account profile
                details, provide the Services, and maintain account security. We
                do not use Google OAuth data for targeted advertising.
              </p>
              <p>
                Our use and transfer of information received from Google APIs
                will comply with the{" "}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  target="_blank"
                  rel="noreferrer"
                  className={LINK_CLS}
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements. You can manage or
                revoke the app&apos;s access through your Google Account
                security settings.
              </p>
            </section>

            <section
              id="section-8"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                8. Is Your Information Transferred Internationally?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We may transfer, store, and process your information in
                countries other than your own.
              </p>
              <p>
                Our cloud infrastructure and service providers operate in the
                United States and other jurisdictions. Regardless of your
                location, your information may be transferred to, stored by, and
                processed by us and our third-party service providers (see{" "}
                <a href="#section-4" className={LINK_CLS}>
                  Section 4
                </a>
                ) in the United States and other jurisdictions where our cloud
                infrastructure providers operate.
              </p>
              <p>
                If you are a resident of the European Economic Area (EEA),
                United Kingdom (UK), or Switzerland, we implement appropriate
                safeguards — including the European Commission&apos;s Standard
                Contractual Clauses where applicable — to protect personal
                information transferred internationally in accordance with
                applicable data protection laws.
              </p>
            </section>

            <section
              id="section-9"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                9. How Long Do We Keep Your Information?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We keep your information for as long as necessary to fulfill the
                purposes outlined in this Privacy Notice unless otherwise
                required by law.
              </p>
              <p>
                We will only keep personal information for as long as necessary
                for the purposes set out in this Privacy Notice, unless a longer
                retention period is required or permitted by law (such as tax,
                accounting, or other legal requirements). When we have no
                ongoing legitimate business need to process personal
                information, we will either delete or anonymize it, or securely
                isolate backup archives until deletion is possible.
              </p>
            </section>

            <section
              id="section-10"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                10. How Do We Keep Your Information Safe?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We use reasonable organizational, administrative, and technical
                safeguards designed to protect the personal information we
                process.
              </p>
              <p>
                We maintain safeguards intended to protect personal information
                against accidental or unlawful destruction, loss, alteration,
                unauthorized disclosure, or access. No method of transmitting
                information over the internet or storing information
                electronically is completely secure; accordingly, we cannot
                guarantee absolute security. If we become aware of a
                personal-data breach that we are legally required to report, we
                will provide notice to affected individuals and/or relevant
                authorities as required by applicable law.
              </p>
            </section>

            <section
              id="section-11"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                11. Do We Collect Information From Minors?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                We do not knowingly collect data from or market to anyone under
                18 years of age.
              </p>
              <p>
                We do not knowingly collect, solicit data from, or market to
                anyone under 18 years of age, nor do we knowingly sell such
                personal information. The Services are intended solely for
                adults aged 18 and older. By using the Services, you represent
                that you are at least 18 years of age. We do not permit
                individuals under 18 to create an account or use the Services.
              </p>
              <p>
                If we learn that personal information from a user under 18 has
                been collected, we will deactivate the account and take
                reasonable measures to promptly delete such data from our
                records. If you become aware of any data we may have collected
                from someone under 18, contact{" "}
                <a href="mailto:legal@theomnexlabs.com" className={LINK_CLS}>
                  legal@theomnexlabs.com
                </a>
                .
              </p>
            </section>

            <section
              id="section-12"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                12. What Are Your Privacy Rights?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                Depending on your state of residence in the US or in regions
                such as the EEA, UK, Switzerland, and Canada, you have rights
                that allow you greater access to and control over your personal
                information.
              </p>
              <p>
                Depending on applicable law, your rights may include the right
                to: (1) request access to and obtain a copy of your personal
                information; (2) request rectification or erasure; (3) restrict
                processing; (4) data portability; (5) object to processing or
                withdraw consent; and (6) not be subject solely to automated
                decision-making with legal or similarly significant effects.
              </p>
              <p>
                If you are located in the UK, you may submit a complaint to us
                at{" "}
                <a href="mailto:legal@theomnexlabs.com" className={LINK_CLS}>
                  legal@theomnexlabs.com
                </a>{" "}
                (we will acknowledge receipt within 30 days) or refer your
                complaint to the UK Information Commissioner&apos;s Office (ICO)
                at{" "}
                <a
                  href="https://ico.org.uk/make-a-complaint/"
                  target="_blank"
                  rel="noreferrer"
                  className={LINK_CLS}
                >
                  ico.org.uk/make-a-complaint
                </a>{" "}
                (tel: 0303 123 1113). EEA and Swiss residents may contact their
                local data protection authority or the Federal Data Protection
                and Information Commissioner.
              </p>
              <p>
                You may opt out of marketing communications at any time via the
                unsubscribe link in our emails or by contacting{" "}
                <a href="mailto:legal@theomnexlabs.com" className={LINK_CLS}>
                  legal@theomnexlabs.com
                </a>
                .
              </p>
            </section>

            <section
              id="section-13"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                13. Controls for Do-Not-Track Features
              </h2>
              <p>
                Most web browsers and some mobile operating systems include a
                Do-Not-Track (&ldquo;DNT&rdquo;) setting. Because no uniform
                technology standard for recognizing and implementing DNT signals
                has been finalized, we do not currently respond to DNT browser
                signals. If a standard is adopted that we must follow in the
                future, we will update this Privacy Notice accordingly.
              </p>
            </section>

            <section
              id="section-14"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                14. Do United States Residents Have Specific Privacy Rights?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                If you are a resident of California, Colorado, Connecticut,
                Delaware, Florida, Indiana, Iowa, Kentucky, Maryland, Minnesota,
                Montana, Nebraska, New Hampshire, New Jersey, Oregon, Rhode
                Island, Tennessee, Texas, Utah, or Virginia, you may have the
                right to access, correct, obtain a copy of, or delete your
                personal information, and to withdraw consent where applicable.
              </p>

              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full border-collapse text-left text-xs leading-5">
                  <thead>
                    <tr className="border-b border-border bg-card/40 text-foreground">
                      <th className="px-3.5 py-2.5 font-medium">Category</th>
                      <th className="px-3.5 py-2.5 font-medium">Examples</th>
                      <th className="px-3.5 py-2.5 text-right font-medium">
                        Collected
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70 text-muted-foreground">
                    {US_PRIVACY_CATEGORIES.map((row) => (
                      <tr key={row.category}>
                        <td className="px-3.5 py-2.5 align-top font-medium text-foreground/90">
                          {row.category}
                        </td>
                        <td className="px-3.5 py-2.5 align-top">
                          {row.examples}
                        </td>
                        <td className="px-3.5 py-2.5 text-right align-top font-mono text-[11px] text-foreground/85">
                          {row.collected}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p>
                See{" "}
                <a href="#section-1" className={LINK_CLS}>
                  Section 1 (&ldquo;What Information Do We Collect?&rdquo;)
                </a>{" "}
                for details on the sources of personal information we collect
                directly from you, through Google OAuth (when you choose Google
                sign-in), and automatically via service logs and analytics.
              </p>
            </section>

            <section
              id="section-15"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                15. How We Handle Your AI Context and Private Data
              </h2>
              <p>
                We process the information you submit to or create within your
                private workspaces (including captured emails, notes, Brain
                Vault documents, tasks, prompts, and generated outputs) to
                provide the requested features, maintain service functionality,
                enforce Multi-Workspace Isolation via PostgreSQL Row Level
                Security, protect the Services, troubleshoot issues, and improve
                reliability.
              </p>
              <p>
                The Omnex Labs does not sell your User Data and does not use
                your private User Data to train our own proprietary AI models.
              </p>
              <p>
                <strong className="font-medium text-foreground">
                  Current MVP AI Infrastructure Notice:
                </strong>{" "}
                During the current Minimum Viable Product (MVP) stage, AI
                features are powered by{" "}
                <strong className="font-medium text-foreground">
                  Google&apos;s Gemini API on its Free Tier
                </strong>
                . Under Google&apos;s Gemini API Free Tier terms, Google may
                review or use submitted prompts and outputs to improve
                Google&apos;s products and machine learning models. Accordingly,
                you should not submit highly sensitive, regulated, or strictly
                confidential information to AI-powered features during the MVP
                stage. Dedicated paid AI tiers with zero-training commitments
                are planned for future releases.
              </p>
              <p>
                We retain AI context, prompts, files, and outputs only for as
                long as reasonably necessary to provide the relevant feature,
                maintain security, meet legal obligations, resolve disputes, and
                enforce our agreements. Where deletion is requested and no legal
                or operational exception applies, we will take reasonable steps
                to delete the relevant information from active systems. Residual
                copies may remain in protected backups until overwritten or
                deleted in the ordinary course.
              </p>
            </section>

            <section
              id="section-16"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                16. Third-Party AI Processing and Google API Compliance
              </h2>
              <p>
                Some features of the Services rely on third-party infrastructure
                or AI service providers to process information and return
                requested results. When information is sent to such a provider,
                it is limited to what is reasonably necessary to operate the
                feature you requested.
              </p>
              <h3 className="pt-1 text-base font-medium text-foreground">
                Google OAuth
              </h3>
              <p>
                If you use Google OAuth to sign in, we receive only your name,
                email address, and profile picture (avatar) for account
                authentication and related account functions. We do not request
                Google contacts, friends lists, Gmail contents, Google Drive
                files, or unrelated Google account data through Google OAuth.
              </p>
              <p>
                Our access to and use of information received from Google APIs
                will comply with the{" "}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  target="_blank"
                  rel="noreferrer"
                  className={LINK_CLS}
                >
                  Google API Services User Data Policy
                </a>
                , including its Limited Use requirements. We do not use Google
                OAuth data for targeted advertising or sell it.
              </p>
              <h3 className="pt-1 text-base font-medium text-foreground">
                Third-party AI providers
              </h3>
              <p>
                When you use an AI-powered feature, the content needed to
                fulfill your request is processed by the applicable AI service
                provider. Do not submit sensitive or confidential information
                unless you are authorized to do so and understand the processing
                required by that feature.
              </p>
            </section>

            <section
              id="section-17"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                17. Do We Make Updates to This Notice?
              </h2>
              <p>
                <strong className="font-medium text-foreground">In short:</strong>{" "}
                Yes. We will update this Privacy Notice when necessary to remain
                accurate and comply with applicable requirements.
              </p>
              <p>
                The updated version will be indicated by a revised &ldquo;Last
                updated&rdquo; date at the top of this notice. If we make
                material changes, we may notify you by prominently posting a
                notice on the Services or by sending you a direct notification,
                where appropriate or required by law.
              </p>
            </section>

            <section
              id="section-18"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                18. How Can You Contact Us About This Notice?
              </h2>
              <p>
                If you have questions or comments about this notice, you may
                contact us at:
              </p>
              <address className="not-italic space-y-1 text-foreground/90">
                <p className="font-medium text-foreground">
                  The Omnex Labs (in formation), doing business as TheOmnexOS
                </p>
                <p>Delaware, United States</p>
                <p>
                  <strong className="font-medium text-foreground">Phone:</strong>{" "}
                  (+84) 799 989 677
                </p>
                <p>
                  <strong className="font-medium text-foreground">Email:</strong>{" "}
                  <a href="mailto:legal@theomnexlabs.com" className={LINK_CLS}>
                    legal@theomnexlabs.com
                  </a>
                </p>
                <p>
                  <strong className="font-medium text-foreground">
                    Website:
                  </strong>{" "}
                  <a href="https://theomnexlabs.com" className={LINK_CLS}>
                    https://theomnexlabs.com
                  </a>
                </p>
              </address>
            </section>

            <section
              id="section-19"
              className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8"
            >
              <h2 className="text-lg font-medium text-foreground">
                19. How Can You Review, Update, or Delete the Data We Collect
                From You?
              </h2>
              <p>
                To submit a privacy request (access, correction, deletion, or
                consent withdrawal), email{" "}
                <a href="mailto:legal@theomnexlabs.com" className={LINK_CLS}>
                  legal@theomnexlabs.com
                </a>{" "}
                with the subject line{" "}
                <strong className="font-medium text-foreground">
                  Privacy Request
                </strong>
                . Please describe the request and provide enough information for
                us to identify your account. We may verify your identity before
                acting on the request and will respond within the time limits
                required by applicable law.
              </p>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
