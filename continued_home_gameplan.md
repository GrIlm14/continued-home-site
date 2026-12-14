# Continued Home --- Website Game Plan

**Project:** Continued Home\
**Domain:** https://www.continuedhome.com\
**Document purpose:** Product, design, content, and implementation brief
for the coding agent\
**Status:** Requirements gathered; ready for technical planning and
implementation

------------------------------------------------------------------------

## 1. Project vision

Continued Home is an editorial lifestyle and shopping publication
focused on home, decor, gift guides, entertaining, everyday living, and
selected lifestyle topics.

The website should feel like a polished digital magazine: timeless,
warm, thoughtfully curated, visually rich, and easy to shop. It should
not feel like a generic blog, a personal influencer website, or an
affiliate storefront.

The business will begin as a content-led publication, using Pinterest
and search discovery to attract visitors and affiliate links to monetize
relevant recommendations. Over time, it may expand into its own
products, services, or other revenue streams. The architecture should
leave room for growth without building unnecessary complexity at launch.

### Business priorities

1.  Create a beautiful, credible editorial destination.
2.  Make relevant product recommendations easy and appealing to shop.
3.  Build organic traffic, especially through Pinterest and search.
4.  Encourage visitors to discover more articles and collections after
    arriving.
5.  Let the owner manage the website independently through a
    straightforward admin dashboard.
6.  Keep launch costs, subscriptions, external services, and operational
    complexity low.

### Primary visitor journey

Many visitors will arrive directly on an article from Pinterest. The
article should quickly deliver the inspiration or information promised
by the pin, present relevant products naturally, make shopping easy, and
then encourage further exploration.

The priority for article pages is:

1.  **Shop relevant recommendations.**
2.  Explore related collections.
3.  Discover more Continued Home articles.

Shopping should feel like a natural extension of useful editorial
content---not like an aggressive advertisement.

------------------------------------------------------------------------

## 2. Brand identity

### Brand name and tagline

**Continued Home**

**Tagline:** "Continually inspiring home, lifestyle & everyday living."

The public-facing publication should be presented under the Continued
Home brand. Do not display the owner's personal name, author biography,
or personal byline at launch. The owner prefers to remain behind the
scenes.

### Brand personality and editorial voice

The brand should feel:

-   Warm and inviting.
-   Polished and thoughtfully written.
-   Approachable rather than intimidating or pretentious.
-   Knowledgeable and useful.
-   Timeless, not overly trend-driven.
-   Refined without feeling formal or exclusive.

Writing should sound like a trusted source with excellent taste:
helpful, considered, and practical. Avoid excessive sales language,
exaggerated claims, influencer-style personal branding, and overly
casual internet slang.

### Visual direction

The visual identity should evoke traditional East Coast interiors,
classic coastal influence, understated luxury, and timeless everyday
living.

It should be: - Classic, warm, and editorial. - Traditional/transitional
rather than starkly modern. - Approachable and lived-in, not overly
formal. - Restrained in its use of color and decoration.

Avoid making the site overly beachy, farmhouse, rustic, trendy, or
modern-minimalist.

### Color palette

Use the following digital palette as the initial design reference. These
are digital approximations, not official color specifications for paint
products.

  Color        HEX         Intended use
  ------------ ----------- --------------------------------------
  Retreat      `#7A8277`   Signature accent and anchor color
  Warm Ivory   `#F3F0E8`   Primary site background
  Taupe        `#D8D0C1`   Secondary neutral and subtle accents
  Blue Gray    `#A9B5B8`   Occasional supporting accent
  Charcoal     `#343A36`   Primary text and strong contrast

Warm Ivory should be the primary background. Retreat should be
recognizable but not overwhelming. Use Taupe and Blue Gray selectively.
Use Charcoal for readable text.

### Typography

The preferred typeface is **Times New Roman throughout the public-facing
website**, including: - Wordmark. - Navigation. - Headings and article
titles. - Article body text. - Descriptions. - Product cards and labels.

Use ALL CAPS for headings, navigation, category titles, section titles,
and prominent editorial titles. Article body text should remain
comfortably readable, with a slightly generous font size, line height,
paragraph spacing, and a narrow reading column.

**ITC Edwardian Script** may be used very sparingly as a decorative
accent only. It must never be used for navigation, body copy, or
essential information. The coding agent must verify licensing and
practical webfont availability before embedding it. If embedding is not
appropriate, omit it or use a suitable graceful fallback.

