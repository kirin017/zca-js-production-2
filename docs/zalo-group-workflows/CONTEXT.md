# Zalo Group Workflows Context

This context defines the business language for designing and operating a Zalo-based community commerce system for
Bếp Yêu Thương. BYT is a healthy F&B, proactive nutrition, and community-care ecosystem, not only a product shop,
deal channel, or CTV recruiting system.

## Language

**Bếp Yêu Thương Brand Concept**:
The canonical brand frame from `TỔNG QUAN BẾP YÊU THƯƠNG.docx`: Bếp Yêu Thương is a healthy F&B, proactive nutrition,
training/support, and community-care ecosystem with the slogan `Ăn lành - Uống sạch - Sống yêu thương`. Zalo groups must
support the brand journey from eating/drinking healthier into trust, membership, ambassador/referral, point-of-experience,
leader/team, and brand alliance loops.
_Avoid_: reducing BYT to a săn sale group, a generic healthy content page, a product-only shop, or a CTV recruitment funnel

**BYT B2B2C Model**:
The business model where BYT sells and cares through businesses, leaders, point-of-experience partners, and communities
into end customers. `B2B2C` means Business to Business to Community/Customer, so the system must track products,
membership, QR/source, referral, partner/leader rights, fulfillment, and customer care together.
_Avoid_: treating partners as only wholesale buyers, treating communities as raw member pools, paying rewards without tracked real customer/order data

**BYT Membership Engine**:
The retention and cashflow loop built around approved membership cards and recurring product usage, such as Giọt Lành
Yêu Thương, Ban Mai Thức Giấc, Bình Minh Rực Rỡ, and Mặt Trời Bé Con. These cards are business inventory items and must
be versioned/approved before bot/sale quotes prices or rights.
_Avoid_: confusing this with Group Membership State, letting bots quote draft prices, treating membership as only a discount

**Brand Ambassador / Đại Sứ Lan Tỏa**:
A customer or trusted connector who likes BYT, shares real experience, introduces others, collects feedback, or hosts a
small community path before becoming CTV/leader if appropriate.
_Avoid_: forcing every advocate into sales, calling a cold lead an ambassador, using fake testimonials or unapproved UGC

**Point Of Experience / Trạm Chạm**:
An offline or community touchpoint such as a shop, spa, gym, cafe, office, school, apartment group, or community booth
where BYT places QR, banner, menu, membership information, sample/trial policy, or pickup/group-buy flow.
_Avoid_: treating it as only a sales point, placing QR/POSM without tracking, letting a point change price/claim/policy

**Brand Alliance / Liên Minh Thương Hiệu**:
A partner network for brand owners, product owners, shop owners, and community owners who can exchange value, cross-sell,
run deals, introduce customers, and grow communities under clear product, data, rights, and dispute rules.
_Avoid_: uncontrolled cross-posting, unclear responsibility for partner products, sharing BYT customer data without scope/consent

**Zalo Community OS**:
The full operating system for moving people from market insight into owned Zalo communities, then into content
nurture, CRM, sales handoff, repeat purchase, referral, CTV, and point-of-sale growth.
_Avoid_: Zalo automation, group bot, Zalo spam system

**Zalo Operating**:
The execution and control layer inside the Zalo Community OS. It coordinates the spine, data model, account roles,
action queues, care workflows, private bot modes, metrics, and audit loops so Zalo work is run consistently rather than
as isolated manual tasks.
_Avoid_: using it as a new name for the whole business strategy, duplicating individual playbooks, treating it as only group setup or only automation

**Zalo Operating Spine**:
The canonical end-to-end sequence that connects market intelligence, brand strategy, group strategy, target group
blueprints, group setup, source discovery, invite conversion, onboarding, care, sale kit conversion, private bot handoff,
moderation, reporting, and agent runner work. It keeps individual playbooks from being used out of order.
_Avoid_: starting at group setup, treating invite as a standalone tactic, running content or automation without upstream readiness gates

**Zalo Operating Data Model**:
The shared set of operational records needed to run the Zalo Operating Spine consistently across agents and sessions,
including group blueprints, approved invite audiences, group operating snapshots, customer care profiles, care interaction
logs, sale kit packs, sale kit usage logs, content memory, and moderation tasks.
_Avoid_: prompt history as source of truth, spreadsheet-only state, bot memory without source/confidence/consent

**Run Authorization**:
The permission state that decides whether a queued action can be executed by a runner. It can come from deterministic
policy auto-approval when the data is complete and the action is inside approved boundaries, or from human approval when
the action is high-risk, new, ambiguous, or asset-sensitive.
_Avoid_: equating every queue with manual review, letting agents bypass queue because data looks complete, treating human approval as the only safety mechanism

**Policy Auto-Approval**:
Run Authorization granted by pre-defined rules rather than a human click. It is appropriate for repeatable, low-risk,
idempotent or easily verifiable actions where the blueprint, audience, account role, limits, opt-out state, and versions
all match approved policy.
_Avoid_: approving new segments, owner transfer, high-volume outbound, sensitive claims, or unclear targets automatically

**Human Approval Gate**:
The approval path for queued actions that can affect group ownership, account safety, money, sensitive claims, unusual
permissions, new strategic segments, or irreversible trust. It is separate from the Human Confirmation Gate used inside
private bot conversations, though both may involve the same operator.
_Avoid_: asking humans to approve every low-risk repeat action, using policy auto-approval for asset-critical changes

**Market Intelligence Layer**:
The research layer that studies competitors, market behavior, customer portraits, pain points, buying triggers,
objections, and source-group opportunities before any owned group is designed.
_Avoid_: setup phase, competitor scan only, customer research only

**Target Customer Research**:
The branch of Market Intelligence Layer that studies who the system should target before group strategy is chosen. It
defines customer segments, pain points, buying triggers, trust barriers, objections, brand fit, reachable source channels,
and conversion paths.
_Avoid_: individual customer profile, source group discovery, demographic label without buying reason

**Target Customer Research Pack**:
A reusable synthesis for one customer segment. It explains the segment's Entry Track, Entry Promise, pain or trigger,
trust bar, objections, brand role, allowed promises, claims to avoid, source channels, content pillars, and recommended
group implications.
_Avoid_: raw chat dump, Customer Care Profile, one-off prompt answer, group blueprint without research evidence

**Source Group Discovery**:
The branch of Market Intelligence Layer that expands the searchable universe of potential Zalo source groups through
public web footprints, social posts, competitor funnels, leader/KOC submissions, owned-account graph data, mini events,
and offline QR collection. Its output is a candidate database, not an immediate join or invite action.
_Avoid_: auto-join scan, scrape everything, pull members immediately

