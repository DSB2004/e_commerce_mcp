# Implement the Conversational E-Commerce Frontend

## 1. Objective

Build a complete, production-quality Next.js frontend for the existing MCP-powered conversational e-commerce application.

The MCP server and LLM agent have already been implemented. Your responsibility is to build the frontend and integrate it with the existing backend infrastructure.

Do not unnecessarily modify the backend, introduce new backend functionality, or change existing API contracts.

The application must strictly follow the architectural, coding, component, state management, styling, and design requirements defined in `AGENTS.md` and `README.md`.

Linear is the primary visual design reference. Use shadcn/ui, Tailwind CSS, TanStack Store, and the relevant installed Emil Design Engineering skills.

## 2. Mandatory Repository Inspection

Before writing any frontend implementation, thoroughly inspect the repository.

Identify the following:

- Next.js frontend application.
- MCP server implementation.
- LLM agent implementation.
- Existing documentation and configuration files.
- Installed dependencies and agent skills.

Read `AGENTS.md` and `README.md` completely.

Read the relevant documentation for the installed Next.js version from `node_modules/next/dist/docs/`.

Do not rely on assumptions about older versions of Next.js.

### MCP Server Inspection

Inspect the MCP server to understand:

- REST API endpoints.
- Authentication middleware.
- Email authentication flow.
- OTP generation and verification flow.
- Access token and refresh token handling.
- Token refresh mechanism.
- Session creation endpoints.
- Session verification endpoints.
- Previous conversation retrieval endpoints.
- Conversation history response structures.
- Session token expiration and lifecycle.
- Request and response validation schemas.
- Error response structures.
- Error code enums.
- Product catalog tools.
- Cart management tools.
- Checkout tools.
- Billing and shipping address schemas.
- Razorpay integration.
- Payment verification and webhook processing.
- Session termination logic.

### LLM Agent Inspection

Inspect the agent to understand:

- WebSocket connection establishment.
- WebSocket authentication and session validation.
- Session token transmission mechanism.
- Incoming message schemas.
- Outgoing message schemas.
- Structured response types.
- Tool call result formats.
- Product catalog response formats.
- Cart response formats.
- Checkout response formats.
- Razorpay payment information.
- Error code enums.
- Session termination events.
- Payment completion events.
- WebSocket connection termination behavior.
- Conversation persistence and message ordering.

Trace the complete lifecycle of a conversation from authentication to payment completion.

Do not infer API paths, field names, event names, token formats, or response structures.

Use the actual implementations as the source of truth.

## 3. Implementation Planning

After completing the repository inspection, create a concise implementation plan covering:

- API contracts and integration requirements.
- Authentication lifecycle.
- Session lifecycle.
- WebSocket lifecycle.
- Frontend routes and layouts.
- Shared application state.
- Component architecture.
- Structured message rendering.
- Checkout and payment integration.
- Error handling.
- Design system implementation.
- Testing and verification.

Maintain a checklist of implementation tasks and update it as work progresses.

Do not stop after creating the plan. Proceed with implementation.

## 4. Application Architecture

The frontend must follow this communication architecture:

### Frontend to MCP Server — REST

Use the MCP server's existing REST APIs for:

- Email authentication.
- OTP verification.
- Access token refresh.
- Session creation.
- Session verification.
- Previous conversation retrieval.
- Conversation history retrieval.
- Other explicitly supported authentication or session-related operations.

### Frontend to LLM Agent — WebSocket

All conversational queries must be sent exclusively to the LLM agent through its existing WebSocket interface.

This includes:

- Product catalog searches.
- Product-related queries.
- Cart retrieval.
- Adding products to the cart.
- Updating product quantities.
- Removing products from the cart.
- Checkout requests.
- Billing information.
- Shipping information.
- Other conversational interactions.

### LLM Agent to MCP Server — MCP Protocol

The LLM agent is responsible for invoking the appropriate MCP tools.