Use system font availability and licensing-conscious fallbacks for Times
New Roman. Do not assume that a font can legally be self-hosted simply
because it is installed on a development computer.

### Wordmark

Use a typographic wordmark: **CONTINUED HOME**. Do not add an icon or
illustration to the logo.

A subtle three-dot ellipsis should be a separate decorative element,
preferably positioned beneath the wordmark rather than appended to the
words. Keep it understated.

------------------------------------------------------------------------

## 3. Site-wide experience and navigation

### Main navigation

Use these six primary navigation items, in this exact order and with
these exact labels:

1.  Home & Decor
2.  Gift Guides
3.  Entertaining
4.  Everyday Living
5.  Lifestyle
6.  Shop

Each item links directly to its category landing page. Do not create
dropdown menus at launch.

Categories and tags may exist internally for content organization and
filtering without requiring a separate public page for every tag or
subcategory.

### Header

-   Center the wordmark.
-   Center the primary navigation beneath it on desktop.
-   Include search in the header.
-   Keep the header consistent across the public site.
-   Use a sticky desktop header.
-   On scroll, compact the header: smaller centered wordmark, navigation
    remains available, search stays accessible, and the tagline
    disappears.
-   The tagline may appear in the initial header/hero presentation.

### Mobile navigation

Build responsively from the beginning, with particular care for visitors
arriving from Pinterest on mobile.

The mobile menu should open as a full-screen overlay with: - The six
primary categories in a vertical list. - Search access. - A homepage
link. - Warm Ivory background and restrained Retreat accents. - Clear,
touch-friendly navigation.

### Search

Search should be available site-wide. Selecting the search icon opens a
full-screen search overlay with a prominent search field, suggested
content, and a clear close control.

Search one combined index of: - Articles and guides. - Gift guides. -
Products and brands. - Shopping collections. - Categories and relevant
tags.

Provide optional filters for content type and category. Results should
be ordered by relevance by default and display an image, title, and
short description where appropriate. Product search should also work on
the Shop page and combine with category/collection filters.

### Footer

Use a Warm Ivory background, Charcoal text, and subtle Retreat accents.
Include: - Wordmark and tagline. - Links to the six primary navigation
destinations. - Contact. - Privacy Policy. - Affiliate Disclosure. -
Terms & Conditions.

Do not repeat the newsletter signup in the footer as a separate
duplicate section if the site-wide newsletter placement is already
present; the agreed newsletter placement includes the footer/site-wide
experience.

------------------------------------------------------------------------

## 4. Photography and image direction

Photography is central to the brand.

### Image style

Use: - Natural light. - Soft shadows. - Warm, neutral color grading. -
Traditional and transitional interiors. - Classic East Coast
influence. - Muted greens, blues, creams, and natural wood. - Minimal
filters and no oversaturation.

Maintain a consistent visual treatment across the site. Support
owner-uploaded images and properly licensed stock imagery. The owner
also creates Pinterest collages in Canva and must be able to upload and
use those images.

### Image management

The admin should support: - Image upload and organization in a Media
Library. - Featured images for articles and collections. - Captions and
alt text. - Image focal-point controls so the owner can select the
important area of an image for different crops. - Responsive image
presentation for desktop, tablet, and mobile. - Automatic image
optimization where practical. - Lazy loading for off-screen images. -
Preservation of the original uploaded asset.

Do not require a separate image-hosting account or external image
platform at launch. Prefer suitable persistent storage available within
the chosen Railway setup. The coding agent must verify current Railway
storage capabilities and recommend a practical approach that does not
rely on ephemeral application filesystems. If a separate provider
becomes necessary, explain why and request approval before adding it.

The site should automatically create or serve appropriate responsive
image sizes and modern formats where supported. Image quality must
remain suitable for an editorial publication.

------------------------------------------------------------------------

## 5. Homepage

The homepage should feel like the front page of a digital magazine:
editorial inspiration first, with shopping naturally integrated.

### Homepage section order

Use this exact order:

1.  Hero
2.  The Latest
3.  Continue Exploring
4.  Continued Favorites
5.  A Note from Continued Home
6.  Footer

### 5.1 Hero