**Mini Event Activation**:
A small online or offline event designed to introduce a program, create trust, collect explicit opt-in, move qualified
participants into the right Zalo group, and hand warm signals to sale kit or partner follow-up. It can be a tasting,
workshop, office pop-up, leader meetup, community booth, CTV orientation, or partner demo.
_Avoid_: event as vague branding, collecting attendees without consent, pushing bare group links without follow-up

**Group Candidate**:
A discovered source group, invite link, QR code, or competitor/community funnel endpoint that has not yet been approved
for joining, sampling, member analysis, or migration. A Group Candidate must be inspected, scored, and risk-checked before
it becomes an actionable source group.
_Avoid_: target group, approved source, ready-to-pull group

**Source Quality Tier**:
The contextual starting confidence of a discovery channel for a specific business need. It is a prior for triage, not an
absolute trust ranking. A public directory can be useful for keyword expansion, a competitor funnel can be irrelevant if
the competitor targets the wrong segment, and an owned-account group can still be low value if it has poor fit or weak
care behavior.
_Avoid_: treating all discovered links as equal, treating one source type as always superior

**Brand Strategy Layer**:
The brand layer that defines positioning, promise, tone of voice, message boundaries, visual/content guardrails, and
the role the brand should play in each group tier.
_Avoid_: branding assets only, logo style, content mood

**Group Strategy**:
The plan that turns the intersection of market intelligence and brand strategy into group clusters, group names,
target members, content pillars, CTAs, and conversion paths.
_Avoid_: group setup, group creation list

**Target Group Blueprint**:
A reusable group design record created before Group Setup. It captures why a target group should exist and how it should
be launched: Entry Track, Entry Promise, target segment, group name, identity direction, operating mode, owner/deputy/bot
roles, rules, welcome, invite readiness, care readiness, and expansion logic.
_Avoid_: raw Excel row, group name only, one-off ChatGPT output, setup task without strategy

**Target Group Blueprint Library**:
The saved collection of approved Target Group Blueprints used to create additional groups when existing groups fill up,
when a new target segment is added, or when an operator needs to regenerate group plans quickly without restarting from
manual ChatGPT planning.
_Avoid_: scattered prompt history, duplicated spreadsheet-only plans, recreating group strategy from scratch

**Zalo Operating Library Registry**:
The lookup layer that keeps Account Library, Group Library, Customer Library, and Data Library connected so operators and
agents can recover sessions, find owners, resolve roles, load customer context, and trace data provenance without relying
on memory or scattered files.
_Avoid_: Excel-only tracking, raw chat history as system memory, lookup by display name only

**Account Library**:
The account inventory used to find each Zalo account by account ID, role, profile version, health state, Primary Mobile
Session, recovery owner, desktop session status, active groups, and approved role scope.
_Avoid_: undocumented nick list, QR session without owner/device, storing raw password in docs

**Group Library**:
The inventory of real owned Zalo groups, linking each group to its blueprint, current Zalo group ID/link, owner/deputy/bot
accounts, settings profile, setup state, care state, invite state, health status, and latest operating snapshot.
_Avoid_: group links without owner/setting/role context, group names as the only source of truth

**Customer Library**:
The customer-level lookup system built from Customer Care Profile, Customer Identity Record, Customer Operating State,
Customer Memory, Care Interaction Log, consent state, and next best action.
_Avoid_: per-bot memory only, duplicate lead rows, messaging customers without source/consent/context

**Data Library**:
The source and output index for reusable operating data such as Group Candidate DB, Approved Invite Audience, Invite
Batch, Event Activation Record, Care Asset Library, Content Memory, Sale Kit Pack, Quote Follow-Up Record, snapshots,
reports, and import/export refs.
_Avoid_: dumping files without owner/status/version, using unapproved raw scanned data as invite audience

**Business Inventory Registry**:
The approved source of truth for what the business can sell, promise, gift, quote, fulfill, and partner on. It includes
Product And SKU Library, Offer And Pricing Library, Policy And Guardrail Library, Program And Campaign Library, Partner
And Leader Library, Asset And Rights Library, Sales Script And FAQ Library, and Operations And Fulfillment Library.
_Avoid_: bot-generated prices/policies, scattered product sheets, unapproved health/income claims

**Product And SKU Library**:
The approved product catalog containing SKU, ingredients, allergens, usage, storage, shelf life, cost, price, combo
options, target customer, allowed claims, avoid claims, FAQ links, and active status.
_Avoid_: selling products from memory, missing allergen/shelf-life notes, saying unapproved health claims

**Offer And Pricing Library**:
The versioned catalog of active offers, bundles, vouchers, group-buy prices, subscriptions, membership packages, campaign
packages, eligibility rules, expiry rules, margins, payment terms, and channel approvals.
_Avoid_: one-off discounts in chat, untracked voucher promises, bot-created custom pricing

**Policy And Guardrail Library**:
The approved policy base for health claims, pricing, shipping, refund/exchange, voucher, membership, referral,
CTV/affiliate, partner, income claims, opt-out, privacy, and content rights.
_Avoid_: bot answering sensitive questions without policy, promising income or health outcomes, unclear program conditions

**Program And Campaign Library**:
The library of active or reusable programs such as trial gifts, 3-7 day challenges, mini games, group buying, membership,
mini events, leader gift boxes, partner activation, campaign schedules, reward rules, assets, KPIs, and tracking rules.
_Avoid_: running games without rules, reward promises without tracking, campaigns detached from product/offer/policy

**Partner And Leader Library**:
The roster of CTVs, affiliates, leaders, KOCs, community partners, points of sale, strategic partners, referral codes,
commission policies, lifecycle stage, owner, dashboard, content kit, and risk notes.
_Avoid_: treating every referrer as equal, paying commission without source, partner promises outside approved policy

**Warm Leader Audience**:
A relationship-backed audience of known leaders, admins, office connectors, community connectors, KOCs, CTVs, or point-of-sale
candidates who already have enough context or trust to be approached with a leader activation storyline. It should be
stored through Partner And Leader Library and/or Approved Invite Audience before any batch action.
_Avoid_: cold scraped leader list, raw contact dump, assuming familiarity equals consent to mass message

**Leader/POS Development Plan**:
A versioned operating plan for turning a qualified leader, CTV, community connector, shop, spa, gym, cafe, or point of
sale into an active distribution node. It covers qualification, profile readiness, group model, QR/referral tracking,
content kit, sale kit, event activation, metrics, owner, and scale/pause rule.
_Avoid_: one-off partner chat, raw commission promise, profile advice without tracking, giving a group to an unqualified
leader

