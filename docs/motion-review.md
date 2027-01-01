# Motion references for My Tax SA

Start with “Where does R100 go?” A child should be able to tap a layer, read the amount and follow it into the budget. Motion can show which item stayed selected when the view changed. The amount, period and stage must make sense in a still frame.

These are design proposals. [Status](STATUS.md) records what ships. The review covers public browser previews and published descriptions. It does not establish how the original apps handle assistive technology, gestures or reduced motion.

## What the previews showed

| Spotted in Prod | Observed in the browser | Application and risk |
| --- | --- | --- |
| [Gallery](https://www.spottedinprod.com/) | A row of previews leaves part of the next item visible. | Use the edge of the next year to suggest more periods. Include labelled previous and next controls so discovery never depends on swiping. |
| [Staff pick 1420](https://www.spottedinprod.com/staff-picks/community-1420) | An exercise breakdown pairs colourful radial segments and icons with a two-column percentage key, including a zero. | Make the key a selectable list with names and exact values. Use bar length on a common scale for close comparisons. Keep a reported zero visible and mark missing values as unavailable. |
| [Staff pick 1473](https://www.spottedinprod.com/staff-picks/community-1473) | A timer sheet offers wheel selection and a row of time presets. | Pair a draggable selector with explicit year buttons. Small faded neighbours can be hard to read. Give every available year a legible label and an unambiguous selected state. |
| [Staff pick 152](https://www.spottedinprod.com/staff-picks/community-152) | A compact sheet groups three labelled money actions above a blurred background. | Keep related actions together, such as viewing the calculation and opening the source. Repeat the selected category in the sheet so background blur cannot hide the context. |

The [community 1361 link](https://www.spottedinprod.com/?clip=community-1361) opened the gallery without an identifiable clip. [Sending money](https://www.inspora.design/posts/sending-money) was inaccessible. Neither informed the interaction proposals. Timing and easing were not measured.

## What the Inspora descriptions suggest

The following entries were available as editorial descriptions. Playback was unverified.

- [Interactive photo memories](https://www.inspora.design/posts/interactive-photo-memories) connects a rotating collection with dates and places. When scrubbing a budget series, keep the authority and financial year next to the amount. Stop at the ends so the most recent year never wraps to the oldest.
- [Carousel turns into top navigation](https://www.inspora.design/posts/carousel-turns-into-top-navigation) condenses the same choices into a smaller row. Carry the selected category into a detail heading with a compact switcher. Preserve category order and the four primary destinations. Keep the same focused control when changing layout.
- [Sleep tracking](https://www.inspora.design/posts/sleep-tracking-dashboard-ui) places a summary above a timeline. [Heart rate](https://www.inspora.design/posts/heart-rate-tracker) pairs a prominent reading with recent history. Put the selected value above the plot where a finger cannot cover it. Use discrete marks for annual observations. Avoid a pulse or continuous line that suggests live updates or fills gaps.
- [Crypto transfers](https://www.inspora.design/posts/crypto-transfers) combines a dial with a sheet for checks. For an optional experiment, keep a typed amount alongside any dial and show the calculation on demand. Keep personal figures on-device.
- [Swapping ETFs](https://www.inspora.design/posts/playful-animation-for-swapping-etfs) distinguishes an order in progress from later milestones. Show the published stage beside each figure. Avoid moving coins from a taxpayer to a project or animating an estimate into a payment. Neither relationship follows from the R100 illustration.

## Interaction checks before release

1. Tap a labelled year or drag horizontally across the chart. Highlight the nearest published period, updating the mark, readout and selected row together. Preserve vertical page scrolling and browser zoom. On pointer cancellation restore the prior selection. A drag must never open a detail sheet on release.
2. Repeat with a keyboard and the labelled list alone. Provide visible focus, arrow navigation for a grouped selector and direct activation for detail. Announce the committed selection once, including year, amount, unit and stage. Avoid announcing each pointer movement.
3. Open the source and return. Restore the category, period, scroll position and invoking control. Support Escape and a visible close button. Keep focus within a modal while it is open.
4. Check forced colours, reduced motion, enlarged text and a narrow screen. Underline or outline the selection and name it in text. Replace rotation, sliding and inertia with immediate changes. Verify the full list remains usable without graphics. Test touch and screen readers on physical devices before claiming device support.
