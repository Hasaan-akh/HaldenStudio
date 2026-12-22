/**
 * HALDEN STUDIO — Selected Work data
 * ─────────────────────────────────────────────────────────────
 * Single source of truth for case study pages. Adding a project
 * is one new key in this object — no HTML, CSS, or JS changes.
 *
 * Each project:
 *   slug              — URL param (?project=slug), must match work.html link
 *   name              — display title
 *   tagline           — one-line subtitle
 *   category          — e-commerce | web-applications | websites | business-systems
 *   categoryLabel     — human-readable category
 *   industry          — sector
 *   year              — publication year
 *   type              — "demonstration" | "client"
 *   summary           — 1-2 sentences (used in cards + meta)
 *   overview          — full overview paragraph
 *   businessContext   — hypothetical scenario for demonstration projects
 *   objectives[]      — bullet list
 *   challenges[]      — bullet list
 *   strategy          — paragraph
 *   designDirection   — paragraph
 *   development       — paragraph
 *   keyFeatures[]     — bullet list
 *   technologies[]    — bullet list
 *   deliverables[]    — bullet list
 *   liveUrl           — string | null (null for demos)
 *   heroImage         — main image URL
 *   heroAlt           — alt text
 *   screenshots[]     — [{ src, alt, caption }, …]
 *   relatedProjects[] — array of slugs
 */

