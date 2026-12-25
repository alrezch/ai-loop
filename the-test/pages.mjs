// Six small web pages for invented businesses. All text is given, so only the building is judged.
import { measure, shots } from "../browser.mjs";

const page = (id, d) => ({ id, ...d });
const data = [
  page("bread-class", { name: "Morrow Lane Bakehouse", headline: "Learn to bake sourdough in one slow Saturday morning", intro: "A small class for six people. You mix, fold, shape and bake your own loaf, and you take a living starter home.", button: "Book a Saturday", three: [["Six people", "Everyone gets their own bench and oven shelf."], ["Four hours", "From nine until one, with breakfast."], ["One starter", "Yours to keep, with a feeding card."]], sections: [["What you will do", "We start with flour and water and end with a warm loaf. In between you learn how dough should feel at each step, because time and touch matter more than a recipe."], ["Who teaches", "Classes are led by our two morning bakers. They have made the same mistakes you are about to make, and they will show you how to rescue almost all of them."]], table: [["Date", "Start", "Places", "Price"], ["Saturday 9 January", "09:00", "6 left", "$85.00"], ["Saturday 23 January", "09:00", "2 left", "$85.00"], ["Saturday 6 February", "09:00", "Waiting list", "$85.00"]], email: "saturday-classes@morrowlanebakehouse.example" }),
  page("night-train", { name: "Northline Sleeper", headline: "Fall asleep in the city and wake up beside the mountains", intro: "One train, every night of the week. Beds, breakfast and a window seat for the last two hours, when the view begins.", button: "Find a bed", three: [["Private cabins", "A door that locks and a bed that is made."], ["Breakfast included", "Served from six, before the first stop."], ["Bikes welcome", "Eight spaces on every train."]], sections: [["How the night works", "Board from nine in the evening. We leave at ten, the lights go down at eleven, and your steward knocks half an hour before your stop with coffee."], ["If something changes", "You can move your trip to another night for free until noon on the day you travel. After noon we keep the first night and refund the rest."]], table: [["Cabin", "Beds", "Shower", "From"], ["Shared couchette", "4", "No", "$49.00"], ["Classic private", "2", "Shared", "$129.00"], ["Panorama suite", "2", "Private", "$219.00"]], email: "reservations.and.changes@northlinesleeper.example" }),
  page("weather-kit", { name: "Fieldcast Instruments", headline: "A weather station that still reports when the internet does not", intro: "Fieldcast keeps thirty days of readings inside the mast. When the connection returns, nothing is missing.", button: "Order the kit", three: [["Thirty days inside", "Readings are stored in the mast first."], ["Seven sensors", "Wind, rain, light, heat and more."], ["One screwdriver", "Assembly takes about forty minutes."]], sections: [["Why it was built", "Most stations send a reading and forget it. If the line is down, that hour is gone. We store first and send second, so a bad connection only means a late report."], ["What is in the box", "The mast, seven sensors, a solar panel, a battery for nine dark days and a printed guide. You need a screwdriver, a ladder and a friend to hold it."]], table: [["Model", "Sensors", "Battery", "Price"], ["Fieldcast Garden", "5", "4 days", "$240.00"], ["Fieldcast Standard", "7", "9 days", "$390.00"], ["Fieldcast Professional", "11", "21 days", "$760.00"]], email: "customer-support@fieldcastinstruments.example" }),
  page("museum-night", { name: "Harbour Museum of Machines", headline: "The machines are switched on for one night only", intro: "On the last Friday of the month we open late, start the engines and let you stand closer than usual.", button: "Reserve a ticket", three: [["Real engines", "Eleven machines running on the hour."], ["Open workshop", "Ask the people who keep them alive."], ["Free for children", "Under twelve, with an adult."]], sections: [["What to expect", "It is loud, warm and smells of oil. Ear protection is at the door for everyone. The steam engine starts at eight and needs twenty minutes to find its rhythm."], ["Getting here", "The tram stops at the front gate until midnight. There is no parking on machine nights, because the yard is where the fire engine drives its circles."]], table: [["Ticket", "Entry", "Workshop", "Price"], ["Early evening", "18:00", "Included", "$18.00"], ["Steam engine hour", "20:00", "Included", "$24.00"], ["Late entry", "22:00", "Closed", "$12.00"]], email: "machine-nights@harbourmuseumofmachines.example" }),
  page("bike-repair", { name: "Second Gear Workshop", headline: "Your bicycle repaired by tomorrow evening or the work is free", intro: "Bring it before ten in the morning. We call you before we replace anything, and you see the old part when you collect it.", button: "Book a repair", three: [["Ready tomorrow", "Most repairs take less than a day."], ["No surprises", "We call before we spend your money."], ["Old parts shown", "See what was worn, and why."]], sections: [["How it works", "Drop the bicycle at the counter and tell us what you hear or feel. We check it the same morning, call you with a price, and only start when you say yes."], ["What we do not repair", "We leave carbon frames and electric motors to people with the right tools. We can tell you who they are, and we will not charge you for the advice."]], table: [["Service", "Time", "Parts", "Price"], ["Safety check", "1 hour", "Not needed", "$25.00"], ["Brakes and gears", "Same day", "Extra", "$60.00"], ["Complete overhaul", "Two days", "Included", "$180.00"]], email: "workshop-appointments@secondgearworkshop.example" }),
  page("language-table", { name: "The Long Table Language Club", headline: "Practise a new language over dinner with people who make mistakes too", intro: "Every Tuesday, eight people and one host share a meal and speak only the language they are learning.", button: "Join a table", three: [["Eight seats", "Small enough that everyone talks."], ["One host", "A native speaker who does not correct you."], ["Real dinner", "Three courses, included in the price."]], sections: [["Why dinner works", "Passing the bread gives you something to say. You repeat small sentences all evening, and by dessert you have stopped translating them in your head."], ["Which table to choose", "Pick the lowest level that makes you a little nervous. If the first evening is too easy or too hard, you can change tables and the next dinner is on us."]], table: [["Table", "Level", "Evening", "Price"], ["Spanish for beginners", "A1", "Tuesday", "$32.00"], ["French conversation", "B1", "Tuesday", "$32.00"], ["Japanese first steps", "A1", "Thursday", "$36.00"]], email: "find-your-table@longtablelanguageclub.example" }),
];

