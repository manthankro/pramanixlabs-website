# Pramanix Labs UX principles review

**Reviewed:** 14 December 2026
**Reference:** User-supplied 58 UI principles and text-animation guidance.
**Scope:** Homepage, primary navigation, capabilities directory, project directory, project enquiry form and route transitions.

The reference says to choose the principles that fit each screen. All 58 were considered below; principles that depend on a feature the site does not have are marked not applicable instead of being added as decoration.

## Changes applied

- The primary header stays available while scrolling a long page. The home logo and familiar section links remain easy to reach.
- Touch targets are at least 44px for the menu, links, primary buttons and agent scenario controls. Service and project rows are at least 56px tall.
- Service and project entries use native `<details>` disclosures. Their `[+]` / `[-]` signifiers, visible status, keyboard behavior and inline descriptions support recognition and progressive disclosure.
- Route changes enter from the right; browser back enters from the left. The initial page load remains still, and reduced-motion users get no route animation.
- The hero headline gets a one-time 680ms rise. The manifesto reveals words once with a 120ms stagger. Both settle to a static readable state; reduced motion disables entrance animation.
- Project enquiry uses the real network result, keeps entered values on error, and does not claim success for the email-draft fallback. A spinner waits 300ms before appearing and stays visible for at least 500ms once shown.
- Form fields use labels, appropriate autocomplete and email input types, native required checks, and sensible length limits. The service choices are visible in a select menu.
- Project statuses remain visible in the directory; motion and accent color do not stand in for status text.

## Part 1 — Motion and feedback

| # | Principle | Review |
|---:|---|---|
| 1 | Squash and stretch | Not used for navigation or text; elastic motion would distract from this restrained interface. |
| 2 | Anticipation | No complex motion needs a wind-up; controls respond directly. |
| 3 | Stagger | Applied to the manifesto word reveal at 120ms, once when it enters view. |
| 4 | Follow through | No multi-part animated object requires settling motion. |
| 5 | Slow in, slow out | Applied through ease-out for entering route and headline motion. |
| 6 | Moving in arcs | Not applicable to the directory and form controls. |
| 7 | Secondary action | Avoided; no decorative flourish competes with primary actions. |
| 8 | Snappy timing | Directory hover feedback uses a short transition; route and headline motion finish within 680ms. |
| 9 | Exaggerated feedback | Row hover inverts its surface and text; focus has a visible outline. |
| 10 | Solid drawing in 3D | Existing illustrative product/agent scenes remain available; no 3D effect is required for directory rows. |
| 11 | Origin awareness | Menu and row states change in place; no detached popover animation was added. |
| 12 | Fitts's law | Main touch controls meet a 44px minimum; directory summaries are 56px tall. |
| 13 | Rubber banding | Not applicable; no draggable bounded surface. |
| 14 | Hick's law | Six capabilities and five projects are grouped into named, scannable lists; contact remains a prominent action. |
| 15 | Von Restorff | Cyan is reserved for the brand mark and small focus/accent details. |
| 16 | Doherty threshold | Submission feedback is immediate text; the spinner is delayed to avoid a flash on fast responses. |
| 17 | Interruptible motion | Native disclosures can be opened and closed immediately; scroll-linked work remains user-controlled. |
| 18 | Fast closing | The mobile popover has a visible close button and browser-native Escape/outside dismissal. |
| 19 | Peak-end rule | Successful inquiry ends with a clear confirmation and a way to send another message. |
| 20 | Frequency of use | Repeated navigation and form actions use restrained feedback rather than repeated showy motion. |

## Part 2 — Structure and interaction

