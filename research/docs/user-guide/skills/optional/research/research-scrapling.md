# ScraplingCopy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/skills/optional/research/research-scrapling

FeaturesSkillsOptionalresearch

Scrape sites with stealth browsing and Cloudflare bypass.

## [Skill metadata](#skill-metadata)Copy Anchor Link

Source

Optional — install with `hermes skills install official/research/scrapling`

Path

`optional-skills/research/scrapling`

Version

`1.0.0`

Author

FEUAZUR

License

MIT

Platforms

linux, macos, windows

Tags

`Web Scraping`, `Browser`, `Cloudflare`, `Stealth`, `Crawling`, `Spider`

Related skills

[`domain-intel`](/docs/user-guide/skills/optional/research/research-domain-intel)

## [Reference: full SKILL.md](#reference-full-skillmd)Copy Anchor Link

info

The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.

# [Scrapling](#scrapling-1)Copy Anchor Link

[Scrapling](https://github.com/D4Vinci/Scrapling) is a web scraping framework with anti-bot bypass, stealth browser automation, and a spider framework. It provides three fetching strategies (HTTP, dynamic JS, stealth/Cloudflare) and a full CLI.

**This skill is for educational and research purposes only.** Users must comply with local/international data scraping laws and respect website Terms of Service.

## [When to Use](#when-to-use)Copy Anchor Link

-   Scraping static HTML pages (faster than browser tools)
-   Scraping JS-rendered pages that need a real browser
-   Bypassing Cloudflare Turnstile or bot detection
-   Crawling multiple pages with a spider
-   When the built-in `web_extract` tool does not return the data you need

## [Installation](#installation)Copy Anchor Link

Copy Text

```
pip install "scrapling[all]"
scrapling install
```

Minimal install (HTTP only, no browser):

Copy Text

```
pip install scrapling
```

With browser automation only:

Copy Text

```
pip install "scrapling[fetchers]"
scrapling install
```

## [Quick Reference](#quick-reference)Copy Anchor Link

Approach

Class

Use When

HTTP

`Fetcher` / `FetcherSession`

Static pages, APIs, fast bulk requests

Dynamic

`DynamicFetcher` / `DynamicSession`

JS-rendered content, SPAs

Stealth

`StealthyFetcher` / `StealthySession`

Cloudflare, anti-bot protected sites

Spider

`Spider`

Multi-page crawling with link following

## [CLI Usage](#cli-usage)Copy Anchor Link

### [Extract Static Page](#extract-static-page)Copy Anchor Link

Copy Text

```
scrapling extract get 'https://example.com' output.md
```

With CSS selector and browser impersonation:

Copy Text

```
scrapling extract get 'https://example.com' output.md \
  --css-selector '.content' \
  --impersonate 'chrome'
```

### [Extract JS-Rendered Page](#extract-js-rendered-page)Copy Anchor Link

Copy Text

```
scrapling extract fetch 'https://example.com' output.md \
  --css-selector '.dynamic-content' \
  --disable-resources \
  --network-idle
```

### [Extract Cloudflare-Protected Page](#extract-cloudflare-protected-page)Copy Anchor Link

Copy Text

```
scrapling extract stealthy-fetch 'https://protected-site.com' output.html \
  --solve-cloudflare \
  --block-webrtc \
  --hide-canvas
```

### [POST Request](#post-request)Copy Anchor Link

Copy Text

```
scrapling extract post 'https://example.com/api' output.json \
  --json '{"query": "search term"}'
```

### [Output Formats](#output-formats)Copy Anchor Link

The output format is determined by the file extension:

-   `.html` -- raw HTML
-   `.md` -- converted to Markdown
-   `.txt` -- plain text
-   `.json` / `.jsonl` -- JSON

## [Python: HTTP Scraping](#python-http-scraping)Copy Anchor Link

### [Single Request](#single-request)Copy Anchor Link

Copy Text

```
from scrapling.fetchers import Fetcher

page = Fetcher.get('https://quotes.toscrape.com/')
quotes = page.css('.quote .text::text').getall()
for q in quotes:
    print(q)
```

### [Session (Persistent Cookies)](#session-persistent-cookies)Copy Anchor Link

Copy Text

```
from scrapling.fetchers import FetcherSession

with FetcherSession(impersonate='chrome') as session:
    page = session.get('https://example.com/', stealthy_headers=True)
    links = page.css('a::attr(href)').getall()
    for link in links[:5]:
        sub = session.get(link)
        print(sub.css('h1::text').get())
```

### [POST / PUT / DELETE](#post--put--delete)Copy Anchor Link

Copy Text

```
page = Fetcher.post('https://api.example.com/data', json={"key": "value"})
page = Fetcher.put('https://api.example.com/item/1', data={"name": "updated"})
page = Fetcher.delete('https://api.example.com/item/1')
```

### [With Proxy](#with-proxy)Copy Anchor Link

Copy Text

```
page = Fetcher.get('https://example.com', proxy='http://user:pass@proxy:8080')
```

## [Python: Dynamic Pages (JS-Rendered)](#python-dynamic-pages-js-rendered)Copy Anchor Link

For pages that require JavaScript execution (SPAs, lazy-loaded content):

Copy Text

```
from scrapling.fetchers import DynamicFetcher

page = DynamicFetcher.fetch('https://example.com', headless=True)
data = page.css('.js-loaded-content::text').getall()
```

### [Wait for Specific Element](#wait-for-specific-element)Copy Anchor Link

Copy Text

```
page = DynamicFetcher.fetch(
    'https://example.com',
    wait_selector=('.results', 'visible'),
    network_idle=True,
)
```

### [Disable Resources for Speed](#disable-resources-for-speed)Copy Anchor Link

Blocks fonts, images, media, stylesheets (~25% faster):

Copy Text

```
from scrapling.fetchers import DynamicSession

with DynamicSession(headless=True, disable_resources=True, network_idle=True) as session:
    page = session.fetch('https://example.com')
    items = page.css('.item::text').getall()
```

### [Custom Page Automation](#custom-page-automation)Copy Anchor Link

Copy Text

```
from playwright.sync_api import Page
from scrapling.fetchers import DynamicFetcher

def scroll_and_click(page: Page):
    page.mouse.wheel(0, 3000)
    page.wait_for_timeout(1000)
    page.click('button.load-more')
    page.wait_for_selector('.extra-results')

page = DynamicFetcher.fetch('https://example.com', page_action=scroll_and_click)
results = page.css('.extra-results .item::text').getall()
```

## [Python: Stealth Mode (Anti-Bot Bypass)](#python-stealth-mode-anti-bot-bypass)Copy Anchor Link

For Cloudflare-protected or heavily fingerprinted sites:

Copy Text

```
from scrapling.fetchers import StealthyFetcher

page = StealthyFetcher.fetch(
    'https://protected-site.com',
    headless=True,
    solve_cloudflare=True,
    block_webrtc=True,
    hide_canvas=True,
)
content = page.css('.protected-content::text').getall()
```

### [Stealth Session](#stealth-session)Copy Anchor Link

Copy Text

```
from scrapling.fetchers import StealthySession

with StealthySession(headless=True, solve_cloudflare=True) as session:
    page1 = session.fetch('https://protected-site.com/page1')
    page2 = session.fetch('https://protected-site.com/page2')
```

## [Element Selection](#element-selection)Copy Anchor Link

All fetchers return a `Selector` object with these methods:

### [CSS Selectors](#css-selectors)Copy Anchor Link

Copy Text

```
page.css('h1::text').get()              # First h1 text
page.css('a::attr(href)').getall()      # All link hrefs
page.css('.quote .text::text').getall() # Nested selection
```

### [XPath](#xpath)Copy Anchor Link

Copy Text

```
page.xpath('//div[@class="content"]/text()').getall()
page.xpath('//a/@href').getall()
```

### [Find Methods](#find-methods)Copy Anchor Link

Copy Text

```
page.find_all('div', class_='quote')       # By tag + attribute
page.find_by_text('Read more', tag='a')    # By text content
page.find_by_regex(r'\$\d+\.\d{2}')       # By regex pattern
```

### [Similar Elements](#similar-elements)Copy Anchor Link

Find elements with similar structure (useful for product listings, etc.):

Copy Text

```
first_product = page.css('.product')[0]
all_similar = first_product.find_similar()
```

### [Navigation](#navigation)Copy Anchor Link

Copy Text

```
el = page.css('.target')[0]
el.parent                # Parent element
el.children              # Child elements
el.next_sibling          # Next sibling
el.prev_sibling          # Previous sibling
```

## [Python: Spider Framework](#python-spider-framework)Copy Anchor Link

For multi-page crawling with link following:

Copy Text

```
from scrapling.spiders import Spider, Request, Response

class QuotesSpider(Spider):
    name = "quotes"
    start_urls = ["https://quotes.toscrape.com/"]
    concurrent_requests = 10
    download_delay = 1

    async def parse(self, response: Response):
        for quote in response.css('.quote'):
            yield {
                "text": quote.css('.text::text').get(),
                "author": quote.css('.author::text').get(),
                "tags": quote.css('.tag::text').getall(),
            }

        next_page = response.css('.next a::attr(href)').get()
        if next_page:
            yield response.follow(next_page)

result = QuotesSpider().start()
print(f"Scraped {len(result.items)} quotes")
result.items.to_json("quotes.json")
```

### [Multi-Session Spider](#multi-session-spider)Copy Anchor Link

Route requests to different fetcher types:

Copy Text

```
from scrapling.fetchers import FetcherSession, AsyncStealthySession

class SmartSpider(Spider):
    name = "smart"
    start_urls = ["https://example.com/"]

    def configure_sessions(self, manager):
        manager.add("fast", FetcherSession(impersonate="chrome"))
        manager.add("stealth", AsyncStealthySession(headless=True), lazy=True)

    async def parse(self, response: Response):
        for link in response.css('a::attr(href)').getall():
            if "protected" in link:
                yield Request(link, sid="stealth")
            else:
                yield Request(link, sid="fast", callback=self.parse)
```

### [Pause/Resume Crawling](#pauseresume-crawling)Copy Anchor Link

Copy Text

```
spider = QuotesSpider(crawldir="./crawl_checkpoint")
spider.start()  # Ctrl+C to pause, re-run to resume from checkpoint
```

## [Pitfalls](#pitfalls)Copy Anchor Link

-   **Browser install required**: run `scrapling install` after pip install -- without it, `DynamicFetcher` and `StealthyFetcher` will fail
-   **Timeouts**: DynamicFetcher/StealthyFetcher timeout is in **milliseconds** (default 30000), Fetcher timeout is in **seconds**
-   **Cloudflare bypass**: `solve_cloudflare=True` adds 5-15 seconds to fetch time -- only enable when needed
-   **Resource usage**: StealthyFetcher runs a real browser -- limit concurrent usage
-   **Legal**: always check robots.txt and website ToS before scraping. This library is for educational and research purposes
-   **Python version**: requires Python 3.10+

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/skills/optional/research/research-scrapling.md)

[

Rss Feeds

Previous Page

](/docs/user-guide/skills/optional/research/research-rss-feeds)[

1Password

Next Page

](/docs/user-guide/skills/optional/security/security-1password)
