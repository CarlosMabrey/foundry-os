# Visual Foundations

Status: candidate v1

## Identity

Foundry communicates calm power: an elevated view over software and intelligent workers, not chat chaos. The default theme is dark because graphs, previews, and long-running control surfaces benefit from a stable low-luminance field. Light mode remains an intentional later theme informed by Luminous Paper.

## Color tokens

Initial targets, subject to contrast validation:

```text
bg.canvas        #080B0E
bg.shell         #0D1115
surface.1        rgba(20, 27, 33, .86)
surface.2        rgba(27, 35, 42, .92)
surface.critical #151A1F
line.subtle      rgba(220, 235, 245, .10)
line.strong      rgba(220, 235, 245, .22)
ink.primary      #F2F6F8
ink.secondary    #B7C1C8
ink.muted        #7F8B94
status.active    #36C8F4
status.verified  #57C778
status.waiting   #E6A23C
status.danger    #E35D5D
```

Provider colors are never global semantics. Provider identity may use a small local accent while verified/warning/danger retain fixed meanings.

## Type

Segoe UI Variable/system sans; Cascadia Mono/system monospace. Scale: 28/34 title, 20/26 section, 16/24 primary body, 14/21 body/control, 12/16 label, 11/15 evidence caption, 13/20 code. Critical information never uses caption size.

## Materials

1. Canvas: opaque, subtle local noise only.
2. Structural glass: navigation and floating tools, 8–12px blur.
3. Focus glass: transient inspector/menu, 16–20px blur.
4. Critical: opaque for security, merge, destructive decisions.

`reduced-transparency` replaces layers 2–3 with opaque equivalents. No layout depends on seeing through glass.

## Geometry

4px base unit. Main spacing: 8, 12, 16, 24, 32, 48. Radius: 6 for controls, 10 for groups, 14 for focus surfaces, pill only for compact statuses. Borders express containment/evidence, not decoration.

## Motion

120–180ms feedback, 220–320ms panels, 400–600ms spatial transitions. Use opacity/transform/layout interpolation. Stable graph positions take precedence over visual flourish. No idle continuous animation except low-frequency active-agent presence; all motion stops under reduced motion.

## Icons

One coherent 1.5px SVG set. Labels accompany unfamiliar actions. Provider marks are optional metadata; critical controls use product-semantic icons.

## Foundation gates

- AA contrast against opaque and glass worst cases.
- 100–200% Windows scaling.
- high contrast, reduced motion, reduced transparency.
- states understandable in grayscale.
- no more than two blur and three elevation tokens.
