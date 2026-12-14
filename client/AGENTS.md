# AI Commerce Client

A conversation-first e-commerce interface built with Next.js. Users discover products, manage their cart and initiate checkout through an existing LLM agent and MCP server.

## Architecture

- **Next.js client → MCP server REST API:** authentication and session management.
- **Next.js client → LLM agent:** conversation messages, structured responses and connection lifecycle.
- **LLM agent → MCP server:** catalog search, cart operations and checkout through registered tools.

The backend is the source of truth for prices, inventory, carts, orders and payments. Inspect existing contracts before integrating; do not invent endpoints, message formats or authentication mechanisms. The client must not bypass the agent for operations intended to be executed through MCP tools.

## Frontend stack

- Next.js App Router and TypeScript
- Tailwind CSS and shadcn/ui
- TanStack Store (`@tanstack/react-store`) with React Context for distributing store instances
- Lucide React icons
- Emil Design Engineering skills for interaction design and motion

## Design direction: Linear-inspired commerce

**Linear is the primary visual reference.** Study [Linear](https://linear.app/) for its restraint, typography, precise alignment, quiet surfaces, subtle borders and responsive interactions. Adapt these principles to a consumer-facing shopping assistant rather than reproducing an issue tracker or copying Linear's branding.

The chat remains the central experience. The interface should feel like a carefully engineered product: fast, quiet, minimal, cohesive and trustworthy. Product imagery and prices should receive more visual emphasis than surrounding interface chrome.

### Component foundation

- Use shadcn/ui primitives for buttons, inputs, dialogs, sheets, tooltips, menus, popovers, skeletons, alerts and other standard controls.
- Prefer a compact, neutral shadcn preset such as Nova if initializing a new configuration. Preserve an existing preset and component base unless a migration is explicitly requested.
- Use semantic shadcn tokens and Tailwind utilities. Do not hardcode colors throughout components.
- Use Geist or the existing sans-serif font, Lucide icons and consistent component variants.
- Preserve keyboard behavior, accessible names and focus management provided by the primitives.
- Compose feature components from primitives rather than introducing another component library.

### Visual tokens

These are proposed project tokens inspired by Linear, not official Linear brand values. Map them to the installed shadcn theme format and verify contrast in the rendered interface.

| Token | Dark | Light |
| --- | --- | --- |
| Background | `#101113` | `#FAFAFB` |
| Sidebar | `#151619` | `#F2F3F5` |
| Card / elevated surface | `#191B1F` | `#FFFFFF` |
| Foreground | `#F1F2F4` | `#17181B` |
| Muted foreground | `#A0A3AD` | `#626670` |
| Border | `#292C32` | `#E2E4E9` |
| Hover / muted surface | `#22242A` | `#EBEDF1` |
| Primary action background | `#6265D5` | `#5154C6` |
| Primary action foreground | `#FFFFFF` | `#FFFFFF` |

- Design dark-first, with an equally intentional light theme. Respect the user's theme preference.
- Use the indigo accent sparingly for primary actions, selected states and focus indicators. Do not use it as decoration.
- Use semantic success, warning and destructive colors with text or icons; validate contrast separately for each theme.
- Use a 4px spacing scale, subtle one-pixel borders and restrained shadows.
- Prefer 6–8px radii for ordinary controls, 8–12px for cards and 12–16px for the composer. Avoid making every element pill-shaped.
- Use 14–16px chat body text, 13–14px control labels, 12px metadata and 24–32px welcome headings. Use tabular numerals for prices.

### Desktop layout

- Full-height application shell with a quiet sidebar (approximately 240–260px), thin header and conversation viewport.
- Sidebar contains a new-chat action, conversation navigation only if supported by the backend, and account controls. Do not fabricate history.
- Keep the conversation column approximately 800–880px wide with responsive gutters.
- Place a cart entry point in the header. A cart drawer may expose authoritative cart details when supported by the existing contract.
- Keep the composer anchored below the independently scrolling message list; avoid nested page scrolling.
- Favor an open assistant response layout. Use a restrained surface for user messages, rather than enclosing every response in a large card.
- Avoid dashboard grids, oversized navigation, unnecessary branding and decorative hero sections.

### Mobile layout

Use a shadcn Sheet for collapsible navigation and cart surfaces when appropriate. Preserve access to the composer, account and cart; respect safe areas and virtual keyboards. Adapt product collections to the available width without horizontal page overflow. Use comfortable touch targets and avoid hover-only actions.

### Chat and composer

- The initial empty state uses a short welcome heading, concise guidance and a few functional shopping suggestions.
- Distinguish user and assistant messages through alignment and subtle surface contrast, not excessive bubbles or avatars.
- Provide a multiline composer, clear send state and keyboard behavior (Enter to send, Shift+Enter for a new line, respecting IME composition).
- Render text and supported structured responses as dedicated components. Never display raw tool JSON as normal conversation content.
- Keep streaming and processing feedback quiet and stable. Only offer stop/cancel when supported by the agent.
- Auto-scroll when the user is near the bottom; do not pull users away from older messages. Offer a jump-to-latest control when appropriate.
- Prevent accidental duplicate sends and clearly distinguish failed delivery, reconnecting and expired-session states.

### Product discovery

- Use product cards with consistent image aspect ratios, readable product names, prominent prices and useful contextual actions.
- Use neutral image backgrounds and `object-contain` when appropriate; product imagery is the visual focus.
- Use responsive product collections inside the conversation, not a separate dashboard or storefront.
- Keep price and availability grounded in backend responses. Do not fabricate ratings, discounts, inventory or delivery estimates.
- If add-to-cart controls are provided, route actions through the supported agent interaction contract, not invented direct MCP tool calls.
- Keep hover and press feedback subtle; avoid animated card stacks and promotional gradients.

### Cart and checkout

Show supported line items, quantities, prices, charges, subtotal and final payable total with clear hierarchy. Use compact rows, separators and one obvious primary action. Provide pending, failed and confirmed states. Only report successful checkout or payment when authoritative backend data confirms it; assistant prose alone is not confirmation. Avoid unsafe automatic retries of transactional operations.

### Motion and interaction

Apply Emil Design Engineering guidance selectively. Read the actual installed skill instructions before use; skill names and availability may vary by installation.

- `emil-design-eng`: component and interaction polish, if installed.
- `apple-design`: intuitive feedback and fluid interactions, where relevant.
- `animate`: purposeful transitions and easing.
- `animation-performance`: performance review for motion-heavy interactions.
- `animation-vocabulary` and `ask-emil`: when useful for selecting patterns or skills.

Default to immediate feedback for frequent actions, short transitions around 120–200ms for ordinary controls, and around 180–250ms for larger surfaces when appropriate. Use ease-out for entrances and faster exits as starting points. Prefer transform and opacity; respect reduced-motion preferences. Avoid repeated entrance animations, animating every streamed token, large staggered lists and unnecessary bounce. Tailwind is the styling mechanism; do not introduce a separate animation library without a demonstrated requirement and approval.

### Loading, errors and accessibility

Use stable skeletons, inline processing indicators and targeted alerts. Provide custom `not-found.tsx` and `error.tsx` matching the same visual system, plus loading and root error boundaries where appropriate. Show useful recovery actions for network, authentication and agent errors. Do not expose raw internal errors.

Use semantic HTML, visible keyboard focus, accessible labels, appropriate dialog behavior, sufficient contrast and reduced-motion support. Avoid announcing every streamed token to assistive technology. Verify mobile and desktop layouts in both themes.

## Code organization

Keep the existing root or `src/` convention; do not create duplicate directory trees.

```text
src/
  app/          # Routes, shared layouts, Next.js special files
  components/
    ui/         # shadcn primitives
    common/     # Reusable application components
    layout/     # Application shell and navigation
    chat/       # Conversation, messages, composer
    product/    # Product cards and collections
    cart/       # Cart presentation
    checkout/   # Checkout presentation
  store/        # Domain stores and Context providers
  hooks/        # Reusable hooks
  utils/        # Pure helpers
  actions/      # Server actions grouped by backend service
  providers/    # Application-wide providers
  types/        # Shared contracts
  constants/    # Shared configuration
```

- Keep pages and layouts lightweight; put UI components in `components/`. Use one component per file and PascalCase names for application components. Preserve shadcn-generated naming conventions.
- Provide explicit `index.ts` barrel exports for applicable module folders. Exclude Next.js route folders and internal modules when appropriate; avoid circular imports and mixing server-only and client-only exports.
- Use Server Components by default and minimal Client Component boundaries. Read the installed Next.js documentation before implementing framework-specific features.
- Use domain-scoped TanStack stores with React Context providers and granular subscriptions. Keep local UI state local; do not share user-specific state across server requests. Reset user/session-specific state on logout or session change.
- Use server actions for backend requests and the agent connection hook for WebSocket communication. Validate external data, clean up connections and never expose private credentials. Do not add service wrappers around actions.
- Use Tailwind only for application styling. Keep `globals.css` limited to Tailwind/shadcn initialization, theme tokens and required framework configuration. No custom component CSS, SCSS or CSS-in-JS.
- Write straightforward, strict TypeScript. Avoid `any`, duplicated abstractions, unused code and speculative dependencies.
- Give each function one responsibility. Split hooks and functions when they combine unrelated responsibilities.
- Organize server actions under `src/actions/<service>/`, with each action in its own file and an `index.ts` entry point per service. Keep login, OTP verification and each session action separate.
- Use `src/app/(routes)/(home)`, `src/app/(routes)/(auth)/login`, `src/app/(routes)/(auth)/verify`, and `src/app/(routes)/chat/[session]` for the home, authentication, and individual conversation pages.

## Development and verification

Read `AGENTS.md` and the design section of this README before UI work. Inspect `components.json`, existing components and relevant installed design skills. Preserve Next.js-generated instructions in `AGENTS.md`.

Use the package manager and scripts already configured in the repository. Inspect `package.json`, lockfiles, and backend configuration before choosing install/start commands or environment variables. Do not invent secrets or service URLs.

Before marking a feature complete:

- Run configured type checks, lint, tests and a production build when appropriate.
- Review actual rendered desktop and mobile interfaces when browser tools are available.
- Verify dark/light consistency, keyboard navigation, loading, empty, error, reconnection and session-expiration states.
- Verify catalog, cart and checkout rendering using supported backend contracts, including failures and duplicate-submission handling.
- Remove dead code, unused imports, mock substitutes and unnecessary styling.

## Design anti-patterns

Avoid generic AI gradients, glassmorphism, excessive shadows, overly rounded components, decorative badges, oversized typography, inconsistent spacing, excessive card nesting, distracting motion, non-functional controls and fake transactional data. Do not imitate Linear's issue-tracking structure or branding. The goal is Linear's level of visual discipline applied to a natural shopping conversation.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
