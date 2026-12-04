# Smart Invoice Generator

Create clean, professional invoices for small businesses — in the browser, no signup, no install.

Open `index.html` and start invoicing. Click **Load demo invoice** to try it straight away — it fills in a sample invoice (Abdullah Web Studio → Rose Beauty Salon) with live totals you can check: subtotal $750.00, tax 10% $75.00, discount 5% $37.50, total due $787.50.

## What it does

- Business + client details, with a live invoice preview
- Add / remove invoice items (description, quantity, price); totals update live
- Automatic invoice numbers (`INV-2026-001`, increments on every save)
- Invoice date + due date (defaults to 14 days from today)
- Tax % on the subtotal, discount as a fixed amount or a % of the subtotal
- Save invoices in the browser (localStorage) — load them back or delete them
- Saved clients: save repeat clients once, pick them from a dropdown to fill "Bill to"
- Your unfinished invoice is auto-saved as a draft and restored on reopen
- Validation: Save and Print are blocked until the business name, client name, at least one valid item, valid emails, tax 0–100%, discount within limits and due date on/after the invoice date are all correct — problems are listed in a banner and marked on the fields
- Print / save as PDF: the printout shows only the invoice, on a clean A4 layout
- Mobile friendly: items become stacked cards on small screens, no horizontal scrolling

## How to use

1. Open `index.html` in any browser.
2. Either click **Load demo invoice**, or fill in your business and client details.
3. Add items. Totals update live.
4. Click **Save invoice** to keep it in the browser, or **Print / Save PDF** to print or save it.
5. Saved invoices and clients are listed on the page — Load a saved invoice to edit it again, or pick a saved client from the "Saved client" dropdown.

## Tech

Plain HTML, CSS and JavaScript. No build step, no dependencies. Invoices, clients and drafts are stored in the browser's localStorage — nothing leaves your computer.

## Author

Muhammad Abdullah — web developer. Portfolio: https://mu-abdullahdev.github.io/portfolio/