-   One full-width, full-bleed photograph.
-   No slideshow.
-   Text centered directly over the image; no opaque text panel.
-   Use a subtle image overlay only when needed for contrast.
-   Center the brand/tagline and a subtle "Explore" CTA.
-   Target approximately 65--75% of desktop viewport height and
    approximately 60% on mobile, adjusting responsively for usability.
-   Allow a separate mobile crop/focal point.
-   The owner can edit the hero image, headline, description, CTA text,
    and destination through the admin dashboard.

The hero should support both timeless brand photography and seasonal
campaigns. Default to timeless imagery, with seasonal imagery used when
the owner chooses.

### 5.2 The Latest

Section title: **THE LATEST**

Display: - One large, manually selected featured article. - Two smaller
article cards showing the newest published articles, excluding the
manually featured article.

Each card includes an image, category label, title, and short excerpt.
Do not display author names or publication dates.

### 5.3 Continue Exploring

Section title: **CONTINUE EXPLORING**

Show six category image cards, one for each primary category. Use a
uniform grid with: - Large editorial photography. - Category name in
Times New Roman. - Direct link to the category landing page. -
Consistent image proportions. - Subtle hover behavior.

### 5.4 Continued Favorites

Show the same featured collections, in the same order, as the Shop page.
Manage featured collections once in the admin dashboard so the homepage
and Shop remain synchronized.

### 5.5 A Note from Continued Home

Section title: **A NOTE FROM CONTINUED HOME**

Place immediately above the footer. Use a Retreat background with Warm
Ivory text.

Suggested editable description: "Inspiration for home, lifestyle, and
everyday living, delivered to your inbox."

Include an email signup field and subscribe action. Display a clear
success/error state. Store subscribers in the site's database. Do not
send automatic emails or newsletters at launch.

------------------------------------------------------------------------

## 6. Category landing pages

All six category pages should feel like consistent sections of the same
digital magazine---not basic chronological blog archives.

Use one shared layout and design system across all categories. Each
category may have its own: - Title. - Introductory copy. - Featured
article or collection. - Photography. - Article selection. - Relevant
Continued Favorites collections.

### Standard category layout

1.  Category title and introduction.
2.  Independently selected featured article or collection.
3.  Editorial article grid.
4.  Relevant Continued Favorites collections.
5.  Load More control.

Use three article columns on desktop and two on mobile, with responsive
tablet behavior. Cards should use consistent image proportions and show
titles and short excerpts.

Category labels may appear on article cards and individual article
pages. Do not show category labels on collection cards or general search
results.

The owner must be able to edit each category's intro and featured
content through the admin dashboard.

------------------------------------------------------------------------

## 7. Article experience

Article pages should feel like polished magazine features, not rigid
blog templates.

### Article page structure

-   Featured image at the beginning.
-   Category label above the centered article title.
-   Introductory copy and article body.
-   Flexible editorial content blocks.
-   Product recommendations integrated naturally throughout the article.
-   Optional dedicated shopping section near the end.
-   Affiliate disclosure near the beginning when affiliate links are
    present.
-   More to Shop section.
-   You May Also Like section.
-   Optional newsletter signup placement.

Do not display an author byline or publication date.

### Article content and layout

The main reading column should be narrow and comfortable, with generous
line height and paragraph spacing. Images, galleries, tables, and
product grids may use a wider editorial content width where appropriate.

Support: - Short inspiration posts. - Product roundups. - Gift guides. -
Step-by-step cleaning and organization guides. - How-to and educational
articles. - Detailed home design and renovation guides. - Longer
lifestyle features.

Do not impose a minimum word count or fixed article structure.

### Visual editor

Provide a block-based visual editor. The owner should not need to write
Markdown or HTML.

Support content blocks for: - Headings. - Paragraphs. - Bulleted and
numbered lists. - Images and captions. - Image galleries. - Side-by-side
image layouts. - Product cards and product grids. - Affiliate links and
buttons. - Quote/tip callouts. - Tables and checklists. - Related
articles and collections. - Newsletter signup. - Other flexible
editorial content blocks as appropriate.

Allow drag-and-drop block ordering and desktop/mobile preview. Store
content as structured blocks rather than one giant HTML string.

### Product presentation in articles

Support both layouts, selectable for each product section:

**Editorial layout** - Larger product images. - Fewer items. - Suitable
for curated recommendations and room inspiration.

