# Cooldown design system

## Direction

Cooldown should feel like a quiet room with a firm lock: warm, human, clear, and serious without looking clinical or financialized. The interface is soft/pastel and deliberately restrained. Its distinction comes from a recurring “protective orbit” motif: two offset lavender rings around a warm core, representing a calm choice continuing to protect the user later.

Image A reinforces a precise ecosystem language: a near-white canvas, thin structural rules that form a quiet page grid, compact navigation, unembellished sans-serif labels, generous section spacing, and simple white cards with hairline borders. Cooldown borrows that restraint and structure, not its branding, achievement art, or exact layouts. Warm cream, lilac protection states, editorial balance type, and the protective-orbit motif remain Cooldown's own language.

## Product registers

The landing page may be expressive and spacious. Product screens are denser, more literal, and optimized for trustworthy state reading. The landing hero may use one contained purple-to-blue atmosphere behind the vault preview and that preview may carry one very soft shadow. Product controls remain opaque, flat, and border-led. Neither register uses glassmorphism, glow, trading colors, urgency, or decorative crypto imagery.

## Typography

- Display: `Newsreader`, a warm editorial serif for the promise and key balance moments.
- Interface/body: `DM Sans`, compact and highly readable for forms, navigation, addresses, and transaction state.
- Numeric data uses tabular figures. Addresses and transaction hashes use a monospace fallback only where scanning benefits.
- Sentence case throughout. Avoid all-caps except the typed `EXIT` confirmation value.

## Color tokens

- `canvas`: `#FBFAF7` — extremely light warm cream page background.
- `surface`: `#FFFEFB` — primary card surface.
- `ink`: `#27242E` — primary text.
- `muted`: `#6F6977` — secondary text at accessible contrast.
- `line`: `#E7E1D9` — structural and card borders.
- `control-line`: `#9C9287` — accessible input boundary.
- `lilac`: `#7562C8` — primary action and active emphasis.
- `lilac-dark`: `#5C479F` — accessible text/action state.
- `lilac-soft`: `#F0ECF8` — selected and informational surface.
- `periwinkle`: `#6984DC` — gradient endpoint, not a standalone status color.
- `sage`: `#E2ECE0` / `#456449` — protected, live, and confirmed states.
- `sand`: `#F2E7D7` / `#765A37` — waiting and pending states.
- `rose`: `#F3DFDC` / `#884C48` — destructive actions only, never market loss.

The source tokens live in `web/src/app/globals.css`. They also define selected, warning, success, and danger states; the restrained atmosphere gradient; page and section spacing; font families; focus treatment; easing; and the radius scale.

## Shape and depth

- Surfaces are flat and border-led. Shadows are reserved for the landing vault preview, the mobile setup dock, dialogs, and toasts.
- Cards use the 22px `radius-card`; inputs and buttons use the 14px `radius-control`; featured previews use the 30px `radius-preview`; pills are fully rounded only for compact statuses.
- Borders carry hierarchy: default 1px neutral, selected 1px lilac, destructive 1px muted rose.
- Major regions use generous whitespace and a maximum content width of 1180px.

## Layout

- Landing: compact header, asymmetric two-column hero, illustrated vault-state card, then a three-part explanation and safety note.
- Wide landing sections sit between faint vertical rails and use horizontal rules as spatial landmarks, echoing Image A's quiet grid without copying its composition.
- Onboarding: persistent header, compact progress rail, a fixed-height task frame with an internal scroll region, and a persistent Back/Continue footer. One primary action per step.
- Vault: desktop sidebar with four destinations; compact horizontal navigation on smaller screens. Summary metrics lead into actions and state.
- Rules: active state is always the first visual layer; requested state appears in a separate sand-toned pending block.
- Forms reflow to one column below 720px. Tap targets remain at least 44px.

## Motion

Motion is minimal and functional: a single 320ms route reveal, 140–210ms control and onboarding transitions, and one slow non-essential orbit in the landing illustration. Controls transition only color, border, opacity, or transform—not layout properties. `prefers-reduced-motion` removes transform motion while retaining brief fades and color feedback. Countdowns update text without pulsing.

## Copy rules

- Supportive and direct: “This transfer is blocked by your active daily limit.”
- Name the protection, then say what remains possible.
- Never shame, diagnose, moralize, or imply guaranteed prevention.
- Avoid filler subtitles, crypto jargon, exclamation marks, and vague success copy.
- Use “current” or “active” for enforced values; use “requested” for pending values.

## Component behavior

- Primary buttons are solid lilac; secondary buttons are cream with a border; destructive buttons use a rose border until the final confirmation.
- Focus rings are 3px lilac-soft with a 1px lilac-dark outline.
- `VaultStatusBadge` uses text plus color: Protected, Frozen, Pending change, Wrong network.
- `PendingChangeCard` shows current value, requested value, exact eligibility time, countdown, cancel, and a disabled execute action until eligible.
- `RealtimeStatusIndicator` distinguishes Live, Syncing, and Polling fallback; it never implies that offchain state is authoritative.
- Loading uses stable skeleton blocks. Empty states state the truth and provide one relevant next action.
- Toasts report submitted, confirmed, wallet rejected, or contract-blocked outcomes with transaction links when a hash exists.

## Accessibility and trust

- WCAG 2.1 AA contrast is the target for normal text and controls.
- All status meaning is duplicated in text/iconography; color is never the only signal.
- Dialog focus is trapped and restored. Escape closes non-committed dialogs.
- Emergency exit requires typing `EXIT`, repeats the active safe address and full balance, and makes the irreversible consequence explicit.
- Addresses are never silently shortened in a form or confirmation. Truncated display values expose the full value in accessible text and copy controls.

## Anti-references

No neon, dark cyberpunk, glowing orbs, casino colors, trading charts, glass cards, oversized metrics for their own sake, page-wide generic purple gradients, motivational guilt, or decorative “AI” copy.
