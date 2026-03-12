# HyperFlux Landing Page

The public-facing landing page for [HyperFlux.ai](https://hyperflux.ai) — the missing layer between agents and organizations.

## What this is

A static, single-page site. No framework, no build step, no dependencies. Four files:

| File | Purpose |
|------|---------|
| `index.html` | Content and structure — 8 snap-scroll screens |
| `styles.css` | Layout, typography, responsive behavior, animations |
| `main.js` | Generative canvas background, scroll reveals, form handling |
| `launch.command` | macOS shortcut — double-click to open locally |

## Running locally

**Option A** — Double-click `launch.command`. The page opens in your default browser. The waitlist form won't submit (CORS restrictions on `file://`), but everything else works.

**Option B** — Run a local server for full form functionality:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

---

## Design decisions

### Cinematic scroll, not a traditional landing page

The site uses `scroll-snap-type: y mandatory` to create a full-viewport, screen-by-screen reading experience. Each thesis statement occupies its own screen. This is intentional — the content is a narrative with five distinct beats, and each should land before the reader moves on.

The snap behavior is disabled when `prefers-reduced-motion` is active.

### The five-screen narrative arc

The thesis screens follow a deliberate argumentative structure:

| Screen | Beat | What it does |
|--------|------|-------------|
| 2 | The Gap | Names the specific, concrete problem — agents have no organizational layer |
| 3 | The Reframe | Shifts the mental model — AI is becoming headcount, not infrastructure |
| 4 | The Audit | Makes the operational case for visibility — the glass box |
| 5 | The Default Path | Names the scary future that happens without intervention |
| 6 | The New Role | Introduces the emerging job — between eng manager and fleet operator |

This arc was refined through iteration. The key insight: each screen should name something the reader already feels but hasn't articulated, or introduce a framing they haven't encountered. Abstraction was systematically replaced with specificity (e.g., "your agents don't have job descriptions" instead of "the relationship between humans and AI is changing").

### Typography as the primary design element

Two typefaces carry the entire visual identity:

- **Instrument Serif** (italic) — thesis statements, hero wordmark, signal lines, waitlist title. Large, editorial, high contrast.
- **IBM Plex Mono** — labels, follow-up text, form, footer. Technical, understated, precise.

The contrast between an expressive serif and a strict monospace creates the core visual tension: bold vision expressed in grounded language. This mirrors the voice itself — the thesis lines are expansive; the follow-ups are direct and operational.

### Minimal palette

| Token | Value | Usage |
|-------|-------|-------|
| `--black` | `#030303` | Background |
| `--white` | `#e4e4e4` | Primary text (warm, not pure white) |
| `--dim` | `#5a5a5a` | Secondary text, labels |
| `--accent` | `#00e87b` | Emphasized words, submit button, accent signal lines |

One accent color. No gradients on text. No decorative color. Green is used only when something needs emphasis — an `<em>` in a thesis, an accent signal line, the submit button. This constraint is load-bearing; resist the urge to add colors.

### Left-right alternation on thesis screens

Thesis screens alternate between left-aligned (`.frame--narrow`) and right-aligned (`.frame--narrow.frame--right`). This prevents visual monotony across five consecutive full-screen text blocks and creates a spatial rhythm as the reader scrolls.

The pattern is: left, right, left, right, left.

### Generative flow field background

The `<canvas>` renders a particle-based flow field using Perlin-like noise functions. Particles leave faint trails that create an organic, slowly evolving texture behind the content. The field responds subtly to cursor position (particles deflect within a 220px radius).

The canvas is purely atmospheric. It never competes with the text. Key values that maintain this balance:

- Particle opacity: `0.1–0.16`
- Trail fade: `rgba(3,3,3,0.045)` fill per frame
- Particle count: scaled to viewport area (`width * height / 3200`), clamped between 180–520

The animation is killed entirely under `prefers-reduced-motion`.

### Pointer glow

A 700px radial gradient follows the cursor via CSS custom properties (`--px`, `--py`) on `body::after`. This creates a faint bioluminescent "awareness" effect. It uses `pointer-events: none` and has a 0.4s ease-out transition to smooth the movement.

### Reveal animation

All visible elements start blurred and offset:

```css
.reveal {
  opacity: 0;
  filter: blur(7px);
  transform: translateY(22px);
}
```

An `IntersectionObserver` adds the `in-view` class, which transitions to full clarity over 1.5s with a spring-like cubic-bezier. Staggered delays are set per-element via `--d` CSS custom properties (e.g., `style="--d:280ms"`).

This creates a "focus-pull" effect — content resolves as you arrive at each screen. The observer uses `{ threshold: 0.15, rootMargin: "0px 0px -6% 0px" }` and unobserves after triggering, so reveals only happen once.

### Signal lines as typographic list

The signals section renders short fragments in a `<ul>`, each in large italic serif with staggered left indents (`padding-left: var(--indent)`). This replaced an earlier design that used absolutely-positioned floating tags, which broke at large viewport sizes.

The typographic approach scales naturally across all viewports. Indents collapse to zero below 768px.

### Responsive scaling strategy

Content sizing uses two core CSS patterns:

**Fluid typography** via `clamp()`:
```css
.thesis { font-size: clamp(2rem, 4.2vw, 4.4rem); }
```

**Dynamic max-widths** via `min()`:
```css
.frame--narrow { max-width: min(820px, 58vw); }
```

This means: on small screens, elements fill available space; on large screens, they stay proportional to the viewport without maxing out at a fixed pixel width. Dedicated breakpoints refine behavior at `1600px` (ultrawide), `768px` (tablet), and `480px` (phone).

---

## Copy principles

The voice was developed through multiple iterations. These principles should guide any future copy changes:

1. **Name specific problems, not abstract categories.** "Your agents don't have job descriptions" beats "the relationship between humans and AI is changing."
2. **Draw parallels to existing management practice.** "You would never let an employee operate with no budget" makes the argument by analogy, not assertion.
3. **Acknowledge what's broken.** "That is how most agents operate today" earns trust by speaking from inside the problem.
4. **Short, punchy closers.** "We build the glass box." One sentence, no hedge.
5. **No buzzwords.** No "revolutionize," "transform," "game-changing," "next-generation," "synergy," "leverage," "empower," "unlock." Be careful with "fundamentally" and "agentic" — both are overexposed.
6. **Understatement beats grandiosity.** Let the idea carry the weight.
7. **If it sounds like a demo day script, rewrite it.** The target reader is a skeptical SF engineer. If they'd roll their eyes, it's wrong.

---

## Waitlist form

The form submits to [Formspree](https://formspree.io). Before deploying:

1. Create a form at [formspree.io](https://formspree.io)
2. Replace `YOUR_FORM_ID` in the `<form action>` attribute in `index.html` with your actual form ID
3. The JS handles submission via `fetch` with JSON response, showing inline success/error messages

If the form ID hasn't been replaced, the form shows a configuration error on submit.

## Deploying to AWS

This is a static site. Upload to an S3 bucket configured for static website hosting:

```bash
aws s3 sync . s3://your-bucket-name \
  --exclude ".git/*" \
  --exclude "launch.command" \
  --exclude "README.md" \
  --exclude "VISION.md" \
  --exclude ".gitignore"
```

For HTTPS and CDN, place a CloudFront distribution in front of the bucket and point your domain's DNS to the distribution.

## File map

```
index.html ............. 8 screens: entry, 5 thesis, signals, waitlist
styles.css ............. Layout, typography, responsive rules, animations
main.js ................ Canvas flow field, IntersectionObserver, form logic
launch.command ......... macOS: double-click to open in browser
VISION.md .............. Strategic vision document
README.md .............. This file
```