**Asset And Rights Library**:
The library of photos, videos, feedback, POSM, menus, checklists, QR, landing pages, scripts, and training assets with
rights scope, approval status, channel permissions, claim notes, version, and performance summary.
_Avoid_: using UGC without permission, reusing assets with unclear rights, publishing assets with unreviewed claims

**Operations And Fulfillment Library**:
The operational source for production batch, inventory ledger, gift set assembly, cold delivery plan, QC, shelf life, and
incident logs so sale/bot does not promise stock, delivery, or product condition beyond capacity.
_Avoid_: chốt đơn khi chưa rõ tồn/hạn dùng, ignoring cold-chain constraints, selling paused products

**Group Expansion Logic**:
The rule inside a Target Group Blueprint that explains how to create more groups when capacity, segment focus, or source
management requires expansion. The default patterns are cloning the same segment, splitting by customer segment, or
splitting by region/source.
_Avoid_: randomly duplicating groups, changing the Entry Promise without intent, mixing unrelated segments into one overflow group

**Blueprint Readiness State**:
The lifecycle state of a Target Group Blueprint, such as draft, reviewed, setup-ready, invite-ready, care-ready, or
paused. It shows what the blueprint can safely be used for without implying that every state change needs the same kind
of human approval.
_Avoid_: treating a generated blueprint as approved, treating created groups as ready for invites, skipping care readiness

**Blueprint Approval Policy**:
The approval rule that decides whether a Target Group Blueprint can advance by automated checks, LLM-as-judge, or human
review. Low-risk repeats of an approved blueprint can be checked automatically, while new customer segments, pain points,
income claims, or positioning changes need human review.
_Avoid_: making humans approve every clone, letting LLM approve new strategic segments alone, treating all expansions as equal

**Approved Expansion Boundary**:
The pre-approved range where additional groups can be generated without reopening strategy, such as clone group 10 or 11
for the same segment, or adding a known Hanoi district under an already-approved regional expansion.
_Avoid_: using an approved boundary to justify unrelated segments, new claims, or new Entry Promises

**Group Setup State**:
The execution state of a real Zalo group being created or configured from a Target Group Blueprint, such as not-created,
created, identity-applied, members-seeded, roles-assigned, settings-applied, welcome-sent, verified, ready-for-invite, or
paused/error.
_Avoid_: confusing setup progress with blueprint approval, treating created groups as verified, skipping role or settings checks

**Group Membership State**:
The live member composition and movement of a real Zalo group, including member count, new members, left members,
required seed/admin members, missing required members, seven-day retention, segment fit, and wrong or low-quality members.
_Avoid_: membership program, loyalty tier, paid member plan, judging a group by total members only

**Live Group Operating State**:
The current business and operational condition of a real Zalo group after setup. It combines Group Membership State,
segment fit, engagement, conversion, care, moderation, role coverage, and group settings into one operating view.
_Avoid_: judging live groups only by member count, ignoring settings drift, mixing planned blueprint data with live group reality

**Group Operating Snapshot**:
A point-in-time record of a Live Group Operating State used for audit, review, scaling, or intervention decisions. It
captures what is true now, not what the blueprint intended.
_Avoid_: relying on stale setup logs, manually remembering group health, updating plans without measuring live state

**Group Operating Review Cadence**:
The schedule for producing Group Operating Snapshots. Newly created groups or groups currently receiving invite batches
should be reported daily or per run, while stable operating groups should be reviewed on a two-week cadence.
_Avoid_: auditing every group at the same frequency, letting new invite groups go unreported, over-reporting stable groups

**Group-Specific Operating Metrics**:
Flexible metrics attached to a Target Group Blueprint or Live Group Operating State based on the group's business role,
such as closed sales, new CTVs, referral leads, point-of-sale candidates, review count, check-ins, UGC, or group-buy
orders.
_Avoid_: forcing every group into the same scorecard, ignoring the group's Entry Track, comparing CTV groups to buyer groups directly

**Group Health Status**:
The summary status derived from a Group Operating Snapshot, such as healthy, watch, needs-intervention, paused, or
scale-ready. It helps decide whether to keep caring, fix settings, open/close interaction, invite more members, or split
the group.
_Avoid_: scaling unhealthy groups, pausing groups without diagnosis, using one metric as the whole health signal

**Group Settings Profile**:
The reusable setup profile for a target group mode. It defines the expected Zalo settings, owner account, admin/deputy
accounts, required bot accounts, privacy defaults, welcome/rules requirements, and verification checks.
_Avoid_: setting flags by hand for every group, tracking only Zalo booleans, ignoring account-role requirements

**Group Settings Profile Version**:
The version identifier for a Group Settings Profile. It lets operators know which profile definition a live group was
configured with and whether the live group has drifted from the current approved profile.
_Avoid_: silent settings changes, not knowing which groups use old role rosters, overwriting profile rules without audit

**Group Role Roster**:
The required list of accounts and roles for a real Zalo group, including Guardian Owner Account, admin accounts, deputy
accounts, Human Deputy Operators, Group Engagement Bot Account, Community Moderation Bot, Unified Private Care Bot
Account or Sales Care Bot Account, and any approved Invite Accounts.
_Avoid_: informal admin lists, missing bot ownership context, using one account for incompatible roles

**Role Coverage Status**:
The live audit result showing whether the required Group Role Roster is present and correctly permissioned in a real Zalo
group.
_Avoid_: assuming a role exists because it is in the plan, treating ordinary members as deputies, ignoring missing bot accounts

**Entry Track**:
The primary motivation that brings a person into the Zalo ecosystem, such as saving money, solving a health pain,
building a healthy habit, feeding a family conveniently, saving time as a busy person, earning income, becoming a point
of sale, opening membership, becoming an ambassador, joining a brand alliance, or entering a customer community.
_Avoid_: one-size-fits-all funnel, generic segment

**Primary Entry Track**:
The current main motivation used to choose the next care, sales, or content action for an individual. A person can have
secondary tracks, but the primary track determines the default treatment.
_Avoid_: treating all motivations as equal at every moment, losing the reason the person joined most recently

**Secondary Entry Track**:
Additional motivations a person has shown across groups, gifts, replies, or handoffs, such as a healthy buyer also
showing CTV or referral interest.
_Avoid_: overwriting prior motivations, forcing a person into only one track forever

**Family Track**:
An Entry Track for people buying for their household, where the promise is convenience, safety, enough nutrition, and
reasonable value for the whole family.
_Avoid_: generic healthy, individual diet track

**Busy Track**:
An Entry Track for people with limited time, where the promise is fast, simple, ready-to-use healthy choices that reduce
daily decision effort.
_Avoid_: generic lifestyle track, broad wellness content

