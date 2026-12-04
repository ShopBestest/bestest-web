// Public help page for the connector (directory listings link here) and the icon used by
// Claude's favicon lookup. Plain HTML, no scripts.
export const ICON_URL = 'https://cdn.jsdelivr.net/gh/ShopBestest/bestest-web@4b83ef6/img/brand/bestest-icon-512.png';

export function docsHtml(origin: string, siteUrl: string): string {
  const site = siteUrl.replace(/\/$/, '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bestest for AI assistants</title>
<meta name="description" content="Search Orange County used cars that passed Bestest's screen from Claude, ChatGPT and other AI assistants, and get Bestest's verdict on models it doesn't list.">
<link rel="icon" type="image/png" href="${ICON_URL}">
<link rel="apple-touch-icon" href="${ICON_URL}">
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0E1523; background: #fff; margin: 0; padding: 48px 20px 64px; line-height: 1.65; }
  main { max-width: 680px; margin: 0 auto; }
  h1 { font-size: 32px; line-height: 1.2; margin: 16px 0 12px; }
  h2 { font-size: 20px; margin: 36px 0 10px; }
  p, li { font-size: 17px; color: #2c3340; }
  a { color: #217b49; font-weight: 600; }
  code { background: #f2f4f3; padding: 2px 6px; border-radius: 4px; font-size: 15px; word-break: break-all; }
  .logo { width: 56px; height: 56px; border-radius: 12px; }
  .meta { font-size: 13px; color: #6b7280; margin-top: 40px; border-top: 1px solid #e8e9ec; padding-top: 20px; }
</style>
</head>
<body>
<main>
<img class="logo" src="${ICON_URL}" alt="Bestest">
<h1>Bestest for AI assistants</h1>
<p>Bestest is a curated used-car marketplace for Orange County, California. This connector lets Claude, ChatGPT and other AI assistants search the cars on Bestest, every one of which has already passed Bestest's screen, and get Bestest's verdict on models it doesn't list.</p>

<h2>Connect</h2>
<p>Add a custom connector in your assistant with this server URL. There's no account and no sign-in.</p>
<p><code>${origin}/mcp</code></p>

<h2>What it can do</h2>
<ul>
  <li><strong>search_cars</strong> finds screened cars by segment, make, model, trim, body style, powertrain, color, certified status, price, mileage, model year, EPA electric range and distance from an Orange County ZIP code. Each result has the price, miles, colors, dealer, distance and a link to the listing on shopbestest.com. When nothing matches, it lists the closest cars and what each misses by. When a make and model search finds no cars, it returns Bestest's verdict on that model: approved, not listed, or not recommended with Bestest's reason and a link to the full write-up.</li>
  <li><strong>get_car</strong> returns one listing in detail, from its id or a pasted shopbestest.com link.</li>
  <li><strong>compare_cars</strong> lines up two to four listings and works out the differences in price, miles, year, certified status and distance.</li>
  <li><strong>find_alternatives</strong> finds up to three screened cars that are alternatives to a listing, a model or a segment, using Bestest's published alternatives rule, and says why each one qualifies.</li>
  <li><strong>get_bestest_criteria</strong> states what Bestest checks on every car and what it does not check, such as accident history or the car's condition.</li>
  <li><strong>list_segments</strong> shows what's available right now in each segment, with counts and price ranges.</li>
</ul>

<h2>Try asking</h2>
<ul>
  <li>Find a hybrid compact SUV under $32K within 15 miles of 92660.</li>
  <li>I'm in Dana Point and want a used RAV4 Hybrid under $33K. What are my best options?</li>
  <li>Is a used Nissan Rogue a good buy?</li>
</ul>

<h2>What Bestest's screen means</h2>
<p>Every car the connector returns is an approved model, year and trim, has under 50,000 miles, and is sold by a franchised new-car dealership (which may be another brand's store). How models are chosen: <a href="${site}/methodology">Bestest methodology</a>.</p>

<h2>Good to know</h2>
<ul>
  <li>Listings cover Orange County, California, and change every day. Always confirm price and availability with the dealer.</li>
  <li>Your assistant writes the answer you read. Check the listing on shopbestest.com before you act on it.</li>
  <li>The connector can't contact a dealer for you. To check availability, use the listing's page on shopbestest.com.</li>
</ul>

<h2>Privacy, terms and support</h2>
<p>The connector asks for no personal details. What it receives and how long it's kept: <a href="${site}/privacy#ai-assistants">privacy policy</a>. Rules of use: <a href="${site}/terms#ai-assistants">terms of use</a>. Questions or problems: <a href="mailto:hello@shopbestest.com">hello@shopbestest.com</a>.</p>

<p class="meta">Bestest Automotive LLC · <a href="${site}">shopbestest.com</a></p>
</main>
</body>
</html>`;
}
