import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/marketing/site-chrome";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for TheOmnexOS by The Omnex Labs, including Google OAuth, private workspaces, and AI Services terms.",
};

const TOC_ITEMS = [
  { id: "section-1", num: "1", title: "Our Services" },
  { id: "section-2", num: "2", title: "Intellectual Property Rights" },
  { id: "section-3", num: "3", title: "User Representations" },
  { id: "section-4", num: "4", title: "User Registration" },
  { id: "section-5", num: "5", title: "Purchases and Payment" },
  { id: "section-6", num: "6", title: "Subscriptions" },
  { id: "section-7", num: "7", title: "Prohibited Activities" },
  { id: "section-8", num: "8", title: "User Generated Contributions" },
  { id: "section-9", num: "9", title: "Contribution License" },
  { id: "section-10", num: "10", title: "Third-Party Accounts (Google OAuth)" },
  { id: "section-11", num: "11", title: "Services Management" },
  { id: "section-12", num: "12", title: "Privacy Policy" },
  { id: "section-13", num: "13", title: "Term and Termination" },
  { id: "section-14", num: "14", title: "Modifications and Interruptions" },
  { id: "section-15", num: "15", title: "Governing Law" },
  { id: "section-16", num: "16", title: "Dispute Resolution" },
  { id: "section-17", num: "17", title: "Corrections" },
  { id: "section-18", num: "18", title: "Disclaimer" },
  { id: "section-19", num: "19", title: "Limitations of Liability" },
  { id: "section-20", num: "20", title: "Indemnification" },
  { id: "section-21", num: "21", title: "User Data" },
  { id: "section-22", num: "22", title: "Electronic Communications, Transactions, and Signatures" },
  { id: "section-23", num: "23", title: "California Users and Residents" },
  { id: "section-24", num: "24", title: "Miscellaneous" },
  { id: "section-25", num: "25", title: "Artificial Intelligence Services and User Data" },
  { id: "section-26", num: "26", title: "Contact Us" },
] as const;