**Lifecycle Stage**:
The person's current maturity inside the ecosystem, from cold lead to engaged lead, trial user, buyer, repeat customer,
advocate, CTV, leader, or point-of-sale partner. It can also include operational sales states such as onboarding,
qualified, sale-kit-sent, follow-up-due, order-intent, support, lost, or opt-out when a private bot needs to choose the
next action.
_Avoid_: entry source, group type, customer label

**Customer Operating State**:
The multi-axis current state of a person across Entry Track, purchase, quote, follow-up, support, CTV, referral, partner
or point-of-sale potential, risk, and next best action. It prevents one lifecycle label from overwriting other useful
states.
_Avoid_: single status column, treating buyer/CTV/support as mutually exclusive, losing prior tracks when a new signal appears

**Customer Operating Level**:
An internal prioritization level derived from Customer Operating State, such as L0 unknown, L1 cold member, L2 warm
engaged, L3 qualified intent, L4 converted customer, L5 multiplier, or LX risk/support override. It is not a public
membership tier.
_Avoid_: showing level to customers, confusing it with membership or loyalty, ranking people without source/confidence

**Customer Track State**:
The per-Entry Track state for one person, including track status, score, source, last signal, confidence, and next action.
It lets one person be a converted healthy buyer while also showing early CTV or referral interest.
_Avoid_: overwriting primary motivation permanently, forcing one track forever, using all tracks equally in every reply

**Commercial Role State**:
The person's current state in revenue-multiplying paths such as CTV, referral, community leader, partner, or point-of-sale.
It is tracked separately from purchase state because someone can buy, refer, sell, or operate a point at different speeds.
_Avoid_: assuming every buyer should become a seller, merging CTV and point-of-sale into one status, promoting low-confidence signals

**Care Priority**:
The current service priority for a person, especially when support, complaint, risk, payment, or high-value partner context
requires faster or human handling. Care Priority can temporarily override Customer Operating Level.
_Avoid_: using value level to ignore support, continuing sales follow-up during unresolved complaints

**Cross-Track Upgrade**:
The moment a person moves from one Entry Track into another higher-value role, such as a satisfied healthy customer
becoming a referrer, CTV, leader, or point-of-sale partner.
_Avoid_: forced upsell, assuming every customer must become a seller

**Entry Promise**:
The short promise embedded in a group name that makes the right person want to enter immediately because it matches their
current Entry Track motivation.
_Avoid_: catchy name without a conversion reason, brand-first name for cold audiences

**Strong But Credible Naming**:
A naming standard where the Entry Promise is strong enough to create immediate interest but still believable, specific,
and consistent with the brand's trust boundaries.
_Avoid_: weak descriptive names, exaggerated income claims, miracle health claims

**Group Identity Pack**:
The conversion-facing identity of a group: group name, avatar, description, pinned welcome, and first-screen visual cues.
It should express one Entry Promise consistently.
_Avoid_: name-only setup, empty avatar, visual style unrelated to the group promise

**Promise-Specific Visual**:
A group visual that expresses the specific Entry Promise, not just the broad category. It combines a relevant scene,
a concrete promise cue, and optional light brand touch.
_Avoid_: generic food photo, generic business stock image, visual that only looks pretty

**Avatar Text Cue**:
A very short text cue on a group avatar that anchors the visual to the group's Entry Promise while remaining legible at
small Zalo avatar sizes.
_Avoid_: full group name on avatar, dense text, unreadable badge

**Group Identity Score**:
The score used to judge whether a Group Identity Pack is ready for invitation traffic, combining name clarity, Entry
Promise strength, avatar fit, trust, segment fit, welcome/description fit, content scalability, and risk safety.
_Avoid_: scoring group name alone, vanity visual preference

**Invite Conversion Pack**:
The complete invitation bundle used to move a person into a group: sender identity, sender profile trust, message hook,
supporting image, group name, invite link, CTA, source context, opt-out handling, tracking, and follow-up boundary.
_Avoid_: bare group link, contextless mass invite, misleading personalization

**Approved Invite Audience**:
The filtered and approved source audience that an Invite Conversion Pack is allowed to contact. It comes from upstream
Source Group Discovery, source-group sampling, scanned groups the account already belongs to, or another approved audience
pool; it is not created inside the invite message step itself.
_Avoid_: raw scraped members, unapproved source groups, treating every scanned person as invite-ready

**Campaign Storyline**:
The short narrative that explains why this person is being invited now, what concrete value they will receive, and why the
target group fits their Entry Track.
_Avoid_: generic invite copy, scare-word disclaimers, one script for every source

**Trust Bridge**:
The part of an invite that lowers suspicion by showing concrete value, relevant context, and low pressure. It should not
deny risky labels directly because naming those labels can make the recipient compare the invite to them.
_Avoid_: "not a scam", "not multi-level", "not investment"

**Sender Persona**:
The consistent human impression of the Zalo account sending an invitation: name, avatar, bio, role, tone, visual style,
and the Entry Tracks it is credible to represent.
_Avoid_: mismatched sender identity, constantly changing profile, over-polished fake persona

**Zalo Account Readiness**:
The readiness state of a Zalo account before it is allowed to operate in a specific role. It covers SIM ownership,
recovery, profile blueprint, trust warm-up, role fit, health state, limits, and logging.
_Avoid_: treating a QR-login account as ready, using a new account for every role, using readiness as a way to hide spam

**Account Profile Blueprint**:
The approved identity design for a Zalo account: role, supported Entry Tracks, display name direction, avatar direction,
bio, tone, trust cues, avoid cues, profile version, and approval state.
_Avoid_: changing profile ad hoc, persona that misleads users, profile that does not match the account role

**SIM Ownership Record**:
The operational record for the phone number behind a Zalo account, including owner, purchase source, top-up state,
recovery owner, inactive-risk date, and security notes.
_Avoid_: undocumented SIMs, losing recovery access, putting owner accounts on disposable numbers

**Primary Mobile Session**:
The logged-in Zalo session on the phone that anchors account recovery and QR login for desktop or automation machines.
The phone should remain controlled by the recovery owner or device operator for that account.
_Avoid_: treating desktop QR login as the root account, losing the phone session, sharing recovery phones without ownership

**Desktop QR Login Recovery**:
The recovery runbook used when a desktop/API/agent session is logged out: pause account actions, notify the recovery
owner, use the Primary Mobile Session to scan QR, verify role/group access, then resume queues.
_Avoid_: storing raw passwords in docs, letting actions keep running while logged out, using the wrong phone/account to scan QR

**Recovery Lookup Card**:
The operator-facing account card used to find how to log in again. It includes account ID, current display name, role,
Primary Mobile Session device ref, recovery owner, SIM/phone ref, desktop session status, active groups, approved role
scope, and optional password secret ref.
_Avoid_: asking around for "which phone has this nick", scanning QR from an unverified account, exposing raw credentials