The frontend must never directly call MCP tools or bypass the agent to perform conversational e-commerce operations.

The frontend is a presentation and interaction layer, not an alternative implementation of the backend business logic.

## 5. Application Screens

The application primarily consists of two screens:

1. Authentication screen.
2. Conversational shopping screen.

Additional framework-required loading, error, and not-found screens must also be implemented.

Avoid introducing unnecessary dashboards, product listing pages, checkout pages, or unrelated application routes unless required by the existing backend integration.

## 6. Authentication Screen

Implement a polished, minimal authentication experience using email and OTP.

### Step 1 — Email Authentication

The user should be able to:

- Enter an email address.
- Submit the email address.
- Request an OTP through the existing MCP server REST API.

Implement proper email validation, loading states, error handling, and duplicate submission prevention.

### Step 2 — OTP Verification

After successfully requesting an OTP:

- Display the OTP verification interface.
- Use the appropriate shadcn OTP component.
- Allow the user to enter the received OTP.
- Submit the OTP to the existing verification endpoint.
- Handle incorrect, expired, or invalid OTP responses.
- Support resending the OTP if the backend provides this functionality.
- Allow the user to change their email address.

Use the OTP length, resend restrictions, and expiration behavior defined by the backend.

### Step 3 — Authentication Completion

After successful OTP verification:

- Consume the access token and refresh token according to the existing authentication contract.
- Initialize authenticated application state.
- Navigate the user to the conversational shopping interface.

### Token Management

Inspect the existing backend authentication mechanism before implementing token storage.

Requirements:

- Implement access token handling according to the backend contract.
- Implement the existing refresh token flow.
- Prefer secure, HttpOnly cookies for sensitive credentials where supported by the architecture.
- Do not unnecessarily expose refresh tokens to client-side JavaScript.
- Do not persist authentication credentials in localStorage by default.
- Prevent multiple simultaneous refresh requests.
- Handle refresh token expiration gracefully.
- Clear authentication and session state when authentication becomes invalid.
- Redirect unauthenticated users to the authentication screen.

Authentication tokens and conversation session tokens are separate concepts and must be managed independently.

## 7. Conversational Shopping Interface

Build a conversation-first interface inspired by Linear's visual design.

The application should contain:

- A collapsible conversation sidebar.
- A New Chat action.
- Previous conversation history.
- A lightweight application header.
- A central conversation viewport.
- A persistent message composer.
- Appropriate connection and session status indicators.
- An accessible account or logout action if supported.

Do not make the application look like an analytics dashboard.

The conversation is the primary interaction surface.

## 8. Conversation History

Use the existing MCP server REST APIs to retrieve previous conversations.

The sidebar must allow users to:

- View previous conversations.
- Identify conversations using backend-provided titles or other available metadata.
- Select an existing conversation.
- Load its historical messages.
- Start a new conversation.

Use proper loading, empty, and error states.

Preserve the historical ordering of messages.

Do not generate fake conversation history or arbitrary conversation metadata.

Completed or expired conversations must remain accessible for historical viewing when supported by the backend.

Historical conversations must not automatically become writable or create new sessions.

Follow the backend's actual conversation resumption capabilities. Do not invent session restoration or renewal functionality.

## 9. New Chat and Session Creation

When the user selects New Chat:

1. Invoke the existing session creation REST API.
2. Retrieve the newly created session information.
3. Retrieve the session token.
4. Initialize the conversation state.
5. Establish the WebSocket connection to the LLM agent according to its existing protocol.
6. Enable the message composer when the session and connection are ready.

Prevent duplicate session creation caused by multiple clicks or repeated effects.

Do not automatically create unnecessary sessions during page renders.

### Session Token Management

The session token is a temporary conversation credential with an approximately 15-minute validity period.

Use the actual expiration information provided by the backend.

Requirements:

- Store the session token temporarily using an appropriate session-scoped mechanism, preferably a session cookie where compatible with the existing architecture.
- Do not persist session tokens permanently.
- Do not store session tokens in localStorage.
- Ensure token storage does not outlive the actual session validity.
- Clear the session token when the session ends, expires, or becomes invalid.
- Clear previous session-specific state when starting a new conversation.
- Never confuse the conversation session token with the authentication access token.
- Avoid exposing session tokens through logs, error messages, or unnecessarily through URLs.

If the WebSocket protocol requires JavaScript access to the session token, use an appropriately scoped storage mechanism rather than introducing incompatible HttpOnly cookie behavior.

Do not introduce additional token mechanisms that conflict with the existing implementation.

## 10. Mandatory Session Verification Before Every Query

This is a critical functional requirement.

Before sending every conversational query to the LLM agent:

1. Ensure an active conversation session exists.
2. Retrieve the current session token.
3. Call the existing MCP server session verification REST endpoint.
4. Wait for the verification response.
5. Confirm that the session remains valid.
6. Confirm that the WebSocket connection belongs to the current session.
7. Send the query to the agent through the WebSocket only after successful verification.

This requirement applies to every conversational request, including actions initiated through structured chat components.

Do not rely exclusively on a previously successful verification response.

Do not skip session verification because the WebSocket connection is already established.

If verification fails:

- Do not send the query.
- Handle the returned error code.
- Update the session state appropriately.
- Inform the user using a clear, understandable message.
- Disable further queries when the session is no longer valid.
- Allow the user to start a new conversation where appropriate.

The LLM agent verifies the session token but does not reauthorize or renew it.

Therefore:

- Do not assume that an active WebSocket implies an authorized session.
- Do not attempt to refresh or extend a conversation session token unless the backend explicitly provides such functionality.
- Do not confuse access token refreshing with conversation session renewal.
- Do not bypass the mandatory MCP server verification step.

Centralize this verification and dispatch logic so that every conversational action follows the same process.

## 11. WebSocket Communication

Implement a dedicated WebSocket service and reusable hooks for communicating with the LLM agent.

Do not implement WebSocket connection logic directly inside presentation components.

Inspect and follow the existing WebSocket protocol exactly.

The implementation must support:

- Connection initialization.
- Connection state tracking.
- User message transmission.
- Assistant message reception.
- Structured tool responses.
- Error events.
- Session termination events.
- Payment completion events.
- Connection cleanup.
- Reconnection where supported by the backend.

Use strongly typed message and event schemas.

Use discriminated unions where appropriate.

### Reliability Requirements

- Prevent multiple unintended WebSocket connections.
- Prevent duplicate event listeners.
- Prevent duplicate message submissions.
- Prevent stale events from updating a different conversation.
- Properly clean up connections when switching sessions or unmounting relevant providers.
- Handle unexpected connection termination.
- Prevent messages from being sent through a disconnected socket.
- Preserve message ordering according to backend-provided information.
- Avoid automatic replay of transactional requests after reconnecting.

Do not blindly retry cart updates, checkout operations, or other state-changing actions.

Implement reconnection only when compatible with the session lifecycle and existing agent behavior.

Do not reconnect or reopen a terminated session after payment completion.

## 12. Chat Message Architecture

Implement a reusable and extensible message rendering architecture.

The chat should support all message and response types actually exposed by the agent, including:

- User text messages.
- Assistant text messages.
- Structured product catalog responses.
- Structured cart responses.
- Checkout information.
- Payment information.
- Error messages.
- Session status messages.
- Agent processing indicators.

Create dedicated components for each structured response type.

Suggested components include:

- ChatMessage
- UserMessage
- AssistantMessage
- MessageList
- MessageComposer
- MessageRenderer
- ProductCard
- ProductCollection
- CartSummary
- CartItem
- CheckoutSummary
- PaymentCard
- SessionStatus
- AgentProcessingIndicator
- ChatErrorMessage

