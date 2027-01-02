# My Tax SA · Product and engineering charter

This is the agreed design direction from rounds 1–11. See [status](STATUS.md) for what is implemented. The public benefit is a simple answer with an inspectable evidence trail, useful to a learner, taxpayer, pensioner or researcher. Success means a visitor can explain a figure, its period and what it represents without assistance.

## Foundations · Q1–20

- 1–6. Start with R100 in a neutral, independent, account-free guide. English first, ready for translation. Keep salary local. Adapt to low-data devices. Build the data pipeline alongside the installable app.
- 7–13. Lead with the current plan, separate actuals and show data gaps. Give the landing page a tactile sculpture. Towns resolve to labelled municipal authorities with separately attributable projects. Cover all provinces and available municipalities. Support employees, employers, retirement and medical adjustments. Use portable PostgreSQL and scheduled imports, no external launch yet.
- 14–20. Entry through a piece should keep the visitor's focus. Installed entry opens Spending and public links open the relevant record. Four stable tabs cover Spending, Places, Tax collected and My tax. Use a calm tactile palette, searchable map and list, comparable trends, and optional private personalisation. Personal allocations are proportional illustrations.

## Questions people should be able to answer · Q21–34

- 21–25. A tap gives a short answer, then a summary, then detail. Subdivide a stack only with verified components. Switch between R100, actual value, percentage, per capita and personal share. Explain pooled revenue, borrowing, outstanding debt and interest separately.
- 26–30. Give projects dated profiles and timelines. Show evidence for changes, never infer guilt. Resolve supplier identities conservatively. Offer nearby projects with manual search or explicit location consent. Include a contextual plain-language glossary.
- 31–34. Separate budget and marginal-tax experiments from official reports. Use curated insights and public-only share cards. Save favourite items locally and reveal new versions on return.

## Visual language · Q35–50

- 35–40. Rounded ceramic square layers, stable category colours and icons, realistic bevels and soft contact shadows. Rotate, separate, select and reset with button equivalents. Reserve elaborate motion for meaningful transformations. Use South African geography and currency naturally.
- 41–45. Geist Serif display headings and hero figures, Geist UI text and tabular sans figures with dimmed precision, Geist Mono only for tiny metadata, local assets and responsive type. Show compact amounts with precise source detail. Floating phone tabs, collapsible titles, remembered routes, accessible sheets, direct inputs and restrained confirmations.
- 46–50. Motion for interface changes and Three.js for geometry. Keep interactions interruptible, honour reduced motion, opt in to haptics, default silent. Give larger displays a sidebar. Follow device theme or explicit choice. The owner selected [ourRand](brand-guidelines.md) with a four-leaf mark and the tagline “Where our money goes.” Clearance remains open under S04. My Tax SA remains the project name.

## Offline system · Q51–70

- 51–55. Searchable Explore directory, optional pins and visibility, no card clutter, self-contained features with shared components, universal search across downloaded records.
- 56–62. Offline core after setup. Optional region, history, documents, maps and comprehensive packages show sizes and support recovery. Prioritise saved items. Keep offline status quiet and dates visible. Data saver, Balanced default and Comprehensive modes. Selectable offline boundaries with optional detailed vector maps.
- 63–66. No advertising, behavioural tracking, external salary processing or location history. Explicit encrypted profile saving and backup only. Manage personal storage independently from replaceable downloads.
- 67–70. React, Vite, Three.js, Tailwind and shadcn/ui. Target typed routing, shared controls, local IndexedDB, service workers, searchable versioned packages, Fastify, PostgreSQL/PostGIS and scheduled workers. Validate replacements atomically. Aim for useful content within two seconds on a measured mid-range phone and smooth adaptive rendering. Optional installation with Chrome iOS and Android guidance.

## Trust · Q71–95

