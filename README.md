# vinayswaminathan.com — v3 (elevated build)

Static site. No framework, no bundler, no npm, no database.
Upload the contents of this folder to the web root (`public_html/`) on cPanel.

    index.html          Arrival, invitation, the five doorways, Meet Vinay,
                        go-deeper, Request an Alignment Call
    approach.html       The approach + FACE (Focus · Admit · Connect · Embody)
    offerings.html      1:1 offerings — anchors #body #mind #emotion #action #breath
    groupwork.html      Group work
    about.html          About Vinay
    training.html       Training & background
    privacy.html        Privacy notice
    assets/css/site.css  One stylesheet
    assets/js/site.js    One script
    assets/images/       Sigil + photography

## Design system

Warm ground, never pure white or pure black.

    ivory #F7F4ED · parchment #F1ECE0 · sand #E9DFCD · stone #D6CCBA
    ink #2A2520 · ink-soft #4A423A · muted #5E574C · muted-light #6E655A
    night #171512 · night-2 #221E1A
    accent #1E5F5C (from the sigil's cyan, pulled down onto parchment)
    accent-lift #9FD5D1 (the same accent, on night bands)
    clay #A4664E (ornament) · clay-text #7E4A34 (clay carrying text)

Newsreader for display, Archivo for UI/body. Hierarchy comes from scale and
space, not weight. Body measure is capped at 36rem.

A fixed paper grain (inline SVG turbulence, multiply, 0.4) sits over the page.
The sigil keeps its original dark artwork and is given a diffuse "pool of
night" (`.aperture::before`) rather than being recoloured.

## Two architectural rules

**Fail open.** CSS only hides content once JavaScript has confirmed the
matching system is live (`html.reveal-ready`, `#face.face-ready`). A 4s
safety net reveals everything regardless. With JS off, every page shows all
of its content — verified in the QA harness (`hidden: 0` on all seven pages).
The arrival sequence on the homepage is pure CSS with `animation-fill-mode:
both`, so it completes even if no script ever runs.

**Fail closed.** Development-only content is `display: none !important` by
default and appears only when `body` carries `show-dev`. The testimonial
block on index.html is marked this way and will not appear publicly.

## Accessibility

- `prefers-reduced-motion: reduce` removes transforms, opacity choreography
  and smooth scrolling; all animated content is legible without animation.
- FACE is a proper tablist (roving tabindex, Arrow/Home/End) and degrades to
  four stacked, fully readable panels without JS.
- Mobile nav traps nothing, closes on Escape, returns focus to the toggle.
- All body text meets WCAG AA (4.5:1); large display text meets 3:1.
  Audited across all seven pages on every band.

## Two CSS traps worth remembering

1. `overflow: hidden` on any ancestor disables every `position: sticky`
   below it. `body` uses `overflow-x: clip` for this reason.
2. A base rule declared *after* its own media query silently overrides the
   sticky inside it. Declare base rules first.

## Not yet built (Phase 3)

The alignment-call form posts to `send-alignment.php`, which does not exist
yet. Until it does, the form will 404 on submit. Phase 3 covers:
server-side validation, the mail handler (the recipient address lives only
in server-side configuration, never in HTML or JS), a `social-card.jpg`, and
cPanel deployment.
