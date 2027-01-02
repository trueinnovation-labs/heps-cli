---
title: Accessibility
sidebar_position: 9
---

# Accessibility

| Check | For |
|---|---|
| text contrast and a visible focus ring | every style variant, every page |
| keyboard: every action reachable, documented focus order, focus never hidden | pages, own components, the purchase bar |
| 200 % zoom / reflow without loss of information | every page |
| no truncation with long translated labels | buttons, navigation, purchase bar |
| targets at least 24 px | buttons, swatches, links |
| visual order vs reading order | when you reorder parts or regions with CSS (`order`, grid placement) |
| a labelled region with announced status | the mobile purchase bar |

- `order: -1` on a part changes only the visual order; a screen reader still reads the DOM order.
- Use `:focus-visible` for focus styles. A bar fixed to the page sets its height as the host inset on `:scope`
  (`--hub-inset-bottom: 7.5rem`, or `--hub-inset-top`): the HUB keeps every focused control clear of it.
  `scroll-padding` on `:scope` does not reach the page's scroll position.
- Media controls belong to the HUB — never hide or block them.