**Shopping grid** - Multiple products displayed side by side. - Suitable
for gift guides, essentials, and product roundups.

Products should be selected from the central Product Library only. Do
not create disconnected one-off product records.

Use both: - Natural product integrations throughout an article. - An
optional dedicated shopping section near the end, with flexible headings
such as "Shop the Look," "Our Favorites," or "Shop the Essentials."

### Related content

At the bottom of each article, show these sections in this order:

1.  **More to Shop** --- relevant curated collections, linking to the
    Shop page and selecting the relevant collection/filter.
2.  **You May Also Like** --- three automatically selected related
    articles based on shared categories and tags, excluding the current
    article.

### Pinterest sharing and pin information

Include a subtle "Save to Pinterest" action on article pages. Use
Pinterest-friendly image dimensions and social metadata.

In the admin article editor, provide a dedicated Pinterest content
section with: - Pin title. - Pin description. - Dedicated Pinterest
image. - Destination URL automatically linked to the article. -
Suggested keywords.

Allow multiple pins per article so different creative treatments can
point to the same article. Do not require a Pinterest account
integration, Pinterest API, or external social platform integration.

------------------------------------------------------------------------

## 8. Gift guides

Gift guides should have a specialized, flexible presentation rather than
being forced into a standard article layout.

Support: - Editorial introduction and descriptions. - Custom sections
and section headings (for example, "Gifts for Her," "Gifts for Him," or
"Gifts for the Home"). - Product grids sourced from the central Product
Library. - Optional price-based groupings when relevant, but **do not
display product prices**. - Pinterest-specific titles, descriptions, and
images. - Flexible content blocks and optional shopping sections.

The owner should be able to start from a reusable gift-guide template
and customize it.

------------------------------------------------------------------------

## 9. Shop and affiliate experience

The Shop is a curated shopping destination, not an ecommerce store.

There must be: - No cart. - No checkout. - No payment processing. - No
inventory management. - No individual product detail pages. - No
displayed product prices, sale prices, discounts, ratings, or review
counts.

Products appear in curated collections, articles, gift guides, and the
Shop page. Clicking a product takes the visitor directly to the retailer
through its affiliate URL.

### Shop page order

1.  Shop heading and short editable introduction.
2.  **Continued Favorites** --- featured curated collections.
3.  Product search bar.
4.  Product category sidebar.
5.  Product grid.

Suggested editable intro: "A thoughtfully curated collection of home
favorites, everyday essentials, and pieces worth sharing."

### Continued Favorites

-   Show up to three featured collections.
-   The owner can choose the number (one to three) and their order in
    the admin dashboard.
-   Use editorial image cards with a large image, title, and short
    description.
-   Static cards side by side on desktop; responsive on mobile.
-   Do not use a carousel.
-   Use the same featured collections and order on the homepage and Shop
    page.

When a visitor selects a collection card: - Stay on the Shop page. -
Filter the product grid to that collection. - Automatically scroll to
the product grid. - Show a contextual heading, such as "Shopping:
Kitchen Favorites." - Provide a clear filter action. - Do not create
dedicated collection URLs/pages at launch.

Keep the underlying collection data structured so dedicated collection
pages could be added later without rebuilding the data model.

### Product categories and filters

Use a small set of broad, visitor-friendly product categories. Initial
examples: - Home Decor - Kitchen - Furniture - Lighting - Bath -
Entertaining - Bedding & Textiles - Organization - Lifestyle - Seasonal

These are starting examples, not an immutable list. The owner can
create, rename, reorder, deactivate, and manage categories in the admin
dashboard.

A product may belong to multiple categories. Use tags for more specific
internal organization (for example, neutral decor, coastal style,
kitchen essentials, entertaining, or seasonal favorites). Tags should
primarily support internal organization, search, filtering, and
related-content logic. Do not expose a cluttered collection of tags on
public pages.

The Shop sidebar should contain product categories, not collections.
Collections are featured separately in Continued Favorites.

Category selection should filter instantly without a page reload or URL
navigation. Include an All Products reset state and a clear active
state. Hide empty categories and collections from public Shop displays
while retaining them in admin.

### Product search and grid

-   Search product name and brand.
-   Combine search with category and collection filters.
-   Provide a clear-filters action and helpful no-results state.
-   Three products per row on desktop and two on mobile, with responsive
    tablet behavior.
