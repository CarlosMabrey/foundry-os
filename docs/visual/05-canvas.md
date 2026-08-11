# Canvas Surface

Status: candidate v1

## Purpose

Canvas is visual implementation review: authenticated live preview, responsive frames, screenshots, annotations, DOM/component context, design tokens, and reusable-component lineage.

## Layout

Preview dominates. A compact device/viewport toolbar sits above; annotation and history tools float at edges. Inspector shows selected DOM/component, reality/checkpoint, computed token references, lineage, and feedback thread.

## Preview states

Starting, healthy/live, unhealthy, disconnected/cached screenshot, permission denied, and unsupported desktop runtime. The served commit/checkpoint and viewport are always visible in evidence details.

## Annotation

Owner can point, rectangle, or select DOM/component when bridge available. Annotation records screenshot, URL, viewport, coordinates, selector/component identity, reality/checkpoint, text/voice transcript, and creator. Sending feedback proposes a structured agent message with this bundle visible before dispatch.

## Component intelligence

Inspector may show source, props, dependencies, screenshots, usage, variants, and lineage. Promotion is an explicit owner command; similarity suggestions remain candidates.

## Responsive frames

Desktop, laptop, tablet, phone presets plus custom dimensions. Compare candidates at identical viewport. Avoid decorative device chrome unless testing safe-area behavior.

## Acceptance

- Annotation resolves to exact screenshot/checkpoint even after app changes.
- Preview origin cannot access Foundry control credentials.
- Visual review works from cached screenshot when runtime dies.
- Feedback packet is inspectable and reproducible.
- Keyboard can create textual annotation without pointer.