- 71–76. Every amount should disclose its calculation, units, publisher, coverage, stage and date. Proposed, authorised, adjusted, awarded, contracted, spent, paid, completed and audited are different states. Prioritise ten comparable years and explicit inflation and population denominators. Quarantine ambiguous discrepancies. Label preliminary, partial, calculated and unavailable figures.
- 77–80. Teach public funding flows without inventing connections. Show responsibilities, municipal revenue and expenditure, financial condition and local activity. Compare similar authorities with contextual warnings.
- 81–85. Preserve Auditor-General terminology, separate exceptions from fraud and offer an accountability directory. Keep anomaly detection internal until verified. Restrictions need legal review, identity, date and source checks. Outcomes need careful interpretation.
- 86–90. Daily checks for budget releases, awards, amendments and restrictions. Weekly municipal, infrastructure and audit checks. Monthly macroeconomic and tax statistics checks, extra checks near tax changes. Separate protected administration, automatic routine validation, human approval of sensitive rules and discrepancies, immutable history and public source health.
- 91–95. Moderated factual correction reports first. Defer public evidence until safeguards exist. Export cited CSV, JSON and printable summaries. Consider a licensed public API later. Publish independence, funding, correction and conflict policies.

## Long-term direction · Q96–130

- 96–100. Independent free public core with possible future institutional services. Launch without monetisation. Explore open core after rights review, keep trademarks separate, stay focused on South Africa.
- 101–105. Optional contextual assistant calls only validated tools. Cite verified results and abstain when uncertain. Keep reviewed help available locally. No separate mascot.
- 106–110. Translate progressively with human review including an eventual SASL programme. Plain, simplified and technical explanations share the same facts. Listen controls, WCAG 2.2 AA and optional Simple View.
- 111–115. Account-free offline teaching packs, short guided stories, constrained budget experiments and optional learning challenges. Avoid engagement pressure.
- 116–120. Validate a small-beta target under R1,000/month excluding labour and optional AI. Portable containers and public CDN with appropriate local hosting. Privacy-preserving operational metrics only. Retain cached records through outages.
- 121–128. PWA first. Evaluate native shells and private widgets later. Updates inbox before optional push. Desktop research tools, stable public links, indexable pages, naming clearance and documented transparency.
- 129–130. Deliver in working slices. Require real data, functioning controls, offline testing, security, accessibility, maintenance and real-user checks before public release.

## Screen contracts · Q131–168

- 131–134. A headline, sentence, interactive R100 object and entry action. Optional three-part scrolling story, inline salary and continuous entrance into Spending.
- 135–140. Rounded square ceramic slabs, orthographic view, accurate thickness and accessible small targets. Stacked, exploded and list presentations. Contextual labels. Use only for parts of a real whole. Interpolate changes while numbers update immediately.
- 141–145. Scrolling Spending layout with collapsing context, category peek, deeper summaries and dedicated profiles. Retain compatible selection, year, tab and scroll history.
- 146–150. Selectable geographical relief, metric overlays with legends, search and labelled boundary hierarchy. Map and expandable list with subtle provincial artwork.
- 151–156. Salary first, monthly or annual, age and optional adjustments. Separate gross, deductions, net and illustrative use. Private example and reset. Employer costs kept distinct.
- 157–160. Select the chart by question. Use lines for trends, ranked bars, flows, timelines and maps. Provide scrub, tap, keyboard, expand, tables, export and meaningful transitions.
- 161–165. Consistent icons and original illustrations, subtle feedback, real progress and recovery guidance. Maintain a development-only component reference.
- 166–168. One purpose, one focal point, one obvious action. Advanced tools in Explore. Test education discovery, net pay, municipal projects, health spending and source export with representative people.

## Ask and Listen · Q169–198

- 169–172. One-tap contextual chat and search, expandable phone sheet or desktop side panel, removable context and relevant questions.
- 173–177. Short answers with interactive components, structured follow-ups and controlled navigation. Confirm consequential actions. Decline unsupported claims.
- 178–182. Reviewed local question engine, optional semantic matching and later experimental local generation. Free-only dependencies, validated retrieval, citations and least-privilege salary access.
- 183–191. Manage local system voices and optional shared downloadable engines, preview clips, language-specific currency and pronunciation checks, transcript controls and an unobtrusive player. Silent by default. Later opt-in microphone and hands-free modes.
- 192–198. Private session by default, optional encrypted history, dated research snapshots, one settings area and bounded memory. Use Ask My Tax SA, contextual assistance without unsolicited prompts. Initial guided answers, free matching and tested local speech before advanced voice or generation.