-   Initially show 12 products; Load More adds 12 at a time.
-   Preserve active filters when loading more.
-   Use manually controlled featured order; no sort dropdown.

### Product cards

Each product card includes: - Product image. - Product name. - Optional
short description.

Do not show prices, ratings, review counts, badges, or a separate Shop
Now button.

The entire card is clickable and opens the affiliate destination in a
new browser tab. Use a subtle lift and soft shadow on hover, pointer
cursor, and no distracting color change or animation.

Product images should use uniform image boxes, contain sizing (no
cropping), and Warm Ivory `#F3F0E8` backgrounds.

### Central Product Library

Create a reusable Product Library with these fields: - Product name. -
Brand. - Description. - Category/categories. - Tags. - Image (one
primary image at launch). - Destination URL. - Affiliate URL. -
Merchant. - Active status.

Do not store or display prices.

The owner must be able to reuse a product across multiple articles, gift
guides, and collections. Updating product details or affiliate links
centrally should update all public placements.

### Product status rules

Use these statuses: - **Active** - **Needs Review** - **Inactive**

Needs Review products automatically disappear from all public-facing
displays until reviewed/reactivated. Inactive products are removed from
public displays, but their records and affiliate click history remain.
Products can be reactivated.

Do not implement automatic retailer link checking at launch.

### Affiliate click tracking

Track outbound affiliate clicks with: - Product. - Referring article or
collection. - Placement/context. - Timestamp.

Tracking should happen before immediate redirection to the affiliate
URL. Avoid an unnecessary confirmation page.

Provide admin reports for: - Most-clicked products. - Merchants. -
Articles. - Collections. - Date-range filtering. - Exporting click data.

Click tracking measures outbound clicks only; do not represent it as
purchase or commission tracking.

Use appropriate link attributes such as `rel="sponsored"` and/or
`nofollow` where appropriate. Validate redirect destinations and prevent
open-redirect vulnerabilities.

### Affiliate disclosures

Include: 1. A dedicated Affiliate Disclosure page linked in the footer.
2. A short, clear disclosure near the beginning of articles and gift
guides containing affiliate links. 3. A discreet disclosure on the Shop
page near shopping content.

------------------------------------------------------------------------

## 10. Admin dashboard

Provide a private `/admin` area with secure login. The owner should be
able to manage the site without editing code.

### Dashboard sections

1.  **Overview** --- publishing activity, recent content, and affiliate
    click metrics.
2.  **Articles** --- create, edit, schedule, publish, and archive
    articles.
3.  **Collections** --- manage shoppable collections.
4.  **Product Library** --- products, categories, tags, and affiliate
    links.
5.  **Media Library** --- upload and organize images.
6.  **Subscribers** --- view and export newsletter signups.
7.  **Messages** --- review contact form submissions.
8.  **Affiliate Reports** --- outbound click reporting and performance.
9.  **Website Settings** --- homepage features, SEO defaults, and
    site-wide settings.

Use a consistent left sidebar, clean tables, search/filter controls, and
straightforward create/edit screens. Admin is desktop-first but must
remain usable on mobile.

### Dashboard visual design

Use shadcn/ui components with a restrained Continued Home-inspired
palette: - Warm Ivory and white surfaces. - Retreat accents. - Charcoal
text. - Simple navigation and functional tables/forms. - Minimal
decoration.

The public website and admin dashboard should have distinct design
priorities: the public site is editorial; the admin is practical and
efficient.

### Publishing workflow

Support these statuses: - Draft. - Scheduled. - Published. - Archived.

The owner can save drafts, publish immediately, schedule a future
date/time, edit or reschedule before publication, and archive content.

Automatic scheduled publication should apply to both articles and
shoppable collections.

### Homepage and category management

The admin must allow the owner to: - Change homepage hero image and
copy. - Select the large featured article in The Latest. - Manage the
two automatically newest article cards. - Manage featured Continued
Favorites collections and their order. - Edit category landing page
introductions and featured content. - Schedule seasonal features. -
Manage article and collection placement without editing code.

### Product and collection management

-   Manage the central Product Library.
-   Create and edit shoppable collections.
-   Set collection title, description, image, and manual product order.
-   Feature up to three collections on homepage and Shop.
-   Keep the homepage and Shop featured collection selection
    synchronized.