**Account Trust Warm-Up**:
The period where an account builds role-consistent, low-risk activity before being used for live operations. Its purpose
is genuine account stability and trust, not bypassing platform safety or pushing unwanted outbound.
_Avoid_: mass outbound from fresh accounts, fake engagement, changing identity repeatedly during warm-up

**Account Health State**:
The current operating health of a Zalo account, such as healthy, watch, limited, at-risk, recovery-needed, or retired. It
is derived from negative replies, reports/blocks if known, delivery failures, session errors, profile drift, and role
violations.
_Avoid_: replacing a risky account without diagnosing source/message/role problems, letting unhealthy accounts keep running

**Near-Aspirational Persona**:
A Sender Persona that feels close enough to the recipient to be trusted and slightly ahead enough to be worth following.
It supports both invitation conversion and ongoing community morale.
_Avoid_: unattainable idol persona, sloppy same-level persona, mismatch with Entry Track

**Group Host Persona**:
The consistent persona that leads the group after people join: posting, welcoming, answering, setting tone, and sustaining
community morale.
_Avoid_: using risky invite accounts as main group hosts

**Account Role Separation**:
The operating principle that Zalo accounts should be assigned separate roles such as discovery, invitation, hosting,
sales, customer care, and partner management so risk, permissions, tone, and workload do not blur together.
Compatible private inbox modes can share one user-facing account when internal mode, permission, logging, and handoff
boundaries remain separate.
_Avoid_: one account does every job, using high-risk invite accounts for core community or sales roles, mixing group posting with private sales care

**Guardian Owner Account**:
A hardened group owner account whose job is to preserve group ownership, permissions, and continuity. It should not be
used for risky invitation work or bot-driven conversation.
_Avoid_: campaign runner owner, AI-connected owner, disposable owner

**Human Deputy Operator**:
A real staff or trusted human account with deputy/admin permissions used to operate the group, moderate, answer members,
and coordinate handoff.
_Avoid_: anonymous bot admin, invite-only deputy

**Group Engagement Bot Account**:
An automation account used for group interaction and scheduled group posting under guardrails.
_Avoid_: sales inbox bot, owner account, cold invite account

**Sales Care Bot Account**:
An automation-assisted account used to receive or handle sales and customer-care inbox flows routed from groups. In P1,
this may be the same user-facing account as the Unified Private Care Bot Account.
_Avoid_: group posting bot, owner account, cold invite account

**Unified Private Care Bot Account**:
One user-facing private inbox bot account that can handle onboarding care, value gifts, sales consultation, CTV/partner
interest, and CSKH follow-up while sharing the same Customer Care Profile and Care Interaction Log. It creates familiarity
for the user, but internally it must switch modes by intent and policy.
_Avoid_: splitting private care too early, making users repeat context across bots, letting one private bot also become group host or invite spam account

**Private Care Bot Mode**:
The internal mode used by a Unified Private Care Bot Account for a specific interaction, such as onboarding care, nurture,
sales, CSKH, CTV, partner, or opt-out handling.
_Avoid_: using one prompt for every private conversation, selling before care intent, handling complaints with sales tone

**Private Care Bot Mode Policy**:
The rule set that selects, changes, and logs the current Private Care Bot Mode from the Customer Care Profile, latest
message intent, Care Gift State, lifecycle stage, risk or sensitivity, consent and opt-out state, and any required human
handoff. It lets one user-facing bot feel familiar while preventing role, tone, and workflow drift.
_Avoid_: free switching between care and sales, sale-first default, treating CSKH complaints as upsell moments, changing modes without a log

**Private Bot Automation Boundary**:
The P1 permission boundary for what a Unified Private Care Bot Account may do automatically versus what must be drafted,
queued, or handed to a human. By default, the bot can greet, qualify, send approved gifts or care assets, answer approved
FAQ, quote approved prices, collect order intent, and create tasks or draft orders. Payments, refunds, exception handling,
heated complaints, sensitive health advice, unusual discounts, and high-value partner commitments require human
confirmation.
_Avoid_: fully autonomous selling without audit, bot-approved refunds, medical advice, partner promises without owner review

**Human Confirmation Gate**:
The checkpoint that requires a Human Deputy Operator or approved staff member to confirm a bot-prepared action before it
affects money, trust, legal/health risk, partner terms, or account safety.
_Avoid_: letting the bot cross risk boundaries because it has context, asking humans to confirm low-risk care messages one by one

**Bot Handoff Mention**:
A controlled mention or instruction from the Group Engagement Bot that routes interested members to the Unified Private
Care Bot Account or Sales Care Bot for ordering, gifts, consultation, or customer-care follow-up.
_Avoid_: engagement bot closing sales directly, untracked inbox scattering

**Private Bot Context Pack**:
The customer context passed into a Unified Private Care Bot Account before it replies in any private mode. It includes
source group, shared groups, Entry Track, invite campaign, requested gift or offer, message history summary, intent tags,
care state, sales/CTV/CSKH history, and known consent or opt-out state.
_Avoid_: contextless private replies, treating every inbox as a new cold lead, using sales mode without care context

**Inbox Fallback Handoff**:
The recovery flow when a member messages the wrong account, such as the Group Engagement Bot. The wrong account records
the conversation, replies with a short routing message, and hands the member to the correct Unified Private Care Bot
Account or private inbox bot.
_Avoid_: ignoring misplaced inboxes, running full sales flow from the wrong role

**Sales Handoff Task**:
A saved task created when a member shows buying, gift, consultation, CTV, partner, or customer-care intent and needs to be
handled by the right Unified Private Care Bot Account, specialized private bot, or human operator.
_Avoid_: relying on memory, scattered inboxes, untracked manual follow-up

**Quote Follow-Up**:
The sales-care branch after an approved price, combo, or policy has been sent to a customer. It tracks quote state,
customer response signals, follow-up timing, and next action without treating a silent customer as a cold lead again.
_Avoid_: sending a new sale kit immediately after quoting, auto-discounting after silence, chasing every seen message

**Quote Follow-Up State**:
The current state after a quote is sent, such as quote-sent, delivered-no-reply, seen-no-reply, no-signal-no-reply,
clicked-no-reply, price-objection, trust-objection, product-fit-objection, not-now, order-intent, closed-won, closed-lost,
support-pause, or opt-out.
_Avoid_: assuming seen means rejection, ignoring quote context when a customer replies later, treating support cases as sales opportunities

**Quote Follow-Up Record**:
The operational record for a quote and its follow-up path. It stores the quote context, approved offer or policy reference,
message reference, current state, touch count, next follow-up time, stop reason, next action, and related interaction logs.
_Avoid_: storing quote follow-up only in chat history, losing which price was quoted, following up without state or limit