The actual component names and organization should follow the existing project conventions and `AGENTS.md`.

Do not render raw tool response JSON in the user-facing interface.

Treat external agent responses as untrusted data and validate their structures before rendering.

Do not invent unsupported response types.

## 13. Product Catalog Search

Users must be able to discover products through natural language.

For example:

- Find wireless keyboards under ₹3,000.
- Show me available gaming accessories.
- Search for headphones.
- Find affordable kitchen appliances.

All queries must follow the mandatory session verification and WebSocket dispatch flow.

Render structured catalog responses using dedicated product components.

Product cards should display relevant backend-provided information such as:

- Product image.
- Product name.
- Description.
- Selling price.
- MRP, where available.
- Availability.
- Relevant product actions.

Do not invent ratings, reviews, discounts, inventory levels, or product descriptions.

Follow the backend's monetary representation and convert minor currency units correctly when displaying prices.

Product cards must feel like native elements of the conversation.

If product cards provide actions such as adding an item to the cart, those actions must also be routed through the LLM agent using the existing supported message format.

Never directly invoke cart MCP tools from the frontend.

## 14. Cart Management

Users must be able to perform cart operations through the conversation.

Supported functionality includes:

- Viewing the cart.
- Adding products.
- Removing products.
- Updating product quantities.
- Reviewing cart totals.

Render structured cart responses using dedicated cart components.

Display authoritative backend-provided information, including:

- Product details.
- Quantities.
- Individual prices.
- Subtotals.
- Total payable amount.
- Cart status.

Do not treat locally calculated cart totals as authoritative.

Do not optimistically confirm successful cart mutations without backend confirmation.

Any contextual cart controls must follow the same session verification and WebSocket communication flow as ordinary conversational queries.

## 15. Checkout Flow

Users should be able to initiate checkout through the conversational interface.

The checkout flow requires billing and shipping information according to the existing backend schemas.

Inspect the exact required fields and validation rules.

The frontend must support the current agent-driven collection of billing and shipping details.

Important constraints:

- Human-in-the-loop functionality is not implemented.
- Saved billing details are not implemented.
- Saved shipping details are not implemented.
- Reusing previous customer details is not implemented.
- Do not implement these capabilities.
- Do not introduce a separate approval or confirmation protocol that the agent does not support.

If structured input components are supported by the existing agent protocol, implement them.

Otherwise, allow the user to provide the required details conversationally.

Any billing or shipping details submitted through the frontend must be sent to the agent using its existing WebSocket protocol.

Do not directly invoke checkout MCP tools.

## 16. Cart Locking After Checkout

This is a critical business constraint.

Once checkout has been successfully created, the associated cart cannot be modified.

After receiving authoritative checkout confirmation:

- Update the frontend's cart status.
- Disable cart mutation controls.
- Prevent contextual add, remove, and quantity update actions.
- Clearly communicate that checkout has already been initiated.
- Preserve access to relevant cart and checkout information.
- Display the available payment action.

The backend remains responsible for enforcing this restriction.

Do not rely solely on disabled frontend controls.

If the user sends a conversational cart mutation request after checkout, handle the agent's actual response and error code.

Do not implement cart reopening, checkout cancellation, or checkout modification unless explicitly supported by the existing backend.

Checkout creation and payment completion are different states.

Do not terminate the conversation merely because checkout has been created unless required by the backend.

## 17. Razorpay Payment Integration

After successful checkout, the agent returns the existing payment-related response containing the information required to initiate a Razorpay payment.

Inspect the exact checkout tool response and payment integration before implementation.

Determine whether the response contains:

- Razorpay order ID.
- Payment link.
- Public Razorpay key.
- Payment amount.
- Currency.
- Checkout identifier.
- Other required Razorpay configuration.

Use the actual returned fields and existing backend integration.

### Payment Interface

Render a dedicated payment component inside the conversation.

The user must be able to initiate payment through the provided payment action.