-   Reorder products manually within each article or collection.
-   Manage product categories and tags.

### Admin accounts and authentication

Use Google SSO for admin login: - Google verifies identity. - Continued
Home separately checks whether the Google account is authorized. - One
specific authorized Google account at launch. - No public
registration. - Allow additional administrators later. - Secure
server-side session handling and authorization checks for all admin
pages and operations. - Logout and session expiration.

Auth.js with its Google provider is a proposed implementation, subject
to checking current official documentation and compatibility at build
time. Do not add a separate paid authentication platform unless
explicitly approved.

### AI writing assistant

Include an optional AI writing assistant in the admin dashboard to help
draft or polish: - Article titles and headlines. - Article outlines and
introductions. - SEO titles and meta descriptions. - Pinterest titles
and descriptions. - Product descriptions. - Gift guide copy. - Existing
content edits.

AI output must remain a draft until reviewed and approved by the owner.
Do not automatically publish AI-generated content.

Any external AI service, API, paid account, or additional integration
requires explanation and owner approval before implementation. Do not
silently introduce a paid service.

### Reusable templates

Provide editable, reusable starting templates for: - Gift guides. -
Product roundups. - Home inspiration/design guides. - Cleaning and
organization guides. - How-to and educational articles.

Templates are optional starting points, not fixed layouts. The owner can
edit, duplicate, and customize them or create a fully custom article.

### Product status and reporting

Preserve the product status rules and affiliate reporting described in
the Shop section. Needs Review and Inactive products must not appear
publicly. Preserve product records and click history.

------------------------------------------------------------------------

## 11. Contact page, newsletter, and subscriber management

### Contact page

Create a Contact page with: - Name. - Email. - Subject. - Message. -
Submit action.

Submissions should be stored in the database and reviewed through the
admin dashboard. Do not send automatic email notifications.

The Messages dashboard section should allow the owner to: - View message
details. - Mark messages read or unread. - Archive messages. - Search
and filter submissions.

Use built-in spam protection without a visible CAPTCHA or external
verification service: - Honeypot field. - Server-side validation. - Rate
limiting. - Safe input handling and storage.

### Newsletter signup

Newsletter signup should be available: - On the homepage in A Note from
Continued Home. - In the site-wide footer experience. - At optional
placements within individual articles.

Store subscriber email and signup date/time in the database. Capture
clear consent for future email updates. Include a clear statement that
the visitor is signing up for future inspiration and updates.

The owner can view, search, and export subscribers from the admin
dashboard.

**No automatic emails at launch:** no confirmation emails, welcome
emails, notifications, or newsletters. No email marketing platform, SMTP
service, or transactional email integration is required initially.

Keep the data model ready for future unsubscribe and campaign
functionality, but do not build or activate email sending at launch.

------------------------------------------------------------------------

## 12. Public pages and site map

Initial public pages:

-   Home.
-   Home & Decor.
-   Gift Guides.
-   Entertaining.
-   Everyday Living.
-   Lifestyle.
-   Shop.
-   Contact.
-   Privacy Policy.
-   Affiliate Disclosure.
-   Terms & Conditions.

Do not build an About page at launch. Keep the architecture easy to
extend with one later.

### No public comments or accounts

-   No article comments.
-   No comment moderation.
-   No visitor accounts or public registration.
-   No ecommerce accounts.

------------------------------------------------------------------------

## 13. SEO, Pinterest, and discovery

Organic discovery is important to the business. Build strong technical
and editorial SEO foundations without requiring external marketing
integrations.

### SEO controls

For every article and collection, provide: - Editable SEO title. -
Editable meta description. - Custom URL slug. - Social sharing image and
metadata. - Indexing toggle. - Automatic canonical URL.

Automatically include published, indexable content in the sitemap.
Exclude drafts, archived content, and content explicitly marked noindex.

Use clean, date-free URLs. Examples: -
`/easy-kitchen-organization-ideas` - `/christmas-gifts-for-him` -
`/coffee-table-styling-essentials` - `/bathroom-design-inspiration`

Allow slug editing in admin, suggest slugs automatically, validate
duplicates, and create redirects when a published URL changes. Maintain
canonical URLs.

Do not force category names or publication dates into article URLs.

Implement appropriate structured data where relevant, descriptive image
alt text, responsive layouts, and useful internal links. Do not display
publication dates or author bylines publicly at launch, though internal
dates should be stored.

