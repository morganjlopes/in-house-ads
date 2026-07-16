# The In-House Case

An interactive calculator that makes the budget case for hiring an in-house ad manager. The pitch: a small percentage improvement on a big ad budget funds a real salary.

## The two paths

1. **Based on spend.** An efficiency improvement on monthly ad spend frees cash directly. 5% of $100,000 a month is $5,000 a month, roughly a $60,000 a year salary.
2. **Based on revenue.** A lift on ad-attributed revenue creates new money from the same spend. Smaller percentages go further here because the base is bigger.

Each path card has its own dollar input and improvement slider. Results show monthly value, annual budget, the salary it funds, and the kind of hire that salary gets you.

## Extras that sharpen the case

- **Agency fees input.** Money currently paid to an agency or contractor comes home when the work moves in-house, so it adds to every path (counted once in the combined view).
- **Strict mode toggle.** Adds about 30% on top of salary for payroll taxes and benefits, so the salaries shown are what the budget truly covers.
- **Break-even flip.** Instead of asking what an improvement is worth, it shows how small an improvement covers a target salary.
- **Combined banner.** One hire runs both plays at once, so the totals stack.

Inputs persist in localStorage. The Reset numbers button in the nav restores defaults.

## Running it

Static, no build. Open `index.html` directly in a browser, or use the `in-house-ads` launch config (port 5192).

## Assumptions baked in

- Loaded cost multiplier: 1.3 (payroll taxes + benefits)
- Salary bands in the hire tiers are rough US figures
- Revenue path treats revenue as budget. For a strict version, enter profit from ads instead of revenue.