export default function TermsPage() {
  return (
    <div className="flex min-h-full flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          {/* Document Header */}
          <header className="border-b border-border pb-8">
            <p className="font-mono text-xs text-primary">Legal</p>
            <h1 className="mt-2 text-3xl font-medium tracking-[-0.02em] text-foreground sm:text-4xl">
              Terms of Service
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Last updated November 29, 2026
            </p>
          </header>

          {/* Agreement Intro */}
          <section className="mt-10 space-y-4 text-[15px] leading-7 text-foreground/85">
            <h2 className="text-lg font-medium text-foreground">
              Agreement to Our Legal Terms
            </h2>
            <p>
              We are The Omnex Labs (in formation), doing business as TheOmnexOS
              (&ldquo;Company,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or
              &ldquo;our&rdquo;). The Omnex Labs is being formed in Delaware,
              United States.
            </p>
            <p>
              We operate the website{" "}
              <a
                href="https://theomnexlabs.com"
                className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
              >
                https://theomnexlabs.com
              </a>{" "}
              (the <strong className="font-medium text-foreground">&ldquo;Site&rdquo;</strong>), as well
              as any other related products and services that refer or link to
              these legal terms (the &ldquo;Legal Terms&rdquo;) (collectively,
              the &ldquo;Services&rdquo;).
            </p>
            <p className="text-muted-foreground">
              AI operating system &amp; brain for fast decisions.
            </p>
            <p>
              You can contact us by phone at (+84) 799 989 677 or by email at{" "}
              <a
                href="mailto:legal@theomnexlabs.com"
                className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
              >
                legal@theomnexlabs.com
              </a>
              . For postal correspondence, please contact us by email to request
              the current mailing address.
            </p>
            <p>
              These Legal Terms constitute a legally binding agreement made
              between you, whether personally or on behalf of an entity (
              <strong className="font-medium text-foreground">&ldquo;you&rdquo;</strong>), and The Omnex
              Labs (in formation), concerning your access to and use of the
              Services. You agree that by accessing the Services, you have read,
              understood, and agreed to be bound by all of these Legal Terms. IF
              YOU DO NOT AGREE WITH ALL OF THESE LEGAL TERMS, THEN YOU ARE
              EXPRESSLY PROHIBITED FROM USING THE SERVICES AND YOU MUST
              DISCONTINUE USE IMMEDIATELY.
            </p>
            <p>
              We will provide you with prior notice of any scheduled changes to
              the Services you are using. The modified Legal Terms will become
              effective upon posting or notifying you by{" "}
              <a
                href="mailto:legal@theomnexlabs.com"
                className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
              >
                legal@theomnexlabs.com
              </a>
              , as stated in the email message. By continuing to use the
              Services after the effective date of any changes, you agree to be
              bound by the modified terms.
            </p>
            <p>
              The Services are intended solely for individuals who are at least
              18 years of age. By accessing or using the Services, you represent
              and warrant that you are at least 18 years old. We do not permit
              individuals under the age of 18 to create an account or use the
              Services.
            </p>
            <p className="text-muted-foreground">
              We recommend that you print a copy of these Legal Terms for your
              records.
            </p>
          </section>

          {/* Table of Contents */}
          <nav
            aria-label="Table of Contents"
            className="mt-10 rounded-lg border border-border bg-card/30 p-5 sm:p-6"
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

          {/* Legal Sections */}
          <div className="mt-12 space-y-12 text-[15px] leading-7 text-foreground/85">
            <section id="section-1" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">1. Our Services</h2>
              <p>
                The information provided when using the Services is not intended
                for distribution to or use by any person or entity in any
                jurisdiction or country where such distribution or use would be
                contrary to law or regulation or which would subject us to any
                registration requirement within such jurisdiction or country.
                Accordingly, those persons who choose to access the Services
                from other locations do so on their own initiative and are
                solely responsible for compliance with local laws, if and to the
                extent local laws are applicable.
              </p>
              <p>
                The Services are not tailored to comply with industry-specific
                regulations (Health Insurance Portability and Accountability Act
                (HIPAA), Federal Information Security Management Act (FISMA),
                etc.), so if your interactions would be subjected to such laws,
                you may not use the Services. You may not use the Services in a
                way that would violate the Gramm-Leach-Bliley Act (GLBA).
              </p>
            </section>

            <section id="section-2" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                2. Intellectual Property Rights
              </h2>
              <h3 className="pt-2 text-base font-medium text-foreground">
                Our intellectual property
              </h3>
              <p>
                We are the owner or the licensee of all intellectual property
                rights in our Services, including all source code, databases,
                functionality, software, website designs, audio, video, text,
                photographs, and graphics in the Services (collectively, the
                &ldquo;Content&rdquo;), as well as the trademarks, service
                marks, and logos contained therein (the &ldquo;Marks&rdquo;).
              </p>
              <p>
                Our Content and Marks are protected by copyright and trademark
                laws (and various other intellectual property rights and unfair
                competition laws) and treaties in the United States and around
                the world.
              </p>
              <p>
                The Content and Marks are provided in or through the Services
                &ldquo;AS IS&rdquo; for your personal, non-commercial use or
                internal business purpose only.
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Your use of our Services
              </h3>
              <p>
                Subject to your compliance with these Legal Terms, including the
                &ldquo;Prohibited Activities&rdquo; section below, we grant you
                a non-exclusive, non-transferable, revocable license to:
              </p>
              <ul className="list-disc space-y-1.5 pl-6">
                <li>access the Services; and</li>
                <li>
                  download or print a copy of any portion of the Content to
                  which you have properly gained access,
                </li>
              </ul>
              <p>
                solely for your personal, non-commercial use or internal
                business purpose.
              </p>
              <p>
                Except as set out in this section or elsewhere in our Legal
                Terms, no part of the Services and no Content or Marks may be
                copied, reproduced, aggregated, republished, uploaded, posted,
                publicly displayed, encoded, translated, transmitted,
                distributed, sold, licensed, or otherwise exploited for any
                commercial purpose whatsoever, without our express prior written
                permission.
              </p>
              <p>
                If you wish to make any use of the Services, Content, or Marks
                other than as set out in this section or elsewhere in our Legal
                Terms, please address your request to:{" "}
                <a
                  href="mailto:legal@theomnexlabs.com"
                  className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
                >
                  legal@theomnexlabs.com
                </a>
                . If we ever grant you the permission to post, reproduce, or
                publicly display any part of our Services or Content, you must
                identify us as the owners or licensors of the Services, Content,
                or Marks and ensure that any copyright or proprietary notice
                appears or is visible on posting, reproducing, or displaying our
                Content.
              </p>
              <p>
                We reserve all rights not expressly granted to you in and to the
                Services, Content, and Marks. Any breach of these Intellectual
                Property Rights will constitute a material breach of our Legal
                Terms and your right to use the Services will terminate
                immediately.
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Your submissions
              </h3>
              <p>
                Please review this section and the &ldquo;Prohibited
                Activities&rdquo; section carefully prior to using our Services
                to understand the (a) rights you give us and (b) obligations you
                have when you post or upload any content through the Services.
              </p>
              <p>
                <strong className="font-medium text-foreground">Submissions:</strong>{" "}
                By directly sending us any question, comment, suggestion, idea,
                feedback, or other information about the Services
                (&ldquo;Submissions&rdquo;), you agree to assign to us all
                intellectual property rights in such Submission. You agree that
                we shall own this Submission and be entitled to its unrestricted
                use and dissemination for any lawful purpose, commercial or
                otherwise, without acknowledgment or compensation to you. For
                clarity, &ldquo;Submissions&rdquo; refers solely to feedback or
                suggestions about the Services and does not include your private
                workspace content or &ldquo;User Data&rdquo; (which remains
                yours under Section 25).
              </p>
              <p>
                <strong className="font-medium text-foreground">
                  You are responsible for what you post or upload:
                </strong>{" "}
                By sending us Submissions through any part of the Services you:
              </p>
              <ul className="list-disc space-y-1.5 pl-6">
                <li>
                  confirm that you have read and agree with our
                  &ldquo;Prohibited Activities&rdquo; and will not post, send,
                  publish, upload, or transmit through the Services any
                  Submission that is illegal, harassing, hateful, harmful,
                  defamatory, obscene, bullying, abusive, discriminatory,
                  threatening to any person or group, sexually explicit, false,
                  inaccurate, deceitful, or misleading;
                </li>
                <li>
                  to the extent permissible by applicable law, waive any and all
                  moral rights to any such Submission;
                </li>
                <li>
                  warrant that any such Submission are original to you or that
                  you have the necessary rights and licenses to submit such
                  Submissions and that you have full authority to grant us the
                  above-mentioned rights in relation to your Submissions; and
                </li>
                <li>
                  warrant and represent that your Submissions do not constitute
                  confidential information.
                </li>
              </ul>
              <p>
                You are solely responsible for your Submissions and you
                expressly agree to reimburse us for any and all losses that we
                may suffer because of your breach of (a) this section, (b) any
                third party&apos;s intellectual property rights, or (c)
                applicable law.
              </p>
            </section>

            <section id="section-3" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                3. User Representations
              </h2>
              <p>
                By using the Services, you represent and warrant that: (1) all
                registration information you submit will be true, accurate,
                current, and complete; (2) you will maintain the accuracy of
                such information and promptly update such registration
                information as necessary; (3) you have the legal capacity and
                you agree to comply with these Legal Terms; (4) you are at least
                18 years of age; (5) you will not access the Services through
                automated or non-human means, whether through a bot, script, or
                otherwise; (6) you will not use the Services for any illegal or
                unauthorized purpose; and (7) your use of the Services will not
                violate any applicable law or regulation.
              </p>
              <p>
                If you provide any information that is untrue, inaccurate, not
                current, or incomplete, we have the right to suspend or
                terminate your account and refuse any and all current or future
                use of the Services (or any portion thereof).
              </p>
            </section>

            <section id="section-4" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                4. User Registration
              </h2>
              <p>
                You may be required to register to use the Services. You agree
                to keep your password confidential and will be responsible for
                all use of your account and password. We reserve the right to
                remove, reclaim, or change a username you select if we
                determine, in our sole discretion, that such username is
                inappropriate, obscene, or otherwise objectionable.
              </p>
            </section>

            <section id="section-5" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                5. Purchases and Payment
              </h2>
              <p>
                The Services are currently provided as an early-stage Minimum
                Viable Product (MVP) without active paid billing. Paid plans and
                billing features are planned for future releases. If and when
                paid plans become available and you elect to make a purchase,
                the following terms will apply:
              </p>
              <p>We plan to accept the following forms of payment:</p>
              <ul className="list-disc space-y-1 pl-6">
                <li>Visa</li>
                <li>Mastercard</li>
                <li>PayPal</li>
              </ul>
              <p>
                You agree to provide current, complete, and accurate purchase
                and account information for all purchases made via the Services.
                You further agree to promptly update account and payment
                information, including email address, payment method, and
                payment card expiration date, so that we can complete your
                transactions and contact you as needed. Sales tax will be added
                to the price of purchases as deemed required by us. We may
                change prices at any time. All payments shall be in US dollars.
              </p>
              <p>
                You agree to pay all charges at the prices then in effect for
                your purchases, together with any applicable taxes and other
                fees disclosed at checkout, and you authorize us to charge your
                chosen payment provider for those amounts when you place your
                order. We reserve the right to correct any errors or mistakes in
                pricing, even if we have already requested or received payment.
              </p>
              <p>
                We reserve the right to refuse any order placed through the
                Services. We may, in our sole discretion, limit or cancel
                quantities purchased per person, per household, or per order.
                These restrictions may include purchases made by or under the
                same customer account, using the same payment method, or
                associated with the same billing information. We reserve the
                right to limit or prohibit orders that, in our sole judgment,
                appear to be placed by dealers, resellers, or distributors.
              </p>
            </section>

            <section id="section-6" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                6. Subscriptions
              </h2>
              <p>
                Paid subscription plans are not yet active during the current
                MVP stage and are planned for future introduction. The following
                terms will govern any paid subscription plan if and when
                launched and selected by you:
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Billing and Renewal
              </h3>
              <p>
                Your subscription will continue and automatically renew unless
                canceled. You consent to our charging your payment method on a
                recurring basis without requiring your prior approval for each
                recurring charge, until such time as you cancel the applicable
                order. The length of your billing cycle will depend on the type
                of subscription plan you choose when you subscribed to the
                Services.
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Free Trial
              </h3>
              <p>
                When paid plans launch, we may offer a 7-day free trial (or
                other promotional trial period disclosed at signup) to eligible
                new users. Unless canceled prior to the end of the trial, the
                account will be charged according to the user&apos;s chosen
                subscription at the end of the free trial.
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Cancellation
              </h3>
              <p>
                All purchases are non-refundable. You can cancel your
                subscription at any time by logging into your account. Your
                cancellation will take effect at the end of the current paid
                term. If you have any questions or are unsatisfied with our
                Services, please email us at{" "}
                <a
                  href="mailto:legal@theomnexlabs.com"
                  className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
                >
                  legal@theomnexlabs.com
                </a>
                .
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Fee Changes
              </h3>
              <p>
                We may, from time to time, make changes to the subscription fee
                and will communicate any price changes to you in accordance with
                applicable law.
              </p>
            </section>

            <section id="section-7" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                7. Prohibited Activities
              </h2>
              <p>
                You may not access or use the Services for any purpose other
                than that for which we make the Services available. While you
                may use the Services for your personal or internal business
                purposes in accordance with Section 2, you may not resell,
                sublicense, or commercially redistribute the Services unless
                expressly authorized by us in writing.
              </p>
              <p>As a user of the Services, you agree not to:</p>
              <ul className="list-disc space-y-2 pl-6">
                <li>
                  Systematically retrieve data or other content from the
                  Services to create or compile, directly or indirectly, a
                  collection, compilation, database, or directory without
                  written permission from us.
                </li>
                <li>
                  Trick, defraud, or mislead us and other users, especially in
                  any attempt to learn sensitive account information such as
                  user passwords.
                </li>
                <li>
                  Circumvent, disable, or otherwise interfere with
                  security-related features of the Services, including features
                  that prevent or restrict the use or copying of any Content or
                  enforce limitations on the use of the Services and/or the
                  Content contained therein.
                </li>
                <li>
                  Disparage, tarnish, or otherwise harm, in our opinion, us
                  and/or the Services.
                </li>
                <li>
                  Use any information obtained from the Services in order to
                  harass, abuse, or harm another person.
                </li>
                <li>
                  Make improper use of our support services or submit false
                  reports of abuse or misconduct.
                </li>
                <li>
                  Use the Services in a manner inconsistent with any applicable
                  laws or regulations.
                </li>
                <li>
                  Engage in unauthorized framing of or linking to the Services.
                </li>
                <li>
                  Upload or transmit (or attempt to upload or to transmit)
                  viruses, Trojan horses, or other material, including excessive
                  use of capital letters and spamming (continuous posting of
                  repetitive text), that interferes with any party&apos;s
                  uninterrupted use and enjoyment of the Services or modifies,
                  impairs, disrupts, alters, or interferes with the use,
                  features, functions, operation, or maintenance of the
                  Services.
                </li>
                <li>
                  Engage in any automated use of the system, such as using
                  scripts to send comments or messages, or using any data
                  mining, robots, or similar data gathering and extraction
                  tools.
                </li>
                <li>
                  Delete the copyright or other proprietary rights notice from
                  any Content.
                </li>
                <li>
                  Attempt to impersonate another user or person or use the
                  username of another user.
                </li>
                <li>
                  Upload or transmit (or attempt to upload or to transmit) any
                  material that acts as a passive or active information
                  collection or transmission mechanism, including without
                  limitation, clear graphics interchange formats
                  (&ldquo;gifs&rdquo;), 1&times;1 pixels, web bugs, cookies, or
                  other similar devices (sometimes referred to as
                  &ldquo;spyware&rdquo; or &ldquo;passive collection
                  mechanisms&rdquo; or &ldquo;pcms&rdquo;).
                </li>
                <li>
                  Interfere with, disrupt, or create an undue burden on the
                  Services or the networks or services connected to the
                  Services.
                </li>
                <li>
                  Harass, annoy, intimidate, or threaten any of our employees or
                  agents engaged in providing any portion of the Services to
                  you.
                </li>
                <li>
                  Attempt to bypass any measures of the Services designed to
                  prevent or restrict access to the Services, or any portion of
                  the Services.
                </li>
                <li>
                  Copy or adapt the Services&apos; software, including but not
                  limited to Flash, PHP, HTML, JavaScript, or other code.
                </li>
                <li>
                  Except as permitted by applicable law, decipher, decompile,
                  disassemble, or reverse engineer any of the software
                  comprising or in any way making up a part of the Services.
                </li>
                <li>
                  Except as may be the result of standard search engine or
                  Internet browser usage, use, launch, develop, or distribute
                  any automated system, including without limitation, any
                  spider, robot, cheat utility, scraper, or offline reader that
                  accesses the Services, or use or launch any unauthorized
                  script or other software.
                </li>
                <li>
                  Use a buying agent or purchasing agent to make purchases on
                  the Services.
                </li>
                <li>
                  Make any unauthorized use of the Services, including
                  collecting usernames and/or email addresses of users by
                  electronic or other means for the purpose of sending
                  unsolicited email, or creating user accounts by automated
                  means or under false pretenses.
                </li>
                <li>
                  Use the Services as part of any effort to compete with us, or
                  resell, sublicense, or commercially redistribute the Services
                  or Content to third parties without our prior written
                  permission (internal business use within your organization is
                  permitted under Section 2).
                </li>
                <li>
                  Use the Services to advertise or offer to sell goods and
                  services.
                </li>
                <li>Sell or otherwise transfer your profile.</li>
                <li>
                  Use the Services or AI outputs to train, fine-tune, or develop
                  competing artificial intelligence or machine learning models.
                </li>
                <li>
                  Attempt to bypass safety filters, reverse-engineer the context
                  architecture, or use automated scripts to abuse API rate
                  limits.
                </li>
              </ul>
            </section>

            <section id="section-8" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                8. User Generated Contributions
              </h2>
              <p>
                The Services allow you to upload, paste, create, and organize
                content within your private workspaces, including text, emails,
                notes, documents, tasks, and related materials (collectively,
                &ldquo;Contributions&rdquo; or &ldquo;User Data&rdquo;). Your
                workspace content is isolated to your account and is not
                publicly viewable by other users or published to third-party
                websites unless you explicitly export or share it yourself. When
                you create or make available any Contributions, you represent
                and warrant that:
              </p>
              <ul className="list-disc space-y-1.5 pl-6">
                <li>
                  you own or have the necessary rights, licenses, and
                  permissions to upload and process such Contributions through
                  the Services;
                </li>
                <li>
                  your Contributions do not infringe the intellectual property,
                  privacy, or other legal rights of any third party;
                </li>
                <li>
                  your Contributions do not violate any applicable law or our
                  &ldquo;Prohibited Activities&rdquo; section; and
                </li>
                <li>
                  your Contributions do not contain malware, malicious code, or
                  content intended to disrupt or manipulate the Services or our
                  AI systems.
                </li>
              </ul>
            </section>

            <section id="section-9" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                9. Contribution License
              </h2>
              <p>
                You and Services agree that we may access, store, process, and
                use any information and personal data that you provide and your
                choices (including settings).
              </p>
              <p>
                By submitting suggestions or other feedback regarding the
                Services, you agree that we can use and share such feedback for
                any purpose without compensation to you.
              </p>
              <p>
                We do not assert any ownership over your Contributions. You
                retain full ownership of all of your Contributions and any
                intellectual property rights associated with your Contributions.
                We are not liable for any statements or representations in your
                Contributions provided by you in any area on the Services. You
                are solely responsible for your Contributions to the Services
                and you expressly agree to exonerate us from any and all
                responsibility and to refrain from any legal action against us
                regarding your Contributions.
              </p>
            </section>

            <section id="section-10" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                10. Third-Party Accounts (Google OAuth)
              </h2>
              <p>
                The Services may allow you to create or access your account by
                connecting a Google account through Google&apos;s OAuth
                authentication service (&ldquo;Google OAuth&rdquo;). If you
                choose to use Google OAuth, you authorize Google to share with
                us the information covered by the permissions presented to you
                during the authorization process.
              </p>
              <p>
                Depending on the permissions requested by the Services and
                granted by you, this information may include your name, email
                address, profile picture, and Google account identifier. We use
                this information to authenticate your identity, create or
                maintain your account, provide account-related functionality,
                and protect the security of the Services. We do not request
                access to your Gmail messages, Google Contacts, contact lists,
                or Google Drive files for basic Google sign-in.
              </p>
              <p>
                We will only access information made available through the
                permissions you approve. We will not use Google user data for
                purposes unrelated to providing or improving user-facing
                features of the Services, and we will not sell Google user data.
                Any access, use, storage, or sharing of Google user data will be
                handled in accordance with our Privacy Policy and applicable
                Google API Services User Data Policy requirements.
              </p>
              <p>
                You may revoke the Services&apos; access to your Google account
                at any time through your Google Account security settings.
                Revoking access may prevent you from using Google OAuth to sign
                in until you reconnect your account. Your relationship with
                Google and your use of Google&apos;s services remain subject to
                Google&apos;s applicable terms and privacy policies. We are not
                responsible for Google&apos;s services or their availability.
              </p>
            </section>

            <section id="section-11" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                11. Services Management
              </h2>
              <p>
                We reserve the right, but not the obligation, to: (1) monitor
                the Services for violations of these Legal Terms; (2) take legal
                action against anyone who, in our sole discretion, violates the
                law or these Legal Terms, including without limitation,
                reporting such user to law enforcement authorities; (3) in our
                sole discretion and without limitation, refuse, restrict access
                to, limit the availability of, or disable (to the extent
                technologically feasible) any of your Contributions or any
                portion thereof; (4) in our sole discretion and without
                limitation, notice, or liability, to remove from the Services or
                otherwise disable all files and content that are excessive in
                size or are in any way burdensome to our systems; and (5)
                otherwise manage the Services in a manner designed to protect
                our rights and property and to facilitate the proper functioning
                of the Services.
              </p>
            </section>

            <section id="section-12" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                12. Privacy Policy
              </h2>
              <p>
                We care about data privacy and security. By using the Services,
                you agree to be bound by our Privacy Policy posted on the
                Services, which is incorporated into these Legal Terms. Please
                be advised that the Services are hosted in the United States and
                other jurisdictions where our cloud infrastructure providers
                operate. If you access the Services from any other region of the
                world with laws or other requirements governing personal data
                collection, use, or disclosure that differ from applicable laws
                in those jurisdictions, then through your continued use of the
                Services, you are transferring your data to those jurisdictions,
                and you expressly consent to have your data transferred to and
                processed there. The Services are intended for adults aged 18
                and older. We do not knowingly permit anyone under the age of 18
                to create an account or use the Services. If we learn that an
                individual under 18 has provided personal information to us or
                created an account, we will take reasonable steps to restrict
                the account and delete the information, subject to any legal
                obligations to retain it.
              </p>
            </section>

            <section id="section-13" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                13. Term and Termination
              </h2>
              <p>
                These Legal Terms shall remain in full force and effect while
                you use the Services. WITHOUT LIMITING ANY OTHER PROVISION OF
                THESE LEGAL TERMS, WE RESERVE THE RIGHT TO, IN OUR SOLE
                DISCRETION AND WITHOUT NOTICE OR LIABILITY, DENY ACCESS TO AND
                USE OF THE SERVICES (INCLUDING BLOCKING CERTAIN IP ADDRESSES),
                TO ANY PERSON FOR ANY REASON OR FOR NO REASON, INCLUDING WITHOUT
                LIMITATION FOR BREACH OF ANY REPRESENTATION, WARRANTY, OR
                COVENANT CONTAINED IN THESE LEGAL TERMS OR OF ANY APPLICABLE LAW
                OR REGULATION. WE MAY TERMINATE YOUR USE OR PARTICIPATION IN THE
                SERVICES OR DELETE YOUR ACCOUNT AND ANY CONTENT OR INFORMATION
                THAT YOU POSTED AT ANY TIME, WITHOUT WARNING, IN OUR SOLE
                DISCRETION.
              </p>
              <p>
                If we terminate or suspend your account for any reason, you are
                prohibited from registering and creating a new account under
                your name, a fake or borrowed name, or the name of any third
                party, even if you may be acting on behalf of the third party.
                In addition to terminating or suspending your account, we
                reserve the right to take appropriate legal action, including
                without limitation pursuing civil, criminal, and injunctive
                redress.
              </p>
            </section>

            <section id="section-14" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                14. Modifications and Interruptions
              </h2>
              <p>
                We reserve the right to change, modify, or remove the contents
                of the Services at any time or for any reason at our sole
                discretion without notice. However, we have no obligation to
                update any information on our Services. We will not be liable to
                you or any third party for any modification, price change,
                suspension, or discontinuance of the Services.
              </p>
              <p>
                We cannot guarantee the Services will be available at all times.
                We may experience hardware, software, or other problems or need
                to perform maintenance related to the Services, resulting in
                interruptions, delays, or errors. We reserve the right to
                change, revise, update, suspend, discontinue, or otherwise
                modify the Services at any time or for any reason without notice
                to you. You agree that we have no liability whatsoever for any
                loss, damage, or inconvenience caused by your inability to
                access or use the Services during any downtime or discontinuance
                of the Services. Nothing in these Legal Terms will be construed
                to obligate us to maintain and support the Services or to supply
                any corrections, updates, or releases in connection therewith.
              </p>
            </section>

            <section id="section-15" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                15. Governing Law
              </h2>
              <p>
                These Legal Terms and your use of the Services are governed by
                and construed in accordance with the laws of the State of
                Delaware applicable to agreements made and to be entirely
                performed within the State of Delaware, without regard to its
                conflict of law principles.
              </p>
            </section>

            <section id="section-16" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                16. Dispute Resolution
              </h2>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Informal Negotiations
              </h3>
              <p>
                To expedite resolution and control the cost of any dispute,
                controversy, or claim related to these Legal Terms (each a
                &ldquo;Dispute&rdquo; and collectively, the
                &ldquo;Disputes&rdquo;) brought by either you or us
                (individually, a &ldquo;Party&rdquo; and collectively, the
                &ldquo;Parties&rdquo;), the Parties agree to first attempt to
                negotiate any Dispute (except those Disputes expressly provided
                below) informally for at least thirty (30) days before
                initiating arbitration. Such informal negotiations commence upon
                written notice from one Party to the other Party.
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Binding Arbitration
              </h3>
              <p>
                If the Parties are unable to resolve a Dispute through informal
                negotiations, the Dispute (except those Disputes expressly
                excluded below) will be finally and exclusively resolved by
                binding arbitration. YOU UNDERSTAND THAT WITHOUT THIS PROVISION,
                YOU WOULD HAVE THE RIGHT TO SUE IN COURT AND HAVE A JURY TRIAL.
                The arbitration shall be commenced and conducted under the
                Commercial Arbitration Rules of the American Arbitration
                Association (&ldquo;AAA&rdquo;) and, where appropriate, the
                AAA&apos;s Supplementary Procedures for Consumer Related
                Disputes (&ldquo;AAA Consumer Rules&rdquo;), both of which are
                available at the American Arbitration Association (AAA) website.
                Your arbitration fees and your share of arbitrator compensation
                shall be governed by the AAA Consumer Rules and, where
                appropriate, limited by the AAA Consumer Rules. If such costs
                are determined by the arbitrator to be excessive, we will pay
                all arbitration fees and expenses. The arbitration may be
                conducted in person, through the submission of documents, by
                phone, or online. The arbitrator will make a decision in
                writing, but need not provide a statement of reasons unless
                requested by either Party. The arbitrator must follow applicable
                law, and any award may be challenged if the arbitrator fails to
                do so. Except where otherwise required by the applicable AAA
                rules or applicable law, the arbitration will take place in New
                Castle, Delaware. Except as otherwise provided herein, the
                Parties may litigate in court to compel arbitration, stay
                proceedings pending arbitration, or to confirm, modify, vacate,
                or enter judgment on the award entered by the arbitrator.
              </p>
              <p>
                If for any reason, a Dispute proceeds in court rather than
                arbitration, the Dispute shall be commenced or prosecuted in the
                state and federal courts located in New Castle, Delaware, and
                the Parties hereby consent to, and waive all defenses of lack of
                personal jurisdiction, and forum non conveniens with respect to
                venue and jurisdiction in such state and federal courts.
                Application of the United Nations Convention on Contracts for
                the International Sale of Goods and the Uniform Computer
                Information Transaction Act (UCITA) are excluded from these
                Legal Terms.
              </p>
              <p>
                In no event shall any Dispute brought by either Party related in
                any way to the Services be commenced more than one (1) year
                after the cause of action arose. If this provision is found to
                be illegal or unenforceable, then neither Party will elect to
                arbitrate any Dispute falling within that portion of this
                provision found to be illegal or unenforceable and such Dispute
                shall be decided by a court of competent jurisdiction within the
                courts listed for jurisdiction above, and the Parties agree to
                submit to the personal jurisdiction of that court.
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Restrictions
              </h3>
              <p>
                The Parties agree that any arbitration shall be limited to the
                Dispute between the Parties individually. To the full extent
                permitted by law, (a) no arbitration shall be joined with any
                other proceeding; (b) there is no right or authority for any
                Dispute to be arbitrated on a class-action basis or to utilize
                class action procedures; and (c) there is no right or authority
                for any Dispute to be brought in a purported representative
                capacity on behalf of the general public or other persons.
              </p>

              <h3 className="pt-2 text-base font-medium text-foreground">
                Exceptions to Informal Negotiations and Arbitration
              </h3>
              <p>
                The Parties agree that the following Disputes are not subject to
                the above provisions concerning informal negotiations binding
                arbitration: (a) any Disputes seeking to enforce or protect, or
                concerning the validity of, any of the intellectual property
                rights of a Party; (b) any Dispute related to, or arising from,
                allegations of theft, piracy, invasion of privacy, or
                unauthorized use; and (c) any claim for injunctive relief. If
                this provision is found to be illegal or unenforceable, then
                neither Party will elect to arbitrate any Dispute falling within
                that portion of this provision found to be illegal or
                unenforceable and such Dispute shall be decided by a court of
                competent jurisdiction within the courts listed for jurisdiction
                above, and the Parties agree to submit to the personal
                jurisdiction of that court.
              </p>
            </section>

            <section id="section-17" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                17. Corrections
              </h2>
              <p>
                There may be information on the Services that contains
                typographical errors, inaccuracies, or omissions, including
                descriptions, pricing, availability, and various other
                information. We reserve the right to correct any errors,
                inaccuracies, or omissions and to change or update the
                information on the Services at any time, without prior notice.
              </p>
            </section>

            <section id="section-18" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                18. Disclaimer
              </h2>
              <p>
                THE SERVICES ARE PROVIDED ON AN AS-IS AND AS-AVAILABLE BASIS.
                YOU AGREE THAT YOUR USE OF THE SERVICES WILL BE AT YOUR SOLE
                RISK. TO THE FULLEST EXTENT PERMITTED BY LAW, WE DISCLAIM ALL
                WARRANTIES, EXPRESS OR IMPLIED, IN CONNECTION WITH THE SERVICES
                AND YOUR USE THEREOF, INCLUDING, WITHOUT LIMITATION, THE IMPLIED
                WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE,
                AND NON-INFRINGEMENT. WE MAKE NO WARRANTIES OR REPRESENTATIONS
                ABOUT THE ACCURACY OR COMPLETENESS OF THE SERVICES&apos; CONTENT
                OR THE CONTENT OF ANY WEBSITES OR MOBILE APPLICATIONS LINKED TO
                THE SERVICES AND WE WILL ASSUME NO LIABILITY OR RESPONSIBILITY
                FOR ANY (1) ERRORS, MISTAKES, OR INACCURACIES OF CONTENT AND
                MATERIALS, (2) PERSONAL INJURY OR PROPERTY DAMAGE, OF ANY NATURE
                WHATSOEVER, RESULTING FROM YOUR ACCESS TO AND USE OF THE
                SERVICES, (3) ANY UNAUTHORIZED ACCESS TO OR USE OF OUR SECURE
                SERVERS AND/OR ANY AND ALL PERSONAL INFORMATION AND/OR FINANCIAL
                INFORMATION STORED THEREIN, (4) ANY INTERRUPTION OR CESSATION OF
                TRANSMISSION TO OR FROM THE SERVICES, (5) ANY BUGS, VIRUSES,
                TROJAN HORSES, OR THE LIKE WHICH MAY BE TRANSMITTED TO OR
                THROUGH THE SERVICES BY ANY THIRD PARTY, AND/OR (6) ANY ERRORS
                OR OMISSIONS IN ANY CONTENT AND MATERIALS OR FOR ANY LOSS OR
                DAMAGE OF ANY KIND INCURRED AS A RESULT OF THE USE OF ANY
                CONTENT POSTED, TRANSMITTED, OR OTHERWISE MADE AVAILABLE VIA THE
                SERVICES. WE DO NOT WARRANT, ENDORSE, GUARANTEE, OR ASSUME
                RESPONSIBILITY FOR ANY PRODUCT OR SERVICE ADVERTISED OR OFFERED
                BY A THIRD PARTY THROUGH THE SERVICES, ANY HYPERLINKED WEBSITE,
                OR ANY WEBSITE OR MOBILE APPLICATION FEATURED IN ANY BANNER OR
                OTHER ADVERTISING, AND WE WILL NOT BE A PARTY TO OR IN ANY WAY
                BE RESPONSIBLE FOR MONITORING ANY TRANSACTION BETWEEN YOU AND
                ANY THIRD-PARTY PROVIDERS OF PRODUCTS OR SERVICES. AS WITH THE
                PURCHASE OF A PRODUCT OR SERVICE THROUGH ANY MEDIUM OR IN ANY
                ENVIRONMENT, YOU SHOULD USE YOUR BEST JUDGMENT AND EXERCISE
                CAUTION WHERE APPROPRIATE.
              </p>
            </section>

            <section id="section-19" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                19. Limitations of Liability
              </h2>
              <p>
                IN NO EVENT WILL WE OR OUR DIRECTORS, EMPLOYEES, OR AGENTS BE
                LIABLE TO YOU OR ANY THIRD PARTY FOR ANY DIRECT, INDIRECT,
                CONSEQUENTIAL, EXEMPLARY, INCIDENTAL, SPECIAL, OR PUNITIVE
                DAMAGES, INCLUDING LOST PROFIT, LOST REVENUE, LOSS OF DATA, OR
                OTHER DAMAGES ARISING FROM YOUR USE OF THE SERVICES, EVEN IF WE
                HAVE BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.
                NOTWITHSTANDING ANYTHING TO THE CONTRARY CONTAINED HEREIN, OUR
                LIABILITY TO YOU FOR ANY CAUSE WHATSOEVER AND REGARDLESS OF THE
                FORM OF THE ACTION, WILL AT ALL TIMES BE LIMITED TO THE AMOUNT
                PAID, IF ANY, BY YOU TO US DURING THE SIX (6) MONTH PERIOD PRIOR
                TO ANY CAUSE OF ACTION ARISING. CERTAIN US STATE LAWS AND
                INTERNATIONAL LAWS DO NOT ALLOW LIMITATIONS ON IMPLIED
                WARRANTIES OR THE EXCLUSION OR LIMITATION OF CERTAIN DAMAGES. IF
                THESE LAWS APPLY TO YOU, SOME OR ALL OF THE ABOVE DISCLAIMERS OR
                LIMITATIONS MAY NOT APPLY TO YOU, AND YOU MAY HAVE ADDITIONAL
                RIGHTS.
              </p>
            </section>

            <section id="section-20" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                20. Indemnification
              </h2>
              <p>
                You agree to defend, indemnify, and hold us harmless, including
                our subsidiaries, affiliates, and all of our respective
                officers, agents, partners, and employees, from and against any
                loss, damage, liability, claim, or demand, including reasonable
                attorneys&apos; fees and expenses, made by any third party due
                to or arising out of: (1) use of the Services; (2) breach of
                these Legal Terms; (3) any breach of your representations and
                warranties set forth in these Legal Terms; (4) your violation of
                the rights of a third party, including but not limited to
                intellectual property rights; or (5) any overt harmful act
                toward any other user of the Services with whom you connected
                via the Services. Notwithstanding the foregoing, we reserve the
                right, at your expense, to assume the exclusive defense and
                control of any matter for which you are required to indemnify
                us, and you agree to cooperate, at your expense, with our
                defense of such claims. We will use reasonable efforts to notify
                you of any such claim, action, or proceeding which is subject to
                this indemnification upon becoming aware of it.
              </p>
            </section>

            <section id="section-21" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                21. User Data
              </h2>
              <p>
                We will maintain certain data that you transmit to the Services
                for the purpose of managing the performance of the Services, as
                well as data relating to your use of the Services. Although we
                perform regular routine backups of data, you are solely
                responsible for all data that you transmit or that relates to
                any activity you have undertaken using the Services. You agree
                that we shall have no liability to you for any loss or
                corruption of any such data, and you hereby waive any right of
                action against us arising from any such loss or corruption of
                such data.
              </p>
            </section>

            <section id="section-22" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                22. Electronic Communications, Transactions, and Signatures
              </h2>
              <p>
                Visiting the Services, sending us emails, and completing online
                forms constitute electronic communications. You consent to
                receive electronic communications, and you agree that all
                agreements, notices, disclosures, and other communications we
                provide to you electronically, via email and on the Services,
                satisfy any legal requirement that such communication be in
                writing. YOU HEREBY AGREE TO THE USE OF ELECTRONIC SIGNATURES,
                CONTRACTS, ORDERS, AND OTHER RECORDS, AND TO ELECTRONIC DELIVERY
                OF NOTICES, POLICIES, AND RECORDS OF TRANSACTIONS INITIATED OR
                COMPLETED BY US OR VIA THE SERVICES. You hereby waive any rights
                or requirements under any statutes, regulations, rules,
                ordinances, or other laws in any jurisdiction which require an
                original signature or delivery or retention of non-electronic
                records, or to payments or the granting of credits by any means
                other than electronic means.
              </p>
            </section>

            <section id="section-23" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                23. California Users and Residents
              </h2>
              <p>
                If any complaint with us is not satisfactorily resolved, you can
                contact the Complaint Assistance Unit of the Division of
                Consumer Services of the California Department of Consumer
                Affairs in writing at 1625 North Market Blvd., Suite N 112,
                Sacramento, California 95834 or by telephone at (800) 952-5210
                or (916) 445-1254.
              </p>
            </section>

            <section id="section-24" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                24. Miscellaneous
              </h2>
              <p>
                These Legal Terms and any policies or operating rules posted by
                us on the Services or in respect to the Services constitute the
                entire agreement and understanding between you and us. Our
                failure to exercise or enforce any right or provision of these
                Legal Terms shall not operate as a waiver of such right or
                provision. These Legal Terms operate to the fullest extent
                permissible by law. We may assign any or all of our rights and
                obligations to others at any time. We shall not be responsible
                or liable for any loss, damage, delay, or failure to act caused
                by any cause beyond our reasonable control. If any provision or
                part of a provision of these Legal Terms is determined to be
                unlawful, void, or unenforceable, that provision or part of the
                provision is deemed severable from these Legal Terms and does
                not affect the validity and enforceability of any remaining
                provisions. There is no joint venture, partnership, employment
                or agency relationship created between you and us as a result of
                these Legal Terms or use of the Services. You agree that these
                Legal Terms will not be construed against us by virtue of having
                drafted them. You hereby waive any and all defenses you may have
                based on the electronic form of these Legal Terms and the lack
                of signing by the parties hereto to execute these Legal Terms.
              </p>
            </section>

            <section id="section-25" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                25. Artificial Intelligence Services and User Data
              </h2>
              <p>
                Our Services utilize artificial intelligence and machine
                learning technologies to process context and generate outputs
                (such as task extraction and reply drafting). You retain full
                ownership of all content, notes, emails, and data you upload to
                the Services (&ldquo;User Data&rdquo;). The Omnex Labs does not
                sell your User Data and does not use your private User Data to
                train our own proprietary AI models.
              </p>
              <p>
                <strong className="font-medium text-foreground">
                  Current MVP AI Infrastructure Notice:
                </strong>{" "}
                During the current Minimum Viable Product (MVP) stage, AI
                features are powered by Google&apos;s Gemini API on its Free
                Tier. Under Google&apos;s Gemini API Free Tier terms, Google may
                review or use submitted prompts and outputs to improve
                Google&apos;s products and machine learning models. Accordingly,
                you should not submit highly sensitive, regulated, or strictly
                confidential information to AI-powered features during the MVP
                stage. Dedicated paid AI tiers with zero-training commitments
                are planned for future releases.
              </p>
              <p>
                AI-generated outputs are provided for informational and
                productivity purposes only and may occasionally contain
                inaccuracies or omissions; you are solely responsible for
                reviewing and verifying any AI output before accepting, sending,
                or relying on it for legal, financial, medical, or other
                critical decisions.
              </p>
            </section>

            <section id="section-26" className="scroll-mt-24 space-y-4 border-t border-border/60 pt-8">
              <h2 className="text-lg font-medium text-foreground">
                26. Contact Us
              </h2>
              <p>
                In order to resolve a complaint regarding the Services or to
                receive further information regarding use of the Services,
                please contact us at:
              </p>
              <address className="not-italic space-y-1 text-foreground/90">
                <p className="font-medium text-foreground">
                  The Omnex Labs (in formation)
                </p>
                <p>Delaware, United States</p>
                <p>
                  <strong className="font-medium text-foreground">Phone:</strong>{" "}
                  (+84) 799 989 677
                </p>
                <p>
                  <strong className="font-medium text-foreground">Email:</strong>{" "}
                  <a
                    href="mailto:legal@theomnexlabs.com"
                    className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-primary"
                  >
                    legal@theomnexlabs.com
                  </a>
                </p>
              </address>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
