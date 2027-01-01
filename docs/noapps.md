# What My Tax SA can learn from NoApps.app on iOS

Desk research, 1 January 2027. The evidence covers published behaviour. We did not run the app, measure task times or audit network traffic.

## How one app handles many tools

Secure Standards GmbH lists tools ranging from [Budget to Books and Workout](https://noapps.app/apps). The [iOS version history](https://apps.apple.com/us/app/noapps-app/id6762619934) shows how the developer manages that breadth.

| Release | Documented interaction | Design lesson to test |
| --- | --- | --- |
| 1.20.0 | Budget allows number entry directly in a row. A save confirmation opens the saved item on demand. | Let someone change an amount beside the result and keep their place. |
| 1.21.0 | Run, Cycle and Workout use the same stop and finish sequence. | Put the year, reporting status and source in consistent positions across views. |
| 1.24.0 | Users can hide tools and restore them from Hidden at the end of the list. | Keep secondary detail available on demand. A newcomer still faces the full list before customising it. |
| 1.25.0 | Notes, Journal and Letters open directly without a tip. | Let people explore a worked R100 example before asking for personal details. |
| 1.32.5 | Long titles wrap and rapid double taps no longer trigger duplicate actions. | Test long department names at large text sizes and repeat taps on slower phones. |

An [iOS reviewer in Türkiye](https://apps.apple.com/tr/app/noapps-app/id6762619934) valued tracking a day in one place. That single review says little about discoverability. [GroveTab](https://grovetab.com/app/noapps-app-6762619934) reproduces the product description and screenshots. Neither source establishes how easily first-time users find a tool.

## Offline use and responsibility for data

The [developer's privacy policy, sections 2–7](https://noapps.app/privacy) describes account-free local storage, airplane-mode access and no vendor sync. Store prices and purchase operations can require a connection. Sharing hands files to the user's chosen app. iPhone backup inclusion defaults to off. Users can export a protected backup, but the provider cannot recover a lost key. Apple's [privacy label](https://apps.apple.com/us/app/noapps-app/id6762619934) reports no data collection based on the developer's declaration. Apple explicitly says it has not verified that declaration.

## Proposed My Tax SA check

Start in airplane mode with a bundled, dated budget. Ask a first-time visitor to find health spending per R100, enter an optional personal estimate, inspect the source details and return to the same amount. Keep the calculation local. Show the publication date, budget stage and last successful refresh beside the figures. After reconnecting, refresh public data without transmitting the personal amount. Verify that a failed refresh preserves the previous snapshot and that switching years never silently mixes estimates and actuals.

## Visual audit of all six iPhone screenshots

Observed in the [US App Store gallery](https://apps.apple.com/us/app/noapps-app/id6762619934). The advertising captions sit outside the phone. The controls below refer to the interface inside it.

| Screenshot | Visible structure | Proposed application |
| --- | --- | --- |
| 1. Offline | Short grouped rows with coloured icons, chevrons and a single overflow control | Group spending detail by question. Keep amount, text and destination in one tap target. |
| 2. Notes | Search beside the title, content first, quiet metadata below each entry | Put search beside Places and show the municipality beneath each town match. |
| 3. Letters | Back, reply and overflow above a largely empty reading surface | Let a project update read like a dated story with source access beside it. |
| 4. Files | Compact list, thumbnail, filename and a second line with file size | Give each offline pack a name, size and reporting date, with progress in the same row. |
| 5. Guarded layers | The same Notes layout with a changed context label | Keep the same category order and geometry for R100 and personal amounts. Label the active amount explicitly. |
| 6. Budget | One prominent amount and a small chart, followed by expandable groups and inline amounts | Keep take-home pay visible while editing a salary. Show deductions in separate rows and explain each on tap. |

A screenshot does not establish how taps animate or how navigation is implemented. The proposed four tabs remain a My Tax SA choice. The independent evidence is too limited to infer usability across ages.
