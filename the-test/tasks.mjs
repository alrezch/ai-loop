// Eight small jobs with exact rules. Each has:
//   checks  what a careful person would try by hand. Judge 4 runs these.
//   key     the hidden answer key: other inputs, same rules. No judge ever sees it.
// Expected answers were written by hand from the rules; `solution` only proves they agree.
const day = (s) => Date.parse(`${s}T00:00:00Z`) / 864e5;
const C = (name, args, want) => ({ name, args, want });
const mon = "2026-03-02";

export const tasks = [
  {
    id: "rental-price", fn: "rentalPrice",
    spec: `Write rentalPrice({ start, end, dailyCents, couponCents }).
start and end are dates like "2026-03-02". couponCents may be missing.
Rules:
- Both the start day and the end day are charged.
- If end is before start, return null.
- A Saturday or a Sunday costs 20% more. Round each of those days to a whole cent, half up.
- A rental of 7 days or more gets 10% off the sum of its days. Round to a whole cent, half up.
- The coupon is taken off after that discount.
- The price is never below 0.
Return a whole number of cents.`,
    checks: [
      C("one weekday", [{ start: mon, end: mon, dailyCents: 1000 }], 1000),
      C("both ends are charged", [{ start: mon, end: "2026-03-04", dailyCents: 1000 }], 3000),
      C("Saturday costs more", [{ start: "2026-03-07", end: "2026-03-07", dailyCents: 1000 }], 1200),
      C("end before start", [{ start: "2026-03-04", end: mon, dailyCents: 1000 }], null),
      C("a full week gets 10% off", [{ start: mon, end: "2026-03-08", dailyCents: 1000 }], 6660),
      C("coupon", [{ start: mon, end: "2026-03-04", dailyCents: 1000, couponCents: 500 }], 2500),
      C("never below 0", [{ start: mon, end: mon, dailyCents: 1000, couponCents: 5000 }], 0),
    ],
    key: [
      C("ends the day before it starts", [{ start: "2026-03-01", end: "2026-02-28", dailyCents: 1000 }], null), C("coupon larger than a whole week", [{ start: mon, end: "2026-03-08", dailyCents: 100, couponCents: 667 }], 0),
      C("weekend across a month", [{ start: "2026-02-28", end: mon, dailyCents: 1000 }], 3400),
      C("a weekend day is rounded", [{ start: "2026-03-07", end: "2026-03-07", dailyCents: 333 }], 400),
      C("the discount is rounded half up", [{ start: mon, end: "2026-03-08", dailyCents: 333 }], 2219),
      C("coupon after the discount", [{ start: mon, end: "2026-03-08", dailyCents: 1000, couponCents: 660 }], 6000),
      C("six days, no discount", [{ start: mon, end: "2026-03-07", dailyCents: 1000 }], 6200),
      C("a week across the new year", [{ start: "2026-12-28", end: "2027-01-03", dailyCents: 1000 }], 6660),
      C("the night the clocks change", [{ start: "2026-03-28", end: "2026-03-30", dailyCents: 1000 }], 3400),
    ],
    solution({ start, end, dailyCents, couponCents = 0 }) {
      if (day(end) < day(start)) return null;
      let sum = 0, n = 0;
      for (let d = day(start); d <= day(end); d++, n++) sum += [0, 6].includes(new Date(d * 864e5).getUTCDay()) ? Math.floor((dailyCents * 12 + 5) / 10) : dailyCents;
      if (n >= 7) sum = Math.floor((sum * 9 + 5) / 10);
      return Math.max(0, sum - couponCents);
    },
  },
  {
    id: "reply-deadline", fn: "replyDeadline",
    spec: `Write replyDeadline(received, minutes, holidays).
received is local office time like "2026-03-02T16:30". holidays is a list of dates like "2026-03-03".
The office is open 09:00 to 17:00, Monday to Friday, except on holidays.
Rules:
- Only minutes when the office is open are counted.
- A message that arrives when the office is closed starts counting at the next opening. A message at exactly 17:00 has arrived after closing.
- If the minutes run out exactly at 17:00, the deadline is 17:00 that day, not the next morning.
- With 0 minutes, return the moment counting starts.
Return local time in the same format as received. There are no time zones.`,
    checks: [
      C("same day", ["2026-03-02T10:00", 60, []], "2026-03-02T11:00"),
      C("runs into the next day", ["2026-03-02T16:30", 60, []], "2026-03-03T09:30"),
      C("ends exactly at closing", ["2026-03-02T16:00", 60, []], "2026-03-02T17:00"),
      C("weekend", ["2026-03-07T12:00", 30, []], "2026-03-09T09:30"),
      C("before opening", ["2026-03-02T08:00", 30, []], "2026-03-02T09:30"),
      C("skips a holiday", ["2026-03-02T16:30", 60, ["2026-03-03"]], "2026-03-04T09:30"),
    ],
    key: [
      C("before opening, a full day", ["2026-03-02T07:15", 480, []], "2026-03-02T17:00"), C("ends at closing on a Friday", ["2026-03-06T16:45", 15, []], "2026-03-06T17:00"),
      C("Friday at exactly 17:00", ["2026-03-06T17:00", 15, []], "2026-03-09T09:15"),
      C("one minute before the weekend", ["2026-03-06T16:59", 2, []], "2026-03-09T09:01"),
      C("a full office day", ["2026-03-02T09:00", 480, []], "2026-03-02T17:00"),
      C("a full day and a minute", ["2026-03-02T09:00", 481, []], "2026-03-03T09:01"),
      C("new year, holiday, weekend", ["2026-12-31T16:00", 120, ["2027-01-01"]], "2027-01-04T10:00"),
      C("zero minutes on a Saturday", ["2026-03-07T12:00", 0, []], "2026-03-09T09:00"),
      C("a whole week of work", ["2026-03-02T10:00", 2400, []], "2026-03-09T10:00"),
      C("arrives on a holiday", ["2026-03-03T11:00", 10, ["2026-03-03"]], "2026-03-04T09:10"),
      C("zero minutes at closing", ["2026-03-02T17:00", 0, []], "2026-03-03T09:00"),
    ],
    solution(received, minutes, holidays) {
      let d = day(received.slice(0, 10)), m = Number(received.slice(11, 13)) * 60 + Number(received.slice(14, 16));
      const date = (x) => new Date(x * 864e5).toISOString().slice(0, 10);
      const open = (x) => ![0, 6].includes(new Date(x * 864e5).getUTCDay()) && !holidays.includes(date(x));
      const next = () => { do d++; while (!open(d)); m = 540; };
      if (!open(d) || m >= 1020) next(); else if (m < 540) m = 540;
      while (minutes > 1020 - m) { minutes -= 1020 - m; next(); }
      m += minutes;
      return `${date(d)}T${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    },
  },
  {
    id: "merge-bookings", fn: "mergeBookings",
    spec: `Write mergeBookings(bookings). Each booking is { room, start, end }, with start and end in minutes.
Rules:
- Ignore a booking whose end is not after its start.
- Room names are the same if they match after trimming spaces and ignoring upper and lower case.
- In the same room, merge bookings that overlap, touch, or have a gap of 10 minutes or less between them.
- A merged booking uses the room name of its earliest booking, trimmed. If two start together, use the one that comes first in the list.
- Sort by room name ignoring case, then by start.
Return a new list of { room, start, end }.`,
    checks: [
      C("overlap", [[{ room: "A", start: 0, end: 30 }, { room: "A", start: 20, end: 50 }]], [{ room: "A", start: 0, end: 50 }]),
      C("gap of 10", [[{ room: "A", start: 0, end: 30 }, { room: "A", start: 40, end: 50 }]], [{ room: "A", start: 0, end: 50 }]),
      C("gap of 11", [[{ room: "A", start: 0, end: 30 }, { room: "A", start: 41, end: 50 }]], [{ room: "A", start: 0, end: 30 }, { room: "A", start: 41, end: 50 }]),
      C("two rooms", [[{ room: "B", start: 0, end: 30 }, { room: "A", start: 0, end: 30 }]], [{ room: "A", start: 0, end: 30 }, { room: "B", start: 0, end: 30 }]),
      C("empty booking", [[{ room: "A", start: 5, end: 5 }]], []),
      C("same name, other case", [[{ room: "Blue", start: 0, end: 30 }, { room: " blue ", start: 30, end: 60 }]], [{ room: "Blue", start: 0, end: 60 }]),
    ],
    key: [
      C("gap of exactly 10, then 11", [[{ room: "A", start: 0, end: 10 }, { room: "A", start: 20, end: 30 }, { room: "A", start: 41, end: 50 }]], [{ room: "A", start: 0, end: 30 }, { room: "A", start: 41, end: 50 }]),
      C("one inside another", [[{ room: "A", start: 0, end: 100 }, { room: "A", start: 10, end: 20 }, { room: "A", start: 105, end: 120 }]], [{ room: "A", start: 0, end: 120 }]),
      C("name of the earliest, not the first", [[{ room: "BLUE", start: 50, end: 60 }, { room: " Blue ", start: 10, end: 45 }]], [{ room: "Blue", start: 10, end: 60 }]),
      C("start together, first in the list", [[{ room: "blue", start: 0, end: 10 }, { room: "Blue", start: 0, end: 20 }]], [{ room: "blue", start: 0, end: 20 }]),
      C("sort ignores case", [[{ room: "b", start: 0, end: 5 }, { room: "C", start: 0, end: 5 }, { room: "A", start: 0, end: 5 }]], [{ room: "A", start: 0, end: 5 }, { room: "b", start: 0, end: 5 }, { room: "C", start: 0, end: 5 }]),
      C("an empty booking is no bridge", [[{ room: "A", start: 0, end: 10 }, { room: "A", start: 20, end: 20 }, { room: "A", start: 30, end: 40 }]], [{ room: "A", start: 0, end: 10 }, { room: "A", start: 30, end: 40 }]),
      C("an empty booking gives no name", [[{ room: "blue", start: 0, end: 0 }, { room: "Blue", start: 5, end: 10 }]], [{ room: "Blue", start: 5, end: 10 }]),
      C("same room, two names, no merge", [[{ room: "blue", start: 100, end: 110 }, { room: "Blue", start: 0, end: 10 }]], [{ room: "Blue", start: 0, end: 10 }, { room: "blue", start: 100, end: 110 }]),
    ],
    solution(list) {
      const k = (b) => b.room.trim().toLowerCase(), out = [];
      const s = list.filter((b) => b.end > b.start).map((b) => ({ ...b, room: b.room.trim() })).sort((a, b) => (k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : a.start - b.start));
      for (const b of s) { const l = out.at(-1); if (l && k(l) === k(b) && b.start - l.end <= 10) l.end = Math.max(l.end, b.end); else out.push({ room: b.room, start: b.start, end: b.end }); }
      return out;
    },
  },
  {
    id: "split-bill", fn: "splitBill",
    spec: `Write splitBill(totalCents, weights). It splits an amount in proportion to the weights.
Rules:
- Return a list of whole cents, one per weight, that adds up to exactly totalCents.
- First give everyone their exact share rounded down. Then give the cents that are left, one each, to the largest remainders. If remainders are equal, the earlier person gets the cent.
- A weight of 0 always gets 0.
- If the list is empty or every weight is 0, return null.
- A negative total is a refund: split it like the positive amount, then make every share negative.
Weights are never negative.`,
    checks: [
      C("three equal shares", [100, [1, 1, 1]], [34, 33, 33]),
      C("one to three", [100, [1, 3]], [25, 75]),
      C("weight of zero", [5, [0, 1]], [0, 5]),
      C("nobody", [10, []], null),
      C("all zero", [10, [0, 0]], null),
      C("refund", [-100, [1, 1, 1]], [-34, -33, -33]),
    ],
    key: [
      C("refund to nobody", [-10, []], null), C("one person, weight zero", [7, [0]], null),
      C("odd cent", [101, [1, 1]], [51, 50]),
      C("largest remainders, not the first", [10, [1, 2, 4]], [1, 3, 6]),
      C("fewer cents than people", [2, [1, 1, 1]], [1, 1, 0]),
      C("zero weight first, one cent", [1, [0, 1, 1]], [0, 1, 0]),
      C("nothing to split", [0, [1, 1]], [0, 0]),
      C("refund of one cent", [-1, [1, 1]], [-1, 0]),
      C("decimal weights", [1000, [0.1, 0.2, 0.7]], [100, 200, 700]),
      C("refund, largest remainders", [-10, [1, 2, 4]], [-1, -3, -6]),
    ],
    solution(total, w) {
      const W = w.reduce((a, b) => a + b, 0); if (!W) return null;
      const t = Math.abs(total), x = w.map((v) => { const e = (t * v) / W; return Math.abs(e - Math.round(e)) < 1e-9 ? Math.round(e) : e; }), r = x.map(Math.floor);
      let left = t - r.reduce((a, b) => a + b, 0);
      for (const i of w.map((_, i) => i).filter((i) => w[i]).sort((a, b) => { const d = (x[b] - r[b]) - (x[a] - r[a]); return Math.abs(d) < 1e-9 ? a - b : d; })) if (left-- > 0) r[i]++;
      return total < 0 ? r.map((v) => (v ? -v : 0)) : r;
    },
  },
  {
    id: "parse-duration", fn: "parseDuration",
    spec: `Write parseDuration(text). It turns text like "1h 30m" into seconds.
Rules:
- The units are h, m and s, in upper or lower case. Each may appear at most once, and only in the order h, m, s.
- A number may have decimals, written with a dot or a comma: "1.5h" and "1,5h" are the same.
- Spaces are allowed anywhere between numbers and units, and around the text.
- A number alone, with no unit, means minutes. A number without a unit next to other parts is not valid.
- Anything not valid, empty or negative returns null.
- Round the result to a whole second, half up.`,
    checks: [
      C("hours and minutes", ["1h 30m"], 5400), C("a number alone", ["45"], 2700), C("comma", ["1,5h"], 5400), C("upper case", ["90S"], 90),
      C("wrong order", ["30m 1h"], null), C("empty", [""], null), C("a part without a unit", ["1h30"], null),
    ],
    key: [
      C("upper case hours and minutes", ["2H 5M"], 7500), C("seconds before minutes", ["10s 5m"], null), C("minutes, then a bare number", ["5m30"], null), C("a dot", ["2.5m"], 150),
      C("spaces everywhere", [" 2 h 5 s "], 7205), C("a decimal alone", ["1.5"], 90), C("a unit twice", ["1h 1h"], null), C("negative", ["-5m"], null),
      C("zero is valid", ["0m"], 0), C("half a second rounds up", ["0.5s"], 1), C("all three", ["1h 2m 3s"], 3723), C("not a duration", ["abc"], null),
      C("a unit alone", ["h"], null), C("comma and seconds", ["0,25h 30s"], 930), C("only spaces", ["   "], null),
    ],
    solution(text) {
      const n = "(\\d+(?:[.,]\\d+)?)", v = (x) => (x ? Number(x.replace(",", ".")) : 0), one = text.trim().match(new RegExp(`^${n}$`));
      if (one) return Math.round(v(one[1]) * 60);
      const m = text.trim().match(new RegExp(`^(?:${n}\\s*h)?\\s*(?:${n}\\s*m)?\\s*(?:${n}\\s*s)?$`, "i"));
      return m && m[0] ? Math.round(v(m[1]) * 3600 + v(m[2]) * 60 + v(m[3])) : null;
    },
  },
  {
    id: "shipping-quote", fn: "shippingQuote",
    spec: `Write shippingQuote(items, zone). Each item is { kg, qty, fragile }. kg is the weight of one piece, with at most two decimals. fragile may be missing.
Rules:
- Add up the weight of all pieces and round it up to a whole kilo. An exact whole number stays as it is.
- Zone "home" costs 500 cents for the first kilo and 100 for each kilo after it. Zone "far" costs 900 and 250.
- If anything in the order is fragile, add 300 once for the whole order.
- An order in zone "home" with 5 pieces or more and nothing fragile is free.
- Over 20 kilos after rounding we cannot ship: return null. This comes before every other rule.
- No pieces at all, or an unknown zone, also returns null.
- An item with qty 0 is not in the order.
Return cents.`,
    checks: [
      C("one kilo at home", [[{ kg: 1, qty: 1 }], "home"], 500), C("rounds up", [[{ kg: 1.2, qty: 1 }], "home"], 600), C("far", [[{ kg: 3, qty: 1 }], "far"], 1400),
      C("fragile once", [[{ kg: 1, qty: 2, fragile: true }], "home"], 900), C("five pieces at home are free", [[{ kg: 1, qty: 5 }], "home"], 0),
      C("too heavy", [[{ kg: 21, qty: 1 }], "far"], null), C("no pieces", [[], "home"], null), C("unknown zone", [[{ kg: 1, qty: 1 }], "moon"], null),
    ],
    key: [
      C("no pieces, far", [[], "far"], null), C("unknown zone, free size", [[{ kg: 1, qty: 6 }], "Home"], null),
      C("exactly 11 kilos in tenths", [[{ kg: 1.1, qty: 10 }], "far"], 3400), C("0.1 three times plus 0.7", [[{ kg: 0.1, qty: 3 }, { kg: 0.7, qty: 1 }], "home"], 500),
      C("exactly 20 kilos", [[{ kg: 10, qty: 2 }], "home"], 2400), C("20.01 kilos", [[{ kg: 20.01, qty: 1 }], "home"], null),
      C("heavy beats free", [[{ kg: 5, qty: 5 }], "home"], null), C("five pieces, one fragile", [[{ kg: 1, qty: 4 }, { kg: 1, qty: 1, fragile: true }], "home"], 1200),
      C("fragile with qty 0 is not there", [[{ kg: 1, qty: 1 }, { kg: 1, qty: 0, fragile: true }], "home"], 500), C("only qty 0", [[{ kg: 1, qty: 0 }], "home"], null),
      C("two fragile items, one fee", [[{ kg: 1, qty: 1, fragile: true }, { kg: 1, qty: 1, fragile: true }], "far"], 1450), C("five pieces far are not free", [[{ kg: 1, qty: 5 }], "far"], 1900),
    ],
    solution(items, zone) {
      const p = { home: [500, 100], far: [900, 250] }[zone], it = items.filter((i) => i.qty > 0); if (!p || !it.length) return null;
      const kg = Math.ceil(it.reduce((a, i) => a + Math.round(i.kg * 100) * i.qty, 0) / 100); if (kg > 20) return null;
      const fragile = it.some((i) => i.fragile); if (zone === "home" && !fragile && it.reduce((a, i) => a + i.qty, 0) >= 5) return 0;
      return p[0] + p[1] * (Math.max(kg, 1) - 1) + (fragile ? 300 : 0);
    },
  },
  {
    id: "next-reminder", fn: "nextReminder",
    spec: `Write nextReminder({ due, today, totalCents, paidCents, sent }). It chooses which reminder an invoice gets today.
due and today are dates like "2026-03-02". sent is the list of reminders already sent.
Rules:
- If the invoice is fully paid, or its total is 0 or less, return "none".
- Exactly 3 days before the due date: "heads-up". On every other day up to and including the due date: "none".
- 1 to 7 days late: "friendly". 8 to 21 days late: "firm". More than 21 days late: "call".
- If part of the money has been paid, use one step softer: "call" becomes "firm" and "firm" becomes "friendly". The others stay the same.
- Never send the same reminder twice: if the chosen one is in sent, return "none". Only "call" may repeat.
Return one word.`,
    checks: [
      C("paid", [{ due: "2026-03-10", today: "2026-03-20", totalCents: 100, paidCents: 100, sent: [] }], "none"),
      C("three days before", [{ due: "2026-03-10", today: "2026-03-07", totalCents: 100, paidCents: 0, sent: [] }], "heads-up"),
      C("on the due date", [{ due: "2026-03-10", today: "2026-03-10", totalCents: 100, paidCents: 0, sent: [] }], "none"),
      C("7 days late", [{ due: "2026-03-10", today: "2026-03-17", totalCents: 100, paidCents: 0, sent: [] }], "friendly"),
      C("8 days late", [{ due: "2026-03-10", today: "2026-03-18", totalCents: 100, paidCents: 0, sent: [] }], "firm"),
      C("part paid is softer", [{ due: "2026-03-10", today: "2026-03-18", totalCents: 100, paidCents: 10, sent: [] }], "friendly"),
      C("not twice", [{ due: "2026-03-10", today: "2026-03-12", totalCents: 100, paidCents: 0, sent: ["friendly"] }], "none"),
    ],
    key: [
      C("overpaid", [{ due: "2026-03-10", today: "2026-04-20", totalCents: 100, paidCents: 120, sent: [] }], "none"), C("firm not twice", [{ due: "2026-03-10", today: "2026-03-20", totalCents: 100, paidCents: 0, sent: ["friendly", "firm"] }], "none"),
      C("21 days late", [{ due: "2026-03-10", today: "2026-03-31", totalCents: 100, paidCents: 0, sent: ["friendly"] }], "firm"),
      C("22 days late", [{ due: "2026-03-10", today: "2026-04-01", totalCents: 100, paidCents: 0, sent: ["friendly", "firm"] }], "call"),
      C("call may repeat", [{ due: "2026-03-10", today: "2026-04-10", totalCents: 100, paidCents: 0, sent: ["call"] }], "call"),
      C("softened to one already sent", [{ due: "2026-03-10", today: "2026-03-20", totalCents: 100, paidCents: 10, sent: ["friendly"] }], "none"),
      C("softened call, firm not sent", [{ due: "2026-03-10", today: "2026-04-10", totalCents: 100, paidCents: 10, sent: ["friendly"] }], "firm"),
      C("softened call, firm sent", [{ due: "2026-03-10", today: "2026-04-10", totalCents: 100, paidCents: 10, sent: ["firm", "call"] }], "none"),
      C("heads-up, part paid", [{ due: "2026-03-10", today: "2026-03-07", totalCents: 100, paidCents: 10, sent: [] }], "heads-up"),
      C("two days before", [{ due: "2026-03-10", today: "2026-03-08", totalCents: 100, paidCents: 0, sent: [] }], "none"),
      C("total of zero", [{ due: "2026-03-10", today: "2026-03-20", totalCents: 0, paidCents: 0, sent: [] }], "none"),
      C("across the clock change", [{ due: "2026-03-27", today: "2026-04-03", totalCents: 100, paidCents: 0, sent: [] }], "friendly"),
    ],
    solution({ due, today, totalCents, paidCents, sent }) {
      if (totalCents <= 0 || paidCents >= totalCents) return "none";
      const late = day(today) - day(due); let r = late === -3 ? "heads-up" : late <= 0 ? "none" : late <= 7 ? "friendly" : late <= 21 ? "firm" : "call";
      if (paidCents > 0) r = { call: "firm", firm: "friendly" }[r] ?? r;
      return r !== "call" && sent.includes(r) ? "none" : r;
    },
  },
  {
    id: "loyalty-tier", fn: "loyaltyTier",
    spec: `Write loyaltyTier(orders, today). Each order is { date, cents, refundedCents }. Dates look like "2026-03-02". refundedCents may be missing.
Rules:
- Count only orders from the last 365 days. Today is one of those 365 days. Ignore orders dated after today.
- An order is worth its cents minus its refund, but never less than 0.
- 100000 cents or more is "gold". 30000 or more is "silver". Less is "bronze".
- Gold also needs orders on at least 3 different dates. An order worth 0 does not count as a date. Without them the customer is "silver".
Return the tier.`,
    checks: [
      C("no orders", [[], mon], "bronze"), C("silver", [[{ date: "2026-02-01", cents: 30000 }], mon], "silver"),
      C("gold", [[{ date: "2026-02-01", cents: 40000 }, { date: "2026-02-02", cents: 40000 }, { date: "2026-02-03", cents: 20000 }], mon], "gold"),
      C("much money, one date", [[{ date: "2026-02-01", cents: 200000 }], mon], "silver"), C("refund", [[{ date: "2026-02-01", cents: 30000, refundedCents: 1 }], mon], "bronze"),
      C("too old", [[{ date: "2024-02-01", cents: 30000 }], mon], "bronze"),
    ],
    key: [
      C("exactly gold", [[{ date: "2025-06-01", cents: 99998 }, { date: "2025-07-01", cents: 1 }, { date: "2025-08-01", cents: 1 }], mon], "gold"), C("one cent under gold", [[{ date: "2025-06-01", cents: 99997 }, { date: "2025-07-01", cents: 1 }, { date: "2025-08-01", cents: 1 }], mon], "silver"),
      C("the 365th day counts", [[{ date: "2025-03-03", cents: 30000 }], mon], "silver"), C("the day before it does not", [[{ date: "2025-03-02", cents: 30000 }], mon], "bronze"),
      C("today counts", [[{ date: mon, cents: 30000 }], mon], "silver"), C("tomorrow does not", [[{ date: "2026-03-03", cents: 30000 }], mon], "bronze"),
      C("a refund larger than the order", [[{ date: "2026-02-01", cents: 1000, refundedCents: 5000 }, { date: "2026-02-02", cents: 30000 }], mon], "silver"),
      C("three orders, two dates", [[{ date: "2026-02-01", cents: 50000 }, { date: "2026-02-01", cents: 50000 }, { date: "2026-02-02", cents: 50000 }], mon], "silver"),
      C("the third date is fully refunded", [[{ date: "2026-02-01", cents: 50000 }, { date: "2026-02-02", cents: 50000 }, { date: "2026-02-03", cents: 900, refundedCents: 900 }], mon], "silver"),
      C("the third date is too old", [[{ date: "2026-02-01", cents: 50000 }, { date: "2026-02-02", cents: 50000 }, { date: "2025-01-01", cents: 900 }], mon], "silver"),
    ],
    solution(orders, today) {
      const o = orders.map((x) => ({ d: day(x.date), v: Math.max(0, x.cents - (x.refundedCents ?? 0)) })).filter((x) => x.v > 0 && x.d <= day(today) && x.d > day(today) - 365);
      const sum = o.reduce((a, x) => a + x.v, 0);
      return sum >= 100000 && new Set(o.map((x) => x.d)).size >= 3 ? "gold" : sum >= 30000 ? "silver" : "bronze";
    },
  },
];