| # | Principle | Review |
|---:|---|---|
| 1 | Visual stability | Product stage dimensions are reserved; directory rows expand inline without replacing the page. |
| 2 | Shared element transition | Not required for the current route set; page transitions use a small directional movement instead. |
| 3 | Chunking | Services and products are numbered and grouped; project names, category and status have separate visual roles. |
| 4 | Direct manipulation | No drag interaction is necessary for the content shown. |
| 5 | User control and freedom | Disclosures close on repeat activation; the mobile menu can be dismissed; form errors preserve input. |
| 6 | Odometer effect | No live numeric counters are presented. |
| 7 | Menu aim | No nested hover menu is used. |
| 8 | Skeleton screens | No artificial skeleton is added to fast static content; loading states appear only for real admin or form work. |
| 9 | Elevation | Flat outlined rows follow the requested resource-page reference; no false draggable elevation. |
| 10 | Scrim | The mobile menu uses a solid black full-screen surface to keep this reference's quiet directory look. |
| 11 | Shape morphing | No shape-changing action is needed to explain this site's controls. |
| 12 | Illusion of completeness | No partially cut-off carousel/card row is used; all service and project entries are present. |
| 13 | Inline validation | Native browser validation handles required and email fields before submission. |
| 14 | Inertial scrolling | Native page scrolling is retained; smooth scrolling is disabled for coarse pointers and reduced motion. |
| 15 | Change blindness | Product state is written in text and remains visible next to its project. |
| 16 | Progressive disclosure | Long service and project descriptions open inline on demand. |
| 17 | Common fate | Existing motion links related process elements; disclosures keep related descriptions inside their row. |
| 18 | Visibility of system status | Project states, form sending, error and success states are explicit text. |
| 19 | Toast stacking | No toast system is needed; messages stay with the form that caused them. |

## Part 3 — Interaction heuristics

| # | Principle | Review |
|---:|---|---|
| 1 | Scroll snap | Not applicable; the service carousel was replaced by a complete directory list. |
| 2 | Jakob's law | Applied: logo links home, main sections are in the expected header/menu locations, and the header remains available. |
| 3 | Object constancy | Not applicable; project/service lists do not sort, filter or reorder. |
| 4 | Labor illusion | Only real request sending is labelled as work; no simulated progress steps or artificial waiting. |
| 5 | Poka-yoke | Required fields, email type, length limits and visible fallback reduce avoidable submission errors. No destructive flow exists. |
| 6 | Hover delay | No essential information is hidden in tooltips or hover states. |
| 7 | Goal gradient | No onboarding checklist or multi-step setup flow exists. |
| 8 | Spatial model | Applied to route entry/back direction; reduced-motion preference removes movement. |
| 9 | Tesler's law | The contact form asks only for name, email, service and project details; browser autocomplete fills what it can. |
| 10 | Sticky headers | Main header remains sticky; the project and service lists are short and do not need nested sticky titles or an index strip. |
| 11 | Feedforward | Required labels, button wording and `[+]` markers show what a control will do before activation. |
| 12 | Fling | No bottom sheet is used; the mobile navigation has a visible close button. |
| 13 | Spinner delay | Applied: 300ms before appearance, minimum 500ms visible after it appears. |
| 14 | Common region | Each disclosure has one clear border; descriptions share that row instead of introducing nested cards. |
| 15 | Recognition | Services, projects, statuses and form choices are listed or selected visibly rather than requiring memorized codes. |
| 16 | Signifiers | `[+]` / `[-]`, focus outlines, menu controls and action arrows identify interactive elements. |
| 17 | Proximity | Labels sit with their fields; descriptions and links stay inside their corresponding expanded rows. |
| 18 | Postel's law | Standard email input and browser validation are used; the site does not add phone/address formats that have no business need. |
| 19 | Aesthetic-usability | Black, white and the owner-supplied cyan accent are consistent; controls retain visible status and focus states. |

## Text animation selection

The supplied animation guide recommends choosing effects that fit the text. The hero uses a restrained mask-rise-style entrance, and the brand manifesto uses a once-only word reveal. Split-flap, scramble, RGB glitch, rotating words and text-on-a-path were not added because they would reduce legibility or add motion without helping visitors understand the studio.

## Verification boundary

Source review and the production build can confirm implementation behavior and compilation. Native disclosure/menu semantics, the reduced-motion rules and the mobile preview were inspected. Formal keyboard-only, assistive-technology, Lighthouse and real-device checks remain separate launch checks.