## Delivery · Q199–225

- 199–205. Production foundations in a pnpm/Turbo workspace. Maintain AGENTS.md and this record. Independent refinement of the Porcelain direction with optional Precision and Playful treatments. Review identity, core flows, exploration and final quality. Avoid generic dashboard decoration.
- 206–209. Demonstrate a complete R100 journey with payroll, primary datasets, sources, chat, voice and offline reload. First milestone targets real regional records and monitoring. Defer broad procurement, supplier matching, advanced models, full curriculum, all languages and store distribution. No fictional production records.
- 210–213. Credential-free lightweight development plus optional local full services. Keep raw, normalised, checked and published layers. Source adapters and change review before material publication.
- 214–217. Finance tests at boundaries, visual regression from 320 to 1920 px, offline failure recovery and formal security review. Production administrators require hardened authentication and permissions.
- 218–225. Owner-led administration with future separation of duties. Local development only until external approval. Document operations, challenge risky changes, fix defects, maintain an honest tracker, continue through authorised milestones and distinguish preview from public readiness.


## Current design direction

The latest visual brief supersedes the initial sidebar and miniature stack logo. Keep the four destinations (Spending, Places, Collected, My Tax) in a floating icon-only pill dock with Phosphor regular icons for inactive destinations, filled white/cream icons for the active destination and a spring layoutId indicator. Use a translucent native-style top bar with 40 px circular back and Settings buttons, a centered budget-year dropdown on landing and Spending, a National/province dropdown on Places and static period titles elsewhere; theme selection lives in Settings, not the header. Open with an editable "Where does your R100 go?" editorial headline, subtle dot grid and a lazy-loaded chamfered/segmented R100 dial with touch scrub, snap and a readable reduced-motion/WebGL-off 2D alternative. Use Ink (#000000 canvas, #141416 surfaces, #242429 raised indicator, #262629 hairlines, #F3EFE6 / #FFFFFF primary, #A1A1AA secondary) and Paper (#EEEBE4 canvas, #F6F4EF surfaces, #CFCAC0 hairlines, #0D0D0D primary, #5A5650 secondary) themes, Geist Serif editorial display figures and Geist tabular sans figures with dimmed trailing digits, units and commas (mono only for tiny metadata/indices), Phosphor icons only, icon before text on non-directional buttons and trailing arrows for directional actions, and rounded squircle/shadcn-style controls with equal fixed heights (44 px primary/secondary, 40 px circular icon buttons and chips). Settings is a grouped iOS-style sheet: Preferences (Appearance System/Ink Dark/Paper Light, Default Fiscal Year, Number Format), Data & Sources (Coverage & Freshness, vulekamali, eTenders OCDS (ocds-9t57fa), Stats SA, Offline Cache) and Privacy & About (Local-Only Tax Calculator with Zero PII, About, App Version). App routes carry a visible local-only Ask My Tax SA composer above the dock that opens a bottom drawer with streamed deterministic answers, suggestion chips and provenance links, never sending or storing questions. Spending uses a category scrubber and glowing capsule columns that fill an actual inside a translucent budget sleeve with a delta pill. Places is a horizontal 3D-tilted province/metro deck with swipe or pointer movement, drill-down sheets, Full/Partial/Baseline only coverage badges and official vulekamali/eTenders OCDS provenance links. The landing uses an editorial hero with a serif "Where does your R100 go?" headline, hero facts strip, numbered explore cards and a three-stage sticky scroll story (R100 capsule, Harmonic Pulse timeline, interactive revenue fan). Spending uses category chips and glowing capsule columns with dimmed decimals; Places uses serif province titles and illustrated landscapes with scroll-linked depth; Collected presents SARS receipts with a serif total and selectable revenue fan; My Tax pairs a serif take-home figure with the private Tactile Repack. My Tax remains client-only, versioned by tax year and explicitly private. Keep the national view and individual administrative outlines navigational, never area-weighted financial comparisons. Prefer direct amounts, short labels, clear recovery, WCAG AA contrast in both themes and a reduced-motion alternative to each interaction.

### Audit follow-up decisions

- Paper secondary text is #5A5650 so inactive chips, year pills and segmented options pass WCAG AA. Body copy has a 12 px floor; labels with less important status use a quieter eyebrow rather than tracked capitals.
- On screens 1100 px and wider the Ask composer and dock move into the right margin instead of floating over the chart; phones and tablets keep the centred pill.
- Theme defaults to System. Browser Back closes an open sheet, tab switches keep the year, layer and scroll state, and story stages are 44 px buttons.
- Ask declines questions about entities it cannot identify, answers two-part questions separately, shows an illustration for a monthly-pay question, accepts Afrikaans keywords and links each answer to the view it cites. The 2024/25 comparison classification is not mapped onto R100 categories by name.

## Report updates

Each national report has its own review cycle. Keep the last approved data when one source changes or fails. In Tax collected, changing a collection year updates national figures only. Residence assessments keep their own period and denominator. In Infrastructure, compare estimated costs within a list and filter by reported stage. Never infer percentage completion or payments from project stage.
## Spending comparisons, procurement and following

Compare the same reporting year and scope across Treasury editions. Show the budget reserve in the explanation of the total. Keep the exact numbers available by tap and show the difference in rand and as a percentage of plan. Only use matched project identities for timelines. Keep follows on this device. Contract values must never be treated as payments or joined to projects by keyword.

## Cross-app motion and charts

Spending and My Tax share a rotatable stack. Thickness represents budget share. Drag to rotate, separate layers for inspection or use the labelled controls. The personal view applies the same proportions to estimated PAYE as an illustration. Reduced motion or unavailable WebGL gives a flat view. Places uses illustrative scenery, with assessed tax amounts labelled separately. Collected uses a selectable fan. Project histories show dated observations without inferring progress between reports.

### Spending layout

Keep the selected amount and layer controls together. Phones use a horizontal category picker. Wide screens align the stack with all ten amounts and scale comparison bars to the largest share. Within a category, year bars share one scale from zero to that category's peak. Link rounded figures back to Budget Highlights. Keep revised estimates and future plans labelled separately.

### Reading public figures

Keep the [metric inventory](METRICS.md) and its source records current when figures change. Provincial residence assessments are amounts of personal income tax. Local spending totals for different years belong in a history, with costs and revenue grouped separately. Each local amount opens its Treasury query. A missing entry is distinct from a reported zero. Use zero tiles for a zero amount and keep the precise labelled share available.

### Fractional R100 tiles

The landing grid always contains 100 tiles. A boundary can split a tile across several categories. Represent the smallest positive share proportionally, and keep the named controls and amounts accessible even when a fragment is too narrow to tap. The published total determines the readout. Use the same category colours in the grid, Spending and My Tax. Personal allocations illustrate pooled spending financed by taxes, other income and borrowing.

## Plan vs spending

Use the original plan and reported outcome for the same financial year. Keep the R100 categories separate. Place exact amounts and direction above the chart and explain who was counted, the reserve and publication dates in the report sheet. Never treat a variance alone as evidence of waste.

## Budget years

Changing the year from a category keeps that category selected. An estimate stays an estimate after year-end. The R100 view uses one publication across its four years. A newer summary or departmental adjustment cannot replace one of its totals. Ask should explain unavailable stages and years instead of substituting the selected plan.

## Tax collected

Changing the collection year moves the total and the fan together, preserving the selected tax. Keep the timeline range independent. The province section stays on its own assessment year and can switch units. Never use residence as a breakdown of national cash receipts or interpret an absent unknown-address row as zero.
