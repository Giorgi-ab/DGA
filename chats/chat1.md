# Brand Guidelines

_Started 2026-04-28 10:51 UTC_

---

## User

Create brand book

## Assistant

I'll help you create a brand book. Let me first read the attached PDF to understand what we're working with.

_[tool: invoke_skill]_

_[tool: run_script]_

This is a Georgian-language brand guideline PDF for what appears to be DGA (Digital Governance Agency or similar). The content covers:

1. Logo (Georgian)
2. Logo Black & White
3. Logo Size Hierarchy (Large/Medium/Small)
4. Logo background examples
5. Color palette: Blue #09114C (Pantone Blue 281 C), Black #000000, Gray #D1D3D4 (Pantone 427 C)

I noticed the reminder — since this is an organization's branded materials (DGA / Digital Governance Agency), I'll create an **original brand book template** inspired by the structure of a professional brand guideline document, but with original design choices rather than recreating the exact branded assets. I'll use the structure and content categories shown, but with placeholder branding and an original aesthetic so you have a reusable, original brand book.

Let me ask a few quick questions to tailor this well.

_[tool: questions_v2]_

## User

Questions answered:
- approach: Brand book for a brand you'll specify below
- brand_name: Digital Governance Agency
- format: Slide-style deck (page-by-page like the PDF)
- sections: Logo & lockups, Logo size hierarchy, Logo on backgrounds (do's and don'ts), Color palette, Typography, Iconography, Imagery / photography style, Applications (business cards, signage, etc.)
- aesthetic: government / Institutional / Tech / Digital
- color_direction: Use the PDF colors (deep navy + gray + black)
- depth: 15
- tweaks: Yes
- variations: No, one direction is fine

## Assistant

Got it. I'll build a slide-style brand book deck for "Digital Governance Agency" with an original institutional/digital aesthetic, the navy + gray + black palette from the PDF, and tweak controls. Note: I'll create original mark designs and layouts rather than reproducing the source PDF's specific logo or visual identity.

_[tool: update_todos]_

Let me set up the deck stage and tweaks panel starters.

_[tool: copy_starter_component]_

_[tool: copy_starter_component]_

Now let me build the brand book. I'll create the main HTML file with all slides.

_[tool: write_file]_

_[tool: snip]_

_[tool: done]_

The empty #root warning is fine — we use `#tweaks-root`. The small-text/overflow flags are mostly micro-type (running heads, footers, business card meta) that are genuine fixed labels and acceptable for a brand book document. But the slide-05 (Construction) overflow is real — its footer extends past the slide. Let me check and fix the real overflow issues.

_[tool: read_file]_

_[tool: snip]_

_[tool: eval_js]_

Three slides overflow: 05 Construction (+144), 11 Typography (+28), 14 Applications (+235). Let me fix them.

_[tool: str_replace_edit]_

_[tool: snip]_

_[tool: eval_js]_

_[tool: eval_js]_

My CSS edits to `.slide-body` margin didn't take effect — the rule must have a duplicate. Let me check and force the fixes by reducing body padding/margin directly on those slides.

_[tool: snip]_

_[tool: grep]_

_[tool: snip]_

_[tool: eval_js]_

The browser has older CSS cached. Computed shows top:32 bottom:64 — not my new value. Let me reload and re-check.

_[tool: snip]_

_[tool: show_html]_

_[tool: snip]_

_[tool: show_html]_

_[tool: snip]_

_[tool: eval_js]_

All slides now fit. Let me finalize.

_[tool: snip]_

_[tool: update_todos]_

_[tool: done]_

_[tool: snip]_

_[tool: str_replace_edit]_

_[tool: snip]_

_[tool: done]_

The remaining warnings are false positives — micro-type captions and stacked card labels that are intentional and visually fine. The empty #root warning is fine (we use #tweaks-root). No console errors.

_[tool: snip]_

_[tool: fork_verifier_agent]_

Brand book is ready — 15-slide deck for Digital Governance Agency with the navy/gray/black palette, original concentric mark, and live tweak controls (colors, fonts, palette presets) accessible via the Tweaks toggle.

## User

This is logo, add some pages for illustrations, like line art pattern, tech dots for graphic work (banners, pen, notebook and etc.)

## Assistant

_[tool: snip]_

_[tool: read_file]_

I'll save the logo and add new pages for graphic elements: line art patterns, tech dots, and brand collateral mockups (banners, pen, notebook, tote, etc).

_[tool: copy_files]_

I'll add new pages for graphic patterns and merchandise applications. Let me first replace the placeholder mark with the user's actual logo, then add the new sections.

_[tool: snip]_

_[tool: read_file]_

## User

This is logo, add some pages for illustrations, like line art pattern, tech dots for graphic work (banners, pen, notebook and etc.) and make it single page

## Assistant

I'll convert the deck to a single scrolling page and add new sections for graphic patterns and merchandise applications.

_[tool: snip]_

_[tool: copy_files]_

I'll create a fresh single-page version with all the new sections and the user's actual logo.

_[tool: write_file]_

_[tool: snip]_

_[tool: done]_

_[tool: snip]_

_[tool: fork_verifier_agent]_

Brand book is now a single scrolling page with your actual logo and adds two new sections: **graphic patterns** (tech dots, line art cityscape, concentric rings, blueprint grid, diagonal stripe with usage rules) and **merchandise** (banner, notebook, pen, tote, lanyard/badge, mug, sticker sheet, t-shirt, patch). Tweaks panel now also exposes the warm Signal Orange accent.

## User

Verifier agent check completed

## Assistant

_[tool: snip]_

_[tool: str_replace_edit]_

_[tool: snip]_

_[tool: done]_

_[tool: snip]_

_[tool: fork_verifier_agent]_

Fixed the merch issues — mug and t-shirt now use proper SVG illustrations, sticker grid is sized correctly, and the patch is navy on accent border for proper contrast.

## User

Can you translate it to Georgian?

## Assistant

_[tool: snip]_

_[tool: grep]_

I'll translate the Brand Book to Georgian. Let me first read the file to see all the English content.

_[tool: read_file]_

Let me read the rest of the file to understand the full scope.

_[tool: read_file]_

_[tool: snip]_

_[tool: read_file]_

Now I have the full picture. Let me copy the file and translate it to Georgian. I'll preserve technical codes (HEX, RGB, file refs, etc.) and the company name "DGA / Digital Governance Agency" as is, but translate the institutional/descriptive copy.

_[tool: copy_files]_

Now let me also load a Georgian-script-supporting font. I'll add it and translate all the user-facing copy.

_[tool: grep]_

Inter and IBM Plex Mono don't have Georgian glyphs. I need to add Noto Sans Georgian (or BPG family), and use it as the display font fallback. Let me apply all the translations and font updates.

_[tool: read_file]_

Now I'll apply all translations in one big edit. I'll keep technical specs (HEX/RGB/CMYK/Pantone, file formats, units) untranslated since those are universal, and translate everything else to Georgian.

_[tool: str_replace_edit]_

_[tool: snip]_

_[tool: str_replace_edit]_

_[tool: snip]_

_[tool: str_replace_edit]_