If the backend returns a Razorpay order ID, initialize the supported Razorpay Checkout integration using the order ID and required configuration.

If the backend returns an actual hosted payment URL, handle it as a payment link according to the existing contract.

Do not treat a Razorpay order ID as a navigable URL.

Do not construct payment URLs from assumed formats.

Load the Razorpay Checkout SDK appropriately and prevent duplicate modal initialization.

Do not expose Razorpay secret keys.

Use only the public checkout configuration required by the browser.

### Payment Status

The frontend must distinguish between:

- Checkout created.
- Payment pending.
- Payment modal opened.
- Payment modal dismissed.
- Payment submitted.
- Payment verification pending.
- Payment verified.
- Payment failed.
- Session terminated.

Only implement states that can be accurately represented using the existing backend and SDK events.

A successful Razorpay client callback must not be treated as authoritative confirmation of payment completion.

The backend payment verification and webhook processing are the source of truth.

Do not create an alternative payment verification flow or duplicate the existing backend logic.

If the payment modal is dismissed, do not assume the checkout or session has been cancelled.

Allow the user to reopen the existing payment action if supported by the backend.

## 18. Session Termination After Payment

The session ends after the backend successfully verifies payment.

Inspect the existing payment completion and session termination events.

When the backend confirms session termination:

1. Update the checkout and payment UI using authoritative event data.
2. Mark the conversation as completed or terminated.
3. Disable the message composer.
4. Disable remaining transactional actions.
5. Clear the temporary session token.
6. Clean up the WebSocket connection according to the agent protocol.
7. Preserve the historical conversation.
8. Provide a New Chat action.

Do not clear the user's authentication access and refresh tokens merely because a shopping session has ended.

The user should remain authenticated and be able to start a new shopping session.

Prevent automatic reconnection to a completed session.

Do not display order confirmation before the appropriate backend confirmation is received.

## 19. Error Code Handling

Thoroughly inspect the error code enums defined in both the MCP server and the LLM agent.

This is mandatory.

Identify the exact error codes, their response structures, and their intended behavior.

Create a centralized, strongly typed error handling mechanism.

Map actual backend error codes to:

- User-friendly messages.
- Appropriate UI states.
- Authentication recovery.
- Session expiration handling.
- Connection handling.
- Cart restrictions.
- Checkout restrictions.
- Payment-related recovery.
- Retry eligibility.

Do not create speculative error codes.

Do not rely solely on HTTP status codes or string matching when explicit error codes are available.

Distinguish between recoverable errors and terminal errors.

Handle unknown error codes using a safe generic fallback.

Never display raw internal exceptions, stack traces, authentication tokens, or sensitive payment information.

Where an error indicates that the session is no longer valid, disable conversational functionality and clear the appropriate session credentials.

Where an error indicates that the access token has expired, follow the existing access token refresh mechanism rather than automatically terminating the shopping session.

## 20. State Management

Strictly follow the state management requirements defined in `AGENTS.md`.

Use TanStack Store with React Context for globally shared client-side state.

Organize state into meaningful domains, such as:

- Authentication state.
- Session state.
- Conversation state.
- WebSocket connection state.
- Cart state, where required.
- Checkout and payment state, where required.

Use React Context to distribute store instances.

Use granular TanStack Store subscriptions.

Keep component-specific UI state local.

Avoid duplicated sources of truth.

Represent authentication, session, connection, checkout, and payment lifecycles as distinct states.

Use explicit state transitions rather than relying on unrelated boolean flags throughout the application.

Ensure that previous conversation events cannot mutate the current conversation state.

Clear sensitive and session-specific state at the correct lifecycle boundaries.

## 21. Component and Directory Architecture

Strictly follow `AGENTS.md`.

Requirements include:

- Use `app/` for routes, layouts, and Next.js special files.
- Use `components/` for reusable and feature-specific UI components.
- Use `components/ui/` for shadcn primitives.
- Use `components/common/` for shared application components.
- Use `store/` for global state management.
- Use `hooks/` for reusable hooks.
- Use `utils/` for reusable utilities.
- Use `services/` for REST and WebSocket integrations.
- Use `providers/` for shared provider composition where appropriate.
- Use `types/` for genuinely shared types.
- Use `constants/` for reusable constants.

Every application component must be defined in its own file.

Maintain `index.ts` barrel exports for applicable directories while respecting Next.js server/client boundaries and shadcn conventions.

Keep page and layout files lightweight.

Do not create monolithic components.

Do not place API integration, WebSocket management, complex state transitions, and presentation logic inside the same component.

Reuse existing implementations wherever appropriate.

## 22. UI Library and Styling

Use shadcn/ui as the mandatory UI component foundation.

Inspect `components.json` before installing or modifying shadcn components.

Use the official shadcn CLI when additional primitives are required.

Prefer the existing configured shadcn preset.

Use appropriate shadcn components for:

- Buttons.
- Inputs.
- OTP inputs.
- Sidebars.
- Sheets.
- Dialogs.
- Dropdown menus.
- Tooltips.
- Scroll areas.
- Skeletons.
- Alerts.
- Toasts.
- Separators.
- Avatars.
- Empty states.

Use Lucide React for icons.

Use Tailwind CSS exclusively for styling.

Do not introduce:

- SCSS.
- CSS modules.
- CSS-in-JS.
- Component-specific CSS files.
- Alternative component libraries.
- Unnecessary inline styles.

Required Tailwind and shadcn theme configuration may remain in the global stylesheet.

Use semantic theme tokens rather than hardcoded component colors.

## 23. Visual Design Requirements

The visual design must strictly follow the design instructions defined in `README.md`.

Linear is the primary design reference.

Before implementing interfaces:

- Read the complete design specification.
- Inspect the existing theme configuration.
- Read the relevant installed shadcn skills.
- Read the relevant installed Emil Design Engineering skills.
- Establish a consistent visual foundation before implementing individual screens.

### Visual Direction

The application must feel:

- Minimal.
- Precise.
- Modern.
- Sophisticated.
- Responsive.
- Intentionally designed.
- Trustworthy.

Use Linear-inspired:

- Restrained color palettes.
- Subtle surface differentiation.
- Thin borders.
- Consistent spacing.
- Compact but comfortable layouts.
- Refined typography.
- Understated interactive states.
- Purposeful motion.
- Clear visual hierarchy.

Adapt Linear's design principles to conversational commerce.

Do not replicate Linear's issue tracker layout or functionality.

### Authentication Design

The authentication screen should be focused and visually restrained.

Avoid:

- Oversized marketing sections.
- Decorative gradients.
- Unnecessary illustrations.
- Excessive cards.
- Generic authentication templates.
- Unnecessary animations.

The email and OTP steps should feel like a cohesive interaction.

### Conversation Design

The shopping interface should prioritize the conversation itself.

- Use a refined, collapsible sidebar.
- Maintain a readable conversation width.
- Keep assistant responses visually lightweight.
- Distinguish user messages without excessive decoration.
- Integrate product, cart, checkout, and payment components naturally into the conversation.
- Keep the message composer persistent and accessible.
- Provide useful empty conversation suggestions.
- Maintain consistent spacing and typography.
- Avoid unnecessary nested cards and excessive borders.

### Interaction Design

Use Emil Design Engineering skills selectively.

Use the primary design engineering skill for component quality and interface review.

Use relevant animation and Apple design skills when appropriate for interaction implementation.

Motion must communicate meaningful state changes.

Prefer short, responsive transitions and subtle interaction feedback.

Respect reduced-motion preferences.

Do not animate every component simply because animation skills are available.

The project's established visual identity takes precedence over generic design suggestions.

## 24. Responsive Design and Accessibility

The application must work correctly on desktop, tablet, and mobile.