window.HALDEN_PROJECTS = {

  /* ────────────────────────────────────────────────────────── */
  "atelier-commerce": {
    slug: "atelier-commerce",
    name: "Atelier",
    tagline: "Commerce as a considered experience.",
    category: "e-commerce",
    categoryLabel: "E-commerce",
    industry: "Design & Retail",
    year: "2025",
    type: "demonstration",

    summary:
      "A storefront concept for a design-led brand — editorial product storytelling paired with a frictionless checkout.",

    overview:
      "Atelier is a demonstration concept exploring what a commerce experience for a design-led retail brand might look like. The concept treats the storefront as a curated space as much as a commerce channel — products are presented with editorial care, navigation is calm, and the path from discovery to checkout is unobstructed.",

    businessContext:
      "Retail brands with a strong editorial identity often face a tension: product presentation should feel considered and distinctive, while checkout should feel predictable and effortless. This concept explores a storefront that resolves both.",

    objectives: [
      "Present products in an editorial, considered way",
      "Keep the checkout path short and unobstructed",
      "Establish a visual language that scales across a large catalog",
      "Create a storefront that feels distinctive but familiar to use"
    ],

    challenges: [
      "Balancing editorial storytelling with transactional efficiency",
      "Designing product pages that feel curated rather than templated",
      "Maintaining visual consistency across a large catalog of products"
    ],

    strategy:
      "The concept separates the storefront into two distinct experiences: a browsing layer that is editorial and expansive, and a checkout layer that is minimal and single-purpose. The visual language stays consistent across both, but the density of information shifts depending on where the visitor is in the journey.",

    designDirection:
      "A restrained visual language — generous whitespace, editorial product imagery, serif headings for product names, and mono labels for metadata. Typography does most of the work; decoration is minimal.",

    development:
      "Built as a modern JavaScript application with a component-driven architecture. Products are rendered from a data source, allowing the storefront to scale without code changes. Checkout is implemented as a focused, three-step flow.",

    keyFeatures: [
      "Editorial product pages with large imagery",
      "Minimal three-step checkout",
      "Category and collection browsing",
      "Product filtering and sorting",
      "Responsive product gallery",
      "Cart with persistent state"
    ],

    technologies: [
      "Modern JavaScript",
      "Component-driven architecture",
      "Responsive CSS",
      "Progressive enhancement"
    ],

    deliverables: [
      "Storefront design system",
      "Product page templates",
      "Checkout flow implementation",
      "Cart and order management UI",
      "Responsive layout across devices"
    ],

    liveUrl: null,

    heroImage:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80",
    heroAlt:
      "Refined retail composition — considered products and packaging",

    screenshots: [
      {
        src: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80",
        alt: "Storefront browsing experience",
        caption: "Browsing — editorial product presentation"
      },
      {
        src: "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=1400&q=80",
        alt: "Product detail page",
        caption: "Product detail — large imagery, considered typography"
      },
      {
        src: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1400&q=80",
        alt: "Checkout flow",
        caption: "Checkout — minimal three-step flow"
      }
    ],

    relatedProjects: ["northline-corporate", "meridian-systems"]
  },

  /* ────────────────────────────────────────────────────────── */
  "meridian-systems": {
    slug: "meridian-systems",
    name: "Meridian",
    tagline: "Operations, brought into one calm interface.",
    category: "business-systems",
    categoryLabel: "Business Systems",
    industry: "Operations & Services",
    year: "2025",
    type: "demonstration",

    summary:
      "An internal operations concept — projects, clients, and reporting unified in a structured dashboard.",

    overview:
      "Meridian is a demonstration concept exploring how scattered business processes can be organized into one cohesive interface. The concept brings together projects, clients, and reporting into a structured workspace designed to reduce context switching and give teams a single view of ongoing work.",

    businessContext:
      "Businesses with multiple overlapping workflows often manage them through a patchwork of tools and documents. This concept explores a structured approach — a single interface where project status, client information, and operational reporting live together.",

    objectives: [
      "Unify scattered operational data in one interface",
      "Reduce context switching between tools",
      "Provide clear, structured reporting",
      "Keep the interface calm even with dense information"
    ],

    challenges: [
      "Organizing heterogeneous data into a coherent structure",
      "Presenting distinct workflows within one consistent interface",
      "Avoiding information density that feels overwhelming"
    ],

    strategy:
      "The concept structures information around three primary objects — projects, clients, and activity — each with its own view and shared navigation. Reporting sits above these as a synthesis layer rather than a separate silo.",

    designDirection:
      "A data-forward but restrained interface — mono labels for metadata, serif headings for section titles, generous spacing between information blocks. Density is managed through hierarchy rather than simplification.",

    development:
      "Built as a component-driven dashboard with a data layer designed for flexible views. Role-based access separates administrative and client-facing views. An integration layer allows external systems to feed structured data in.",

    keyFeatures: [
      "Dashboard overview of ongoing work",
      "Client records and contact management",
      "Project tracking with status history",
      "Reporting interface with structured views",
      "Search across projects and clients",
      "Role-based access separation"
    ],

    technologies: [
      "Modern JavaScript",
      "Component-driven architecture",
      "Role-based access control",
      "API integration layer"
    ],

    deliverables: [
      "Dashboard design system",
      "Client management interface",
      "Project tracking UI",
      "Reporting interface",
      "Responsive layout across devices"
    ],

    liveUrl: null,

    heroImage:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80",
    heroAlt:
      "Organized, structured office space suggesting operational clarity",

    screenshots: [
      {
        src: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80",
        alt: "Team workspace",
        caption: "Operations — unified workspace layout"
      },
      {
        src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80",
        alt: "Data interface",
        caption: "Reporting — structured data views"
      },
      {
        src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80",
        alt: "Dashboard interface",
        caption: "Dashboard — overview of active work"
      }
    ],

    relatedProjects: ["atelier-commerce", "kestrel-portal"]
  },

  /* ────────────────────────────────────────────────────────── */
  "northline-corporate": {
    slug: "northline-corporate",
    name: "Northline",
    tagline: "Clarity, confidence, and considered storytelling.",
    category: "websites",
    categoryLabel: "Website",
    industry: "Corporate Services",
    year: "2025",
    type: "demonstration",

    summary:
      "A corporate website concept — structured narrative, strong typography, quiet motion.",

    overview:
      "Northline is a demonstration concept exploring how an established company can communicate credibility through a corporate website. The concept emphasizes structured narrative, deliberate pacing, and typography that carries the visual weight of the page.",

    businessContext:
      "Corporate websites often struggle to communicate clearly — either becoming dense with information or receding into generic language. This concept explores a structured narrative approach where clarity and confidence do the work that marketing copy often attempts.",

    objectives: [
      "Establish a clear, structured narrative",
      "Communicate credibility without excessive claims",
      "Balance information density with generous whitespace",
      "Create a confident, considered tone"
    ],

    challenges: [
      "Avoiding generic corporate language",
      "Structuring complex information without overwhelming",
      "Balancing content depth with visual restraint"
    ],

    strategy:
      "The concept is structured as a narrative journey — each section builds on the one before it. Information is presented in deliberate sequence rather than as a wall of claims, and the typography establishes rhythm throughout.",

    designDirection:
      "Editorial typography, confident layout, restrained animation. Serif headings anchor the visual hierarchy; mono labels handle metadata; body text is given room to breathe. Motion is subtle and supporting.",

    development:
      "Built with semantic HTML and progressive enhancement. Responsive components adapt composition rather than scaling it down. Content is structured for clarity at every screen size.",

    keyFeatures: [
      "Structured homepage narrative",
      "Service pages with clear hierarchy",
      "Case study sections",
      "Team presentation layout",
      "Contact flow",
      "Responsive composition at every breakpoint"
    ],

    technologies: [
      "Semantic HTML",
      "Modern CSS",
      "Progressive enhancement",
      "Responsive design"
    ],

    deliverables: [
      "Homepage structure",
      "Service page templates",
      "Case study template",
      "Team presentation layout",
      "Contact form flow"
    ],

    liveUrl: null,

    heroImage:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80",
    heroAlt:
      "Modern architectural facade with vertical rhythm",

    screenshots: [
      {
        src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80",
        alt: "Building facade",
        caption: "Homepage — structured narrative"
      },
      {
        src: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1400&q=80",
        alt: "Architectural composition",
        caption: "Service section — typography-led hierarchy"
      },
      {
        src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80",
        alt: "Workspace",
        caption: "Case study — editorial layout"
      }
    ],

    relatedProjects: ["atelier-commerce", "fieldstone-landscaping"]
  },

  /* ────────────────────────────────────────────────────────── */
  "kestrel-portal": {
    slug: "kestrel-portal",
    name: "Kestrel",
    tagline: "A client workspace, built for clarity.",
    category: "web-applications",
    categoryLabel: "Web Application",
    industry: "Client Services",
    year: "2025",
    type: "demonstration",

    summary:
      "A client portal concept — secure access, clear status, and direct communication in one refined workspace.",

    overview:
      "Kestrel is a demonstration concept exploring how a client-facing portal can give clear visibility into ongoing work. The concept focuses on three pillars — access, status, and communication — all presented in a focused interface designed to reduce email overhead.",

    businessContext:
      "Service businesses often rely on email and scattered documents to update clients on ongoing work. This concept explores a portal where project status, shared files, and direct communication live together in one place.",

    objectives: [
      "Give clients clear visibility into project status",
      "Provide a secure, direct communication channel",
      "Reduce reliance on email for status updates",
      "Keep the interface focused and calm"
    ],

    challenges: [
      "Balancing information disclosure with confidentiality",
      "Maintaining a professional tone throughout",
      "Organizing multiple concurrent projects in one view"
    ],

    strategy:
      "The portal is centered on the project as the primary object. Communication and file sharing are integrated with the project view rather than separated into different areas. Status is always visible — no navigation required to know where things stand.",

    designDirection:
      "A focused interface — clear information hierarchy, restrained visuals, deliberate use of whitespace. Status indicators are prominent but not alarming. Communication threads read like a natural conversation.",

    development:
      "Built with an authentication layer separating client access by project. Role-based access control ensures each client sees only their own work. Real-time updates are handled through a lightweight notification system.",

    keyFeatures: [
      "Secure login with per-client access",
      "Project overview with clear status",
      "File sharing and download management",
      "Message threads integrated with projects",
      "Notification system for updates",
      "Role-based visibility controls"
    ],

    technologies: [
      "Modern JavaScript framework",
      "Authentication layer",
      "Role-based access control",
      "Real-time notification system"
    ],

    deliverables: [
      "Portal design system",
      "Login and authentication flow",
      "Project dashboard interface",
      "Messaging and file-sharing UI",
      "Notification interface"
    ],

    liveUrl: null,

    heroImage:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80",
    heroAlt:
      "Refined workspace suggesting a professional digital tool",

    screenshots: [
      {
        src: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=80",
        alt: "Workspace",
        caption: "Portal — focused project view"
      },
      {
        src: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80",
        alt: "Collaboration space",
        caption: "Communication — integrated threads"
      },
      {
        src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80",
        alt: "Analytics interface",
        caption: "Status — clear visibility at a glance"
      }
    ],

    relatedProjects: ["meridian-systems", "atelier-commerce"]
  },

  /* ────────────────────────────────────────────────────────── */
  "fieldstone-landscaping": {
    slug: "fieldstone-landscaping",
    name: "Fieldstone",
    tagline: "Seasonal work, presented with care.",
    category: "websites",
    categoryLabel: "Website",
    industry: "Landscaping & Outdoor",
    year: "2025",
    type: "demonstration",

    summary:
      "A website concept for a landscaping business — showcasing seasonal work, service range, and a clear path to enquiry.",

    overview:
      "Fieldstone is a demonstration concept exploring how a landscaping business can present its work and services through a website. The concept emphasizes portfolio-first structure, seasonal content areas, and a clear path from browsing to enquiry.",

    businessContext:
      "Landscaping businesses often have visually rich work but struggle to present it consistently online. This concept explores a structure that gives portfolio imagery prominence while keeping services and enquiry routes clear.",

    objectives: [
      "Showcase portfolio work with prominence",
      "Communicate the range of services clearly",
      "Provide a straightforward enquiry path",
      "Feel trustworthy and approachable"
    ],

    challenges: [
      "Organizing seasonal content coherently",
      "Balancing large gallery imagery with page performance",
      "Balancing visual appeal with clear enquiry friction"
    ],

    strategy:
      "The concept is built around the portfolio as the primary content type, with services layered in as supporting context. Seasonal content areas allow the site to reflect the business's rhythms without restructuring.",

    designDirection:
      "Natural imagery, restrained typography, editorial gallery layout. Photography carries the visual weight; typography provides structure without competing.",

    development:
      "A responsive gallery system with lazy loading and image optimization. Seasonal content is structured to allow updates without layout shifts. Enquiry form is integrated into natural stopping points through the site.",

    keyFeatures: [
      "Portfolio gallery with category browsing",
      "Service pages with clear descriptions",
      "Seasonal content sections",
      "Enquiry form integrated at natural points",
      "Before/after project presentation",
      "Image optimization and lazy loading"
    ],

    technologies: [
      "Modern CSS",
      "Responsive gallery system",
      "Image optimization",
      "Form handling"
    ],

    deliverables: [
      "Homepage structure",
      "Portfolio gallery",
      "Service page templates",
      "Enquiry flow"
    ],

    liveUrl: null,

    heroImage:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80",
    heroAlt:
      "Natural landscape with mature greenery suggesting a landscaping business",

    screenshots: [
      {
        src: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1400&q=80",
        alt: "Garden",
        caption: "Portfolio — editorial gallery layout"
      },
      {
        src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1400&q=80",
        alt: "Woodland landscape",
        caption: "Seasonal work — natural imagery with clear enquiry flow"
      }
    ],

    relatedProjects: ["northline-corporate", "atelier-commerce"]
  }
};