**Customer Care Profile**:
The system-level individual care profile for a member or customer across groups, private bot modes, specialized bots, and handoffs. It
stores source context, shared groups, Entry Track, lifecycle stage, received gifts, care assets, replies, clicks, claims,
intent, tags, opt-out state, and sales/CTV/CSKH history so a person can move from buyer to repeat customer, CTV, referral,
leader, or point-of-sale partner without losing context.
_Avoid_: treating every interaction as cold, storing only group-level metrics, letting private bots reply without context

**Customer Identity Record**:
The stable basic identity layer for a Customer Care Profile, such as Zalo UID, display name, preferred name, avatar/profile
reference, gender when known, phone or contact handles when permitted, source, confidence, and last updated time.
_Avoid_: relying only on current display name, merging people without evidence, storing inferred personal data without source/confidence

**Customer Memory**:
The durable structured memory that private care modes and specialized bots use so they do not lose context between conversations, groups,
gifts, and handoffs. It is derived from Customer Care Profile and Care Interaction Log, and should contain stable facts,
preferences, needs, objections, last state, relationship notes, and next best action.
_Avoid_: raw chat dumps as memory, hallucinated facts, stale context, storing unnecessary private details

**Customer Memory Item**:
A single structured memory entry with content, source interaction, timestamp, confidence, sensitivity, expiry or review
date, and whether the bot may use it in replies.
_Avoid_: permanent unverified assumptions, using sensitive details casually, memory without provenance

**Care Interaction Log**:
The append-only record of member interactions with group care, private bot modes, specialized bots, gifts, assets, and handoff flows. It
captures what happened, which account or agent handled it, what asset was sent, what state changed, and what follow-up is
needed.
_Avoid_: relying on chat memory, overwriting prior context, losing why a sales or care task was created

**Reply Signal Analysis**:
The structured analysis of how a person replies, derived from a message or short conversation window. It can include
intent, sentiment, emotion cues, tone, objection, urgency, purchase readiness, trust level, support risk, confidence, and
the exact evidence excerpt. It is an inference for operating decisions, not a guaranteed fact about the person.
_Avoid_: treating inferred emotion as truth, storing sensitive private details without need, using low-confidence signals to pressure a customer

**Invite Account**:
A role-limited account used to invite people, send group links, and execute invitation batches. It should not hold
ownership-critical permissions.
_Avoid_: host account, sales account, owner account

**Invite Join Rate**:
The share of successfully delivered invitations that result in a person joining the target group. It measures the
conversion power of the Invite Conversion Pack, source fit, and group Entry Promise together.
_Avoid_: total group size, link clicks alone

**Seven-Day Group Retention**:
The share of joined members who remain in the group seven days after joining. It separates curiosity-driven joins from
members who found the group relevant enough to stay.
_Avoid_: same-day join count, vanity member total

**Closed Broadcast Group**:
An owned Zalo group where only owner or deputies can send messages. It is optimized for controlled care, clean
announcements, sales handoff, and low-noise onboarding rather than public member discussion.
_Avoid_: measuring it as an open community, expecting organic UGC

**Interactive Community Group**:
An owned Zalo group where members are allowed to message and interact publicly. It is optimized for belonging, check-in,
UGC, questions, peer proof, and community-led conversion, but it requires active moderation.
_Avoid_: unmoderated open group, treating member messages as free-for-all traffic

**Community Moderation Bot**:
An automation-assisted account or agent that watches an Interactive Community Group for safety and quality signals,
helps enforce rules, escalates sensitive cases, and creates moderation tasks.
_Avoid_: owner account, sales closer, unsupervised ban machine

**Moderation Ladder**:
The ordered response path for a community violation, from allowing or logging a message through reminder, warning,
message deletion, member removal, and group block when needed.
_Avoid_: banning first by default, ignoring repeated issues, one punishment for every violation

**Moderation Task**:
A tracked review or action request created when a Community Safety Signal needs a human, policy, or approved queue action.
It records the group, message or member, detected signal, ladder level, recommended action, approval state, owner, and
resolution.
_Avoid_: deleting or banning without audit, leaving risky signals only in chat history, treating every flag as an immediate punishment

**Community Safety Signal**:
A message or behavior pattern in an Interactive Community Group that may harm trust, safety, or conversion quality, such
as spam links, external selling, harassment, health misinformation, privacy exposure, scam behavior, or repeated off-topic
disruption.
_Avoid_: treating every disagreement as a violation, relying only on keywords

**Group Care Sample**:
A controlled sample of recent posts or messages from a source or competitor group used to understand how that group is
nurtured: posting cadence, admin tone, CTAs, offers, comment handling, objections, and conversion moments.
_Avoid_: full chat scrape, message hoarding, member data extraction

**Owned Group Care Program**:
The content and interaction program for an owned Zalo group after members have joined. It combines a steady care rhythm
with time-bound campaign overlays so the group can retain trust, activate members, and create conversion moments.
_Avoid_: source group sampling, sales inbox care, random daily posting

**Group Care Rhythm**:
The shared content and interaction rhythm of a live group that keeps the group useful for everyone regardless of when
each member joined. It is the group-level care layer.
_Avoid_: one-time launch content, onboarding only, posting only when new members arrive

**New Member Onboarding Drip**:
The member-entry care flow for people who just joined a group. It can be silent in-group onboarding, private onboarding,
or a limited public welcome batch depending on group size, permissions, and campaign context.
_Avoid_: tagging every new member in busy groups, treating onboarding as the same thing as the group content calendar

**Silent Group Onboarding**:
The default onboarding mode for groups with continuous joins or clean-feed requirements. It uses pinned welcome, group
description, rules, FAQ, and periodic recap posts instead of tagging each new member publicly.
_Avoid_: public tag spam, repeated welcome clutter, forcing new members into immediate public interaction

**Private Onboarding Drip**:
A private message or inbox-based onboarding path used when the account has permission, relationship, or member intent. It
can deliver gifts, menu, FAQ, needs survey, or handoff to a Unified Private Care Bot Account without cluttering the group.
_Avoid_: unsolicited aggressive inboxing, running private sales without consent/context, duplicating group spam privately

**Public Welcome Batch**:
A low-frequency public welcome post for a batch of new members, usually without tagging each person, and ideally tied to
a program, challenge, campaign, or recap moment so it has value for the whole group.
_Avoid_: per-member public welcomes, welcome-only posts with no value, cluttering closed broadcast groups