Requirements:

- Responsive conversation layout.
- Collapsible or drawer-based mobile sidebar.
- Accessible message composer.
- Proper handling of mobile virtual keyboards.
- Responsive product collections.
- Accessible checkout and payment controls.
- Keyboard navigation.
- Visible focus states.
- Appropriate semantic HTML.
- Accessible icon-only buttons.
- Meaningful loading and error announcements.
- Sufficient color contrast.
- Reduced-motion support.

Do not introduce horizontal page overflow.

Do not simply shrink the desktop interface to fit mobile screens.

## 25. Loading, Error, and Empty States

Implement all relevant Next.js framework-level fallback components according to `AGENTS.md`.

Include:

- `not-found.tsx`
- `error.tsx`
- `loading.tsx`, where appropriate
- Root-level error handling where required

Implement meaningful feature-level states for:

- Authentication requests.
- OTP verification.
- Conversation history loading.
- Empty conversation history.
- Session creation.
- Session verification.
- WebSocket connection establishment.
- Agent processing.
- Product searches without results.
- Empty carts.
- Checkout creation.
- Payment verification.
- Expired sessions.
- Completed sessions.
- Network failures.
- Backend errors.

Avoid indefinite loading indicators.

Preserve layout stability during asynchronous operations.

Do not use toast notifications for every ordinary conversational interaction.

## 26. Security and Reliability

Maintain clear trust boundaries.

- Treat the backend as the authoritative source of transactional state.
- Treat agent-generated content as untrusted external input.
- Validate structured message payloads before rendering.
- Sanitize rendered Markdown where applicable.
- Prevent unsafe HTML rendering.
- Do not expose secrets.
- Do not log tokens or personal billing and shipping information.
- Prevent cross-session data leakage.
- Prevent duplicate checkout or payment initialization.
- Prevent stale events from mutating active conversations.
- Do not automatically replay transactional requests.
- Do not invent authorization or payment verification mechanisms.

Never modify backend business rules to simplify frontend implementation.

## 27. Implementation Order

Implement the application in the following order:

### Phase 1 — Foundation

- Repository inspection.
- API and event contract analysis.
- Project structure.
- Theme configuration.
- shadcn components.
- Shared providers.
- Type definitions.
- REST API client.
- Centralized error handling.

### Phase 2 — Authentication

- Email authentication.
- OTP verification.
- Token management.
- Token refresh.
- Protected application routes.
- Authentication recovery.

### Phase 3 — Conversations and Sessions

- Conversational application layout.
- Conversation sidebar.
- Previous conversation retrieval.
- Historical message rendering.
- New Chat functionality.
- Session token management.
- Mandatory session verification.

### Phase 4 — Agent Integration

- WebSocket service.
- Connection lifecycle management.
- Chat state.
- Message composer.
- Message rendering.
- Structured agent responses.
- Agent error handling.

### Phase 5 — E-Commerce Functionality

- Product catalog responses.
- Product cards.
- Cart summaries.
- Cart interactions.
- Checkout information.
- Billing and shipping detail submission.
- Post-checkout cart locking.

### Phase 6 — Payments

- Razorpay integration.
- Payment action components.
- Payment status handling.
- Backend-confirmed payment completion.
- Session termination.
- Completed conversation state.

### Phase 7 — Verification and Polish

- Responsive design review.
- Accessibility review.
- Emil Design Engineering review.
- Error and edge case testing.
- Code quality audit.
- TypeScript verification.
- Linting.
- Production build.
- Integration testing where possible.

Do not skip foundational work to focus prematurely on visual implementation.

Do not leave critical functionality as placeholders.

## 28. Mandatory Functional Verification

Before marking the implementation complete, verify the following scenarios against the actual backend wherever possible:

- Successful email OTP authentication.
- Invalid OTP handling.
- Expired OTP handling.
- Access token expiration and refresh.
- Authentication failure recovery.
- Previous conversation retrieval.
- Historical message rendering.
- New session creation.
- Temporary session token storage.
- Mandatory session verification before every conversational query.
- Rejection of a query when session verification fails.
- Session expiration handling.
- WebSocket connection establishment.
- WebSocket disconnection handling.
- Product catalog rendering.
- Cart retrieval.
- Adding products to the cart.
- Updating product quantities.
- Removing products from the cart.
- Checkout creation.
- Billing and shipping information submission.
- Cart mutation restrictions after checkout.
- Razorpay Checkout modal initialization.
- Payment modal dismissal.
- Pending payment handling.
- Backend-confirmed payment verification.
- Session termination after payment.
- Prevention of further messages after session termination.
- Starting a new conversation after completing a purchase.
- Preservation of user authentication after session termination.
- Switching between conversations without leaking state.
- Handling all relevant existing server and agent error codes.
- Desktop and mobile layouts.
- Error and 404 pages.

Do not claim that an integration has been verified if the backend was unavailable or the required credentials were missing.

Do not perform real payments for testing.

Use the existing test environment or Razorpay test mode where available.

## 29. Final Code and Design Audit

After implementation, perform a complete audit against `AGENTS.md` and `README.md`.

Check for:

- Incorrect directory organization.
- Missing barrel exports.
- Duplicate components.
- Oversized components.
- Unnecessary client components.
- Improper state management.
- Unnecessary global state.
- Hardcoded API contracts.
- Incorrect authentication handling.
- Missing session verification.
- WebSocket lifecycle issues.
- Incorrect error code handling.
- Transactional integrity violations.
- Unsupported backend assumptions.
- Inconsistent design tokens.
- Non-shadcn component duplication.
- Custom CSS violations.
- Responsive layout issues.
- Accessibility issues.
- Unnecessary animations.
- Dead code.
- Unused dependencies.
- TypeScript and linting errors.

If browser tools are available, inspect the actual rendered interfaces rather than relying exclusively on source code.

Review the authentication screen, initial conversation, active conversation, product results, cart, checkout, payment, expired session, and completed session states.

Fix identified issues before considering the implementation complete.

## 30. Final Deliverables

Deliver a functional, integrated frontend rather than a collection of static UI mockups.

At the end of the implementation, provide a concise summary containing:

- Implemented features.
- Important architectural decisions.
- API and WebSocket integrations.
- Authentication and session handling.
- Error handling implementation.
- Payment integration.
- Files and directories created or modified.
- Environment variables required.
- Verification results.
- Any genuinely unresolved backend limitations or integration blockers.

Update relevant project documentation where necessary without overriding established architectural or design requirements.

## 31. Strict Execution Rules

- Follow `AGENTS.md` strictly.
- Follow the Linear-inspired design specification in `README.md` strictly.
- Inspect the backend before implementing integrations.
- Do not invent API endpoints.
- Do not invent error codes.
- Do not invent WebSocket events.
- Do not invent tool response formats.
- Do not introduce unsupported backend functionality.
- Do not bypass the LLM agent for conversational commerce.
- Do not skip session verification before queries.
- Do not confuse authentication tokens with session tokens.
- Do not permit cart updates after checkout.
- Do not treat payment callbacks as authoritative payment verification.
- Do not allow completed sessions to remain writable.
- Do not introduce human-in-the-loop functionality.
- Do not introduce saved or reusable billing and shipping details.
- Do not introduce fake product, conversation, or payment data into the completed application.
- Do not suppress errors to make the application compile.
- Do not stop after generating a plan or static interface.
- Do not modify unrelated backend functionality.

Make reasonable implementation decisions independently when they do not conflict with existing contracts or project instructions.

If a genuine integration blocker exists, document the exact blocker and continue implementing unaffected functionality.

Begin by inspecting the complete repository, understanding the existing backend architecture and contracts, and then proceed with the frontend implementation.