### Pinterest

Pinterest is a major expected traffic source. The website should: -
Display Pinterest-friendly images and responsive crops. - Support a
dedicated pin image and pin metadata for each article. - Support
multiple pin variations per article. - Provide a subtle Save to
Pinterest action. - Use social sharing metadata and Open Graph images. -
Make article titles, URLs, and images suitable for pin destinations.

Do not connect to Pinterest's API or require Pinterest account
authorization at launch.

### Analytics

Do not add Google Analytics 4 or third-party analytics at launch. Use
first-party information already collected by the application, especially
affiliate clicks and content activity, for basic admin reporting. Keep
the architecture open to future analytics integration.

------------------------------------------------------------------------

## 14. Technical preferences and implementation boundaries

The coding agent should make detailed technical decisions based on the
full project requirements. Avoid asking the owner to choose between
low-level libraries or implementation details unless a decision
materially affects cost, privacy, functionality, or the owner's
workflow.

### Preferred stack and hosting

The following preferences have been established:

-   **Application framework:** Next.js App Router.
-   **Language:** TypeScript.
-   **Styling:** Tailwind CSS.
-   **UI components:** shadcn/ui.
-   **Hosting/deployment:** Railway.
-   **Database:** PostgreSQL on Railway.
-   **Database toolkit/ORM:** Coding agent to evaluate and select the
    best-supported option for this complete architecture.

The coding agent should compare suitable database toolkits (for example,
Drizzle and Prisma) against: - PostgreSQL compatibility. - Next.js and
TypeScript integration. - Relational data modeling. - Migration
workflow. - Query/reporting needs. - Maintainability and developer
experience. - Railway deployment compatibility.

Document the selection and rationale before implementation. Do not
choose a toolkit solely because it is trendy.

### External services and subscriptions

Keep the launch architecture self-contained and avoid unnecessary
external services, paid platforms, and integrations.

Do not add the following at launch without explicit owner approval: -
Separate image-hosting/optimization platform. - Email marketing or
transactional email provider. - SMTP integration or automatic email
sending. - Pinterest API or Pinterest account integration. - Google
Analytics or third-party analytics. - External CAPTCHA service. - Paid
authentication service. - Other marketing integrations.

Google OAuth configuration is required for the agreed Google SSO admin
login. The owner has approved the concept of Google SSO with one
authorized account at launch.

If a feature cannot be implemented responsibly without an additional
external service, explain the limitation, cost, data implications, and
alternatives before adding it.

### Railway image storage

Do not rely on ephemeral local application storage for permanent
uploads. Investigate current Railway storage options and choose a
persistent approach that supports public image delivery and responsive
optimization without introducing an unapproved external account. Explain
any unavoidable trade-offs.

### GitHub and deployment

-   Use GitHub as the source of truth for the codebase.
-   Connect the repository to Railway for deployment.
-   Keep credentials and environment variables out of source control.
-   Use local development and testing before production deployment.
-   One production website at launch; no separate staging website or
    staging database.
-   Review and approve changes before they are deployed to production.
-   Include appropriate automated checks before deployment.

### Domain

Use **www.continuedhome.com** as the primary canonical domain.

Configure: - Railway custom domain. - HTTPS/SSL. - Redirect from
`continuedhome.com` to `www.continuedhome.com`. - Consistent canonical
URLs, sitemap URLs, and social-sharing URLs.

### Backups and data safety

The owner does not want automated database backups or a dedicated
recovery system included as a launch requirement.

Do include basic data-safety practices: - Use documented database
migrations. - Avoid undocumented or destructive schema changes. -
Preserve records when content is archived or products are deactivated. -
Do not delete historical affiliate click records when a product is
deactivated. - Document how to manually export and restore PostgreSQL
data. - Take care before running destructive operations.

Automated backups and a dedicated recovery system may be considered
later, but are not launch requirements.

### Technical discretion

The coding agent should select and document implementation details for
security, accessibility, performance, validation, error handling, and
maintainability. Do not turn these into repeated owner decision
questions unless there is a material trade-off requiring approval.

------------------------------------------------------------------------

## 15. Launch scope and intentionally deferred features

### Required for launch