**Invite-to-Care Handoff**:
The transition after a person joins a group from an invite, where the system preserves source, campaign, Entry Track, and
intent context so the right care path can continue through group content, private bot care, sales care, CTV care, or CSKH.
_Avoid_: dropping new members into a group with no follow-up context, treating every join as anonymous, restarting care from zero

**One-to-One Value Gift**:
A small personalized value item sent privately or through a care bot when permission, relationship, or member intent
allows it. It can be a menu, checklist, FAQ, coupon, sale kit, mini guide, or needs survey that gives immediate value
without cluttering the group.
_Avoid_: sending gifts without context, using gifts as bait-and-switch, turning private onboarding into spam

**Care Gift Eligibility Gate**:
The decision gate that decides whether a member should receive a One-to-One Value Gift, which account should send it,
which asset fits best, and whether sending now is safe. It checks permission, relationship, source, Entry Track, intent,
risk, and account role.
_Avoid_: sending the same gift to everyone, bypassing message permission, using sales accounts too early, ignoring spam/report risk

**Care Gift State**:
The lifecycle state of a One-to-One Value Gift after it is selected or sent, such as eligible, queued, sent, delivered,
opened, replied, clicked, claimed, ignored, bounced, opted-out, escalated-to-sales, or needs-follow-up.
_Avoid_: losing follow-up state, treating sent as success, sending repeated gifts without response

**Care Asset Library**:
The approved library of care assets available for group and private onboarding, such as posts, images, short videos,
guides, FAQs, menus, checklists, coupons, sale kits, and objection-handling snippets.
_Avoid_: ad hoc files, unreviewed health or income claims, assets with unclear owner/source, searching chat history for reusable content

**Sale Kit**:
An approved conversion support bundle used after a person shows enough intent or enters a CTV, referral, or partner path.
It packages the offer, proof, FAQ, objection handling, CTA, follow-up boundary, and safety notes needed by a private bot,
human sale, CTV, or partner operator.
_Avoid_: cold invite message, random caption folder, unapproved income or health claims, sending sales material before care context

**Sale Kit Pack**:
A versioned Sale Kit for one Entry Track, Lifecycle Stage, target persona, campaign, or partner use case. It points to
approved Care Assets and defines which trigger signals make it eligible, how it should be followed up, and which outcomes
should be measured.
_Avoid_: one universal kit for all customers, unversioned files, changing prices or policies without approval

**Sale Kit Eligibility Gate**:
The decision gate that checks whether a Sale Kit Pack can be sent now. It considers permission, Entry Track, Lifecycle
Stage, trigger signal, consent, opt-out state, risk, kit version, frequency, and sender fit.
_Avoid_: sending sale kits to every new member, ignoring complaint/support context, bypassing opt-out or frequency limits

**Sale Kit Follow-Up Sequence**:
A state-based follow-up path after a Sale Kit Pack is sent. It decides the next touch from delivered, clicked, replied,
ignored, order intent, CTV interest, partner interest, support need, lost, or opt-out states rather than from a fixed spam
schedule.
_Avoid_: chasing every silent user, repeating the same kit, follow-up during unresolved complaints

**Sale Kit Usage Log**:
The record of when a Sale Kit Pack or follow-up step was sent, by which account or bot mode, to which Customer Care
Profile, from which group/campaign context, with what trigger, outcome, and next action.
_Avoid_: measuring only final sales, losing which kit version caused a reply, relying on chat history to remember follow-up

**Next Best Care Asset**:
The single most relevant asset selected from the Care Asset Library for a member, group, or moment based on Entry Track,
source context, lifecycle stage, interaction, and risk. It prevents content overload by sending one useful next step
instead of a bundle of links.
_Avoid_: dumping many posts or videos at once, sending generic assets to every member, optimizing for content volume over fit

**Always-On Care Rhythm**:
The steady posting and interaction rhythm that keeps an owned group useful between campaigns, such as welcome posts,
routine tips, check-ins, feedback, polls, and soft handoffs.
_Avoid_: campaign-only posting, posting only when selling

**Campaign Overlay**:
A time-bound content sequence layered on top of the Always-On Care Rhythm for a concrete business goal, such as a
seven-day challenge, weekly group-buy campaign, CTV activation, referral drive, or point-of-sale recruitment.
_Avoid_: permanent content pillar, one-off sales blast

**Content Quality Gate**:
The review standard that decides whether generated group content can be queued, must be reviewed by a human, or should
be rejected. It checks group fit, segment fit, weekly continuity, CTA clarity, visual consistency, safety, duplication,
and sales pressure.
_Avoid_: publishing AI output directly, reviewing caption only, ignoring image-content fit

**Content Memory**:
The record of what an owned group has already posted, including topics, hooks, formats, CTAs, image styles, offers, and
performance. It prevents repetition and gives future content generation a history to build from.
_Avoid_: stateless content generation, repeating winning posts without spacing, relying on memory in chat

**Content Arc**:
A multi-week storyline for an owned group that keeps content moving through themes instead of repeating isolated posts.
Each week should have a theme, member action, soft conversion goal, and relationship to previous and next weeks.
_Avoid_: disconnected daily posts, endless tips, starting every week from zero

**Campaign Add-On**:
A new time-bound campaign or content route added to an existing Owned Group Care Program without replacing the group's
core identity, Always-On Care Rhythm, or previous Content Memory.
_Avoid_: renaming the group for every campaign, overwriting the base content plan, mixing unrelated promises

**Content Format Ladder**:
The planned progression of content formats for an owned group, starting with captions and images, then upgrading proven
topics into short videos, livestream clips, marketplace assets, longer education, or channel-specific engagement tasks
when the data supports it.
_Avoid_: producing video before the message is proven, treating every post as single-use content

**Cross-Channel Engagement Loop**:
A multi-directional operating loop where Zalo groups, TikTok, Facebook, Shopee, YouTube, website assets, and CRM flows
share tracked links and member actions so each channel can boost the others. Zalo is not defined as a content test
channel; it can seed discussion, validate demand, and activate engagement for external posts while external channels can
bring people back into Zalo groups, inbox, forms, shops, or CRM.
_Avoid_: one-way "Zalo post becomes video" thinking, copying the same caption everywhere, fake or forced engagement,
untracked link drops

**Destination Asset**:
The external or internal asset a Channel Boost Link points to, such as a TikTok video, Facebook post, Shopee product or
review page, YouTube video, livestream, form, landing page, sales inbox, or Zalo group link. It must be worth sending
attention to before a Boost Post is created.
_Avoid_: boosting low-value assets, broken links, unclear landing pages, assets that conflict with the group's Entry Promise

**Boost Post**:
The short post, message, or comment that introduces a Channel Boost Link and explains why members should act. It is
separate from the Destination Asset and must carry the right trust context, member value, CTA, and tone for the source
group or channel.
_Avoid_: treating the URL as the whole post, contextless link drops, generic captions reused across every group