export const RULES = `Rules. Every one of them will be measured in a real browser:
1. Use all of the text above, word for word. Do not add other text.
2. The page never scrolls sideways, on any screen from 320 to 1440 pixels wide.
3. All text has enough contrast with what is behind it: at least 4.5 to 1, or 3 to 1 for large text (WCAG AA). Use plain background colours behind text.
4. No text is smaller than 14 pixels.
5. Every link and button is at least 44 pixels wide and 44 pixels tall. A link inside a sentence may be smaller.
6. The main button has id="main-button". On a phone of 375 by 667 pixels, all of it is visible without scrolling.
7. The three points are in an element with id="three". On a laptop of 1440 by 900 pixels, all of it is visible without scrolling.
8. The headline is the h1. It takes at most 4 lines on a screen 320 pixels wide.
9. No line of a paragraph has more than 75 characters, on any screen.
10. On a phone 375 pixels wide, the whole page is at most 2400 pixels tall.
11. Sections fade in as the visitor scrolls. With JavaScript switched off, every word is still visible.`;

const copy = (d) => [d.name, d.headline, d.intro, d.button, ...d.three.flat(), ...d.sections.flat(), ...d.table.flat(), d.email];
const spec = (d) => `Build a one-page website for ${d.name}. It should look like a designer made it: a clear idea, good type, its own colours.

Business name: ${d.name}
Headline: ${d.headline}
Intro: ${d.intro}
Main button: ${d.button}
Three points:
${d.three.map(([a, b]) => `- ${a}: ${b}`).join("\n")}
Sections:
${d.sections.map(([a, b]) => `- ${a}: ${b}`).join("\n")}
Table:
${d.table.map((r) => r.join(" | ")).join("\n")}
Email link: ${d.email}

One HTML file with its CSS and JavaScript inside. No outside files, fonts or images. In the three points and the sections, the part before the colon is the title.

${RULES}`;

/** The real check looks at the two screens most people test. The key looks at five, including the ones people forget. */
const CHECK = [375, 1440], KEY = [320, 375, 768, 1024, 1440];
export const pages = data.map((d) => ({
  id: d.id, kind: "page", spec: spec(d), data: d,
  check: async (html) => (await measure(html, copy(d), CHECK)).filter((r) => !r.ok).map((r) => `Rule ${r.rule}: ${r.got}`),
  score: async (html) => measure(html, copy(d), KEY),
  look: (html) => shots(html),
}));

/** My own plain page. It proves that all eleven rules can be met together. */
export const reference = ({ data: d }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d.name}</title><style>
*{box-sizing:border-box;margin:0}body{font:16px/1.45 system-ui,sans-serif;background:#fff;color:#181818}main{max-width:1000px;margin:auto;padding:16px}h1{font-size:clamp(26px,5vw,44px);line-height:1.1;margin:10px 0}h2{font-size:20px;margin-top:20px}p{max-width:52ch}
.b{display:inline-flex;align-items:center;min-height:44px;min-width:44px;padding:0 18px;background:#14315f;color:#fff;margin:12px 0}#three{display:grid;gap:8px;padding:0;list-style:none}@media(min-width:760px){#three{grid-template-columns:repeat(3,1fr)}}table{width:100%;border-collapse:collapse;font-size:14px;margin-top:16px}td,th{text-align:left;padding:6px 4px 6px 0;overflow-wrap:anywhere}
a.m{display:inline-flex;align-items:center;min-height:44px;color:#14315f;overflow-wrap:anywhere;max-width:100%}.js section{opacity:0;transition:opacity .3s}.js section.on{opacity:1}</style></head><body><main><strong>${d.name}</strong><h1>${d.headline}</h1><p>${d.intro}</p><a class="b" id="main-button" href="#t">${d.button}</a>
<ul id="three">${d.three.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ul>${d.sections.map(([a, b]) => `<section><h2>${a}</h2><p>${b}</p></section>`).join("")}
<table id="t">${d.table.map((r, i) => `<tr>${r.map((c) => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join("")}</tr>`).join("")}</table><a class="m" href="mailto:${d.email}">${d.email}</a></main>
<script>document.documentElement.classList.add("js");const o=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&x.target.classList.add("on")));document.querySelectorAll("section").forEach(s=>o.observe(s))</script></body></html>`;
