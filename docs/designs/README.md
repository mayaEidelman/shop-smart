# Screen designs

Static HTML mockups of the app's main screens, 390×844 (phone), Hebrew, right-to-left.
They are design references, not production code: rebuild them as React Native components in
`apps/app` and `packages/ui`. The prices and store names in them are sample data.

| File | Screen |
| --- | --- |
| `Home.dc.html` | Home: search, savings this month, this week's basket, price watch, club benefits |
| `Main.dc.html` | Product price comparison across nearby stores, club-adjusted |
| `History.dc.html` | Price history chart and fake-sale check |
| `Watch.dc.html` | Price watch list and alerts |
| `Wallet.dc.html` | Club wallet: consumer clubs, chain clubs, credit cards |
| `List.dc.html` | Shared shopping list |
| `Stores.dc.html` | Store picker for the basket optimizer |
| `Basket.dc.html` | Split-basket result with alternatives |

Tab bar (all main screens): Home · Compare · Basket · Watch · Clubs.

Look: background #F5F6F2, text #15201A, savings green #1E6B45, warning orange #B4520A,
info blue #1F5FA8, font Rubik (Hebrew + Latin). Touch targets at least 44 px.

The files use a design-tool wrapper (`<x-dc>`, `{{accent}}` placeholders); read the inline styles
and markup for layout, and ignore the wrapper.