**Boost Eligibility Gate**:
The review standard that decides whether a Destination Asset and Boost Post are allowed to become a Channel Boost Link.
It checks asset value, link health, Entry Promise fit, member value, CTA legitimacy, persona fit, current group safety,
tracking, expiry, and boost frequency.
_Avoid_: boosting every available asset, ignoring group mood, posting untracked links, sharing assets that create trust risk

**Channel Boost Link**:
A tracked link shared into a group or channel with a concrete voluntary action, such as watch a TikTok tip, comment on a
Facebook post, follow a live, save a video, review on Shopee, claim a voucher, vote on a topic, or return to a Zalo group.
It should include campaign, source group, source channel, destination channel, CTA, expiry, and expected member value.
_Avoid_: bare external links, asking for meaningless engagement, link spam, links without attribution

**Voluntary Engagement Task**:
The value-based action attached to a Channel Boost Link. It asks a member to do something specific and legitimate, such
as watching a useful clip, commenting with a real question, voting on a topic, saving a guide, leaving an honest review,
joining a live, claiming a voucher, or returning to a group check-in.
_Avoid_: fake comments, forced engagement, mechanical boosting, asking members to interact without clear value

**Occasional Boost Slot**:
A low-frequency supporting slot where a Channel Boost Link is shared inside group care or a campaign to activate a useful
external asset or bring outside attention back into the group. It is a small part of the content system, not a primary
posting rhythm.
_Avoid_: daily link posting, turning group care into cross-channel ads, treating every external post as boost-worthy

**Boost Publisher Role**:
The account or human role that publishes a Channel Boost Link with the right trust context. The default publisher is the
Group Engagement Bot Account speaking in the Group Host Persona; sale-heavy, review-sensitive, affiliate, CTV, or leader
boosts may need a Human Deputy Operator, Unified Private Care Bot Account, or credible leader/host account.
_Avoid_: anonymous link drops, using Invite Accounts as hosts, robot voice, mismatched sender persona

**Agent Job**:
A persisted Phase 1 work unit that lets Codex CLI, Claude Code, or another LLM worker pick up a bounded task such as
discovering sources, scoring candidates, analyzing care samples, generating content, building queued actions, running
approved queue items, or auditing a campaign. Agent Jobs coordinate work; outbound Zalo actions still go through the
Phase 1 action queue.
_Avoid_: prompt-only task, direct automation command, unsupervised Zalo mutation

**Execution Context Pack**:
The bounded context attached to an Agent Job: goal, use case, platform scope, allowed and forbidden action boundaries,
input data, expected output contract, required evidence, and Run Authorization policy.
_Avoid_: hidden assumptions, free-form agent prompt, tool manual

**Browser Discovery Adapter**:
A browser-controlled adapter, such as Playwright or Kimi WebBridge, used by an Agent Job to research platforms where
stable APIs are unavailable or insufficient: Facebook, TikTok, Google, landing pages, competitor funnels, public QR/link
flows, and logged-in web UIs. Its output is evidence, links, screenshots, notes, and candidates.
_Avoid_: mass browser messaging, stealth automation, replacing the Phase 1 action queue

**ZCA Fast Path**:
The preferred path for Zalo operations that already exist in `zca-js`, MCP, or Phase 1 HTTP APIs. Codex/Claude may use
this path for fast read, inspect, import, scoring, queue creation, dashboard, and authorized runner jobs. Mutating outbound
campaign actions still require Phase 1 queue and Run Authorization.
_Avoid_: using browser automation for Zalo tasks already covered by SDK/API, direct campaign mutation from an agent

## Flagged Ambiguities

**Group setup**:
Previously used to mean the beginning of the Zalo system. Resolved: group setup is only the execution step after
Market Intelligence Layer, Brand Strategy Layer, and Group Strategy are clear.

**Group Care Sample in MVP**:
Resolved as mandatory. Market Intelligence Layer is incomplete without a recent sample of group-care behavior, because
group names and member counts do not reveal how competitors or source communities nurture, convert, or retain members.

**Owned group care model**:
Resolved: owned group care is not just a content calendar. It is an Owned Group Care Program made of an Always-On Care
Rhythm plus Campaign Overlays, so groups stay warm between campaigns while still creating clear conversion moments.

**Group participation modes**:
Resolved: Closed Broadcast Groups and Interactive Community Groups are different operating modes with different metrics.
Interactive Community Groups can improve belonging, UGC, and insight quality, but they need a Community Moderation Bot,
human deputy oversight, and a clear Moderation Ladder.

**Automated content quality**:
Resolved: automated group content needs a Content Quality Gate and Content Memory. AI should generate from the group's
identity, current Content Arc, recent posting history, and campaign context instead of producing stateless one-off posts.

**Content format roadmap**:
Resolved: the MVP starts with captions and generated images for owned Zalo group care, but cross-channel is not a
one-way repurpose pipeline. Zalo groups are one node in a Cross-Channel Engagement Loop: they can seed discussion,
validate demand, and share tracked Channel Boost Links to TikTok, Facebook, Shopee, YouTube, or other assets; those
channels can also route people back into Zalo groups, sales inbox, CRM, or purchase flows.

**Finding groups vs. using groups**:
Resolved: Source Group Discovery is a read-first candidate-creation process. Joining, sampling, scanning members, and
inviting people are later guarded steps that require quality scoring, risk scoring, and Run Authorization.

**Public link directories**:
Resolved: directories such as ZoLink can widen discovery, but they should be treated as low-trust seed sources because
groups are often self-submitted. They are useful for keyword expansion and candidate capture, but they can still become
valuable if the group fits a concrete use case and passes sampling/scoring.

**Source scoring by need**:
Resolved: source scoring depends on the business goal. No channel is guaranteed to be 100% more trustworthy than another.
Every Group Candidate must be scored against the current use case, target segment, source context, group care behavior,
and risk profile.

## Example Dialogue

**Domain expert**: Before creating Zalo groups, we need to know who we are targeting and what pain points they have.

**Agent**: That belongs to the Market Intelligence Layer. We should not create groups from a spreadsheet alone.

**Domain expert**: The groups also need to match the brand, not just chase hot pain points.

**Agent**: That is the Brand Strategy Layer. Group Strategy should come from the overlap between customer demand and
brand positioning.

**Domain expert**: Then group setup happens after that?

**Agent**: Yes. Group setup creates and configures groups only after Group Strategy defines why each group exists.

**Domain expert**: We also need to read message samples from existing groups to know how they care for members.

**Agent**: That is a Group Care Sample. It is mandatory in MVP, but it should extract patterns rather than hoard raw
personal data.