-   Public editorial website and six category landing pages.
-   Homepage sections and editable featured content.
-   Responsive desktop, tablet, and mobile layouts.
-   Article pages and flexible visual editor.
-   Gift guide layouts and reusable templates.
-   Shop page and central Product Library.
-   Curated collections and featured collection placements.
-   Affiliate links and first-party click tracking.
-   Admin dashboard and Google SSO.
-   Article and collection publishing/scheduling.
-   Media Library and image focal-point controls.
-   SEO metadata, clean URLs, sitemap, canonical URLs, and social
    metadata.
-   Pinterest pin metadata and Save to Pinterest action.
-   Search across articles, products, collections, and categories.
-   Contact form with stored messages and admin review.
-   Newsletter signup and subscriber storage/export, without email
    sending.
-   Legal pages: Privacy Policy, Affiliate Disclosure, Terms &
    Conditions.
-   GitHub and Railway deployment using the existing domain.

### Explicitly not required at launch

-   Ecommerce, cart, checkout, payments, or inventory.
-   Individual product pages.
-   Public user accounts or registration.
-   Comments or moderation.
-   Personal author bylines or author biographies.
-   About page.
-   Automatic newsletter or contact emails.
-   Email marketing campaigns or automated welcome emails.
-   Pinterest API/account integration.
-   Google Analytics or third-party analytics.
-   Automatic retailer link checking.
-   Separate image-hosting account.
-   Separate staging website or staging database.
-   Automated database backup system.
-   Public tag clouds or large visible tag collections.
-   Separate collection URLs/pages.
-   Price display, sale prices, ratings, or review counts on product
    cards.

### Content at launch

The website should be fully functional without requiring a minimum
number of published articles, products, or collections.

During development, use temporary local test data only where necessary
for development and QA. Do not publish fabricated or placeholder
editorial content to the live public website. Empty states should be
polished and intentional. The owner will add real content through the
admin dashboard.

The public site should be accessible when deployed, even if some
sections have no published content yet.

------------------------------------------------------------------------

## 16. Implementation approach for the coding agent

Before building:

1.  Read this entire document and treat it as the product requirements
    baseline.
2.  Inspect current official documentation for the selected versions of
    Next.js, Tailwind CSS, shadcn/ui, Railway, PostgreSQL,
    authentication, and the selected database toolkit.
3.  Identify any conflicts, unsupported requirements, or material
    cost/service dependencies.
4.  Propose a concise architecture and data model for approval where a
    decision materially affects the owner.
5.  Select and document the database toolkit with rationale.
6.  Identify how persistent image storage will work on Railway without
    adding an unapproved external provider.
7.  Keep the implementation aligned with the brand and visitor
    journey---not just the technical feature list.

During development:

-   Build the shared design system and responsive foundations first.
-   Implement the public site and admin dashboard as one coherent
    application.
-   Build the database model around reusable products, structured
    article content, collections, categories, tags, subscribers,
    messages, users, and click events.
-   Ensure central Product Library changes flow through to every
    placement.
-   Implement admin workflows so the owner can manage content without
    code changes.
-   Test the real mobile experience, especially article pages and
    product discovery from Pinterest.
-   Do not publish fake content.
-   Keep scope disciplined; do not add unapproved services or features.

Before launch:

-   Verify the full public visitor journey from Pinterest-style article
    entry through product click and related content.
-   Verify Shop filters, search, collection selection, and Load More
    behavior.
-   Verify article editor, product reuse, publishing, scheduling, and
    archive workflows.
-   Verify Google SSO and administrator allowlist.
-   Verify contact submissions and subscriber records appear in admin.
-   Verify no automatic email sending is enabled.
-   Verify SEO metadata, canonical URLs, sitemap, redirects, and social
    previews.
-   Verify responsive behavior on desktop, tablet, and mobile.
-   Verify affiliate disclosures and outbound link handling.
-   Verify the live domain and HTTPS.

------------------------------------------------------------------------

## 17. Guiding principle

When a requirement leaves room for interpretation, favor the option that
makes Continued Home:

-   More timeless and editorial.
-   Easier for visitors to shop.
-   Easier for the owner to manage independently.
-   Faster and more pleasant to use, especially on mobile.
-   Less dependent on external services and subscriptions.
-   Flexible enough to grow without overengineering the first release.

**The desired result is a beautiful, useful, shoppable lifestyle
publication that the owner can confidently run behind the scenes.**
