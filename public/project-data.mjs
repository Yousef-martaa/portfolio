// Home uses this sequence. Discovery never uses it to filter GitHub results.
// Only a verified full owner/repository identity can enrich a discovered project.
export const curated = [
  {
    key: 'beetlsense',
    name: 'StorePath',
    category: 'Indoor positioning',
    caption: 'Android sensors, pedestrian dead reckoning and in-store navigation.',
    captionCredit: 'Built for BeetleSense AB',
    role: 'Android developer · Team lead',
    description:
      'I led the five-person StorePath team at Kristianstad University and coordinated requirements and technical planning with BeetleSense AB in Lund. We combined sensor-based indoor positioning with route guidance.',
    technology: 'Kotlin · Jetpack Compose · MVVM · PDR',
    status: 'Client project · October 2026',
    palette: ['#d5d9d7', '#202126', '#596762'],
    motif: 'indoor',
    scene: {
      short: 'Navigation',
      title: 'Indoor',
      accentTitle: 'navigation',
      label: 'Indoor navigation',
      credit: 'BeetleSense AB',
      role: 'Team lead',
      category: 'Android · Indoor positioning',
      colors: ['#0e131d', '#9ebeff', '#447aff'],
      alt: 'An illustrated route between store aisles.',
      lead: 'I led a team of five building StorePath, an Android app that guides shoppers through a store.',
      detail:
        'For StorePath, I worked with phone sensors to estimate the shopper’s steps and direction, then matched that position to a route on the store map.',
      scope:
        'I coordinated the team and was the main contact for BeetleSense AB during our mobile development course at Kristianstad University.'
    }
  },
  {
    key: 'vilvia',
    name: 'Vilvia',
    category: 'Family & community',
    caption: 'A parent’s perspective on bringing trusted family information together.',
    role: 'Independent project · In development',
    description:
      'As a parent, I wanted a clearer place to find trusted family information. I’m developing Vilvia to bring together local events, parental-rights guidance and a supportive parent community.',
    technology: 'Flutter, FastAPI, PostgreSQL and Supabase Auth',
    status: 'In development',
    palette: ['#dedbd1', '#202126', '#666d63'],
    motif: 'family',
    scene: {
      short: 'Vilvia',
      title: 'Vilvia',
      accentTitle: 'for parents',
      label: 'Vilvia',
      credit: 'Independent project',
      role: 'In development',
      category: 'Mobile · Family & community',
      colors: ['#102c26', '#d7ed92', '#c6df84'],
      alt: 'A parent and child walk along a path towards a lakeside village.',
      lead: 'As a parent, I wanted one place to find local activities, reliable advice and other families.',
      detail:
        'I’m building Vilvia to help parents find guidance on their rights, discover events nearby and share experiences with families in their community.',
      scope: 'I work across the mobile app, the APIs that serve the content and the database behind them.'
    }
  },
  {
    key: 'sukna',
    name: 'Sukna Collection',
    category: 'Bilingual commerce',
    caption: 'Commerce, from the bilingual storefront to the backend.',
    role: 'Full-stack developer · Technical consultant',
    description:
      'Since July 2026, I’ve worked remotely with a UAE client to translate their requirements into a bilingual commerce platform, including authentication, product management, cart and customer features.',
    technology: 'Next.js · TypeScript · FastAPI · PostgreSQL',
    status: 'Client work',
    palette: ['#34302f', '#f8f5ed', '#c9c0b5'],
    motif: 'commerce',
    scene: {
      short: 'Sukna',
      title: 'Sukna',
      accentTitle: 'Collection',
      label: 'Sukna Collection',
      credit: 'UAE client',
      role: 'Full-stack development',
      category: 'Commerce · Arabic & English',
      colors: ['#271d26', '#edc2ca', '#e5b7c9'],
      alt: 'An illustrated Sukna Collection label resting on fabric.',
      lead: 'I’m building an online store where shoppers can browse the collection in Arabic and English.',
      detail:
        'For this client in the UAE, I translate the owner’s day-to-day needs into features for shoppers and the people managing the catalogue.',
      scope:
        'My work covers the storefront, customer accounts, the shopping cart and the backend for managing products.'
    }
  },
  {
    key: 'autoops',
    name: 'AutoOps',
    category: 'Operations automation',
    caption: 'From scattered information to work that reaches the right team.',
    role: 'Independent project',
    description:
      'Operational challenges I encountered at Transdev and Sodexo inspired a tool that brings scattered data together, prioritizes tasks through business rules and routes work to the right teams.',
    technology: 'Python · FastAPI · JavaScript · REST APIs · Render · Resend',
    verifiedSite: 'https://autoops-8p17.onrender.com/',
    source: 'CV destination; HTTP 200 and matching AutoOps page on 2026-10-27',
    palette: ['#164759', '#f8f5ed', '#8fd9ec'],
    paletteSource: 'Live /static/style.css',
    image: 'assets/autoops.webp',
    imageAlt: 'AutoOps public interface showing its collection, prioritization and team-routing workflow.',
    motif: 'operations',
    scene: {
      short: 'AutoOps',
      title: 'Auto',
      accentTitle: 'Ops',
      label: 'AutoOps',
      credit: 'Independent project',
      role: 'Automation',
      category: 'Operations · Web',
      colors: ['#0c2229', '#84e4d6', '#78ded0'],
      alt: 'An archived screenshot of the AutoOps interface.',
      lead: 'I built AutoOps after seeing how easily requests could get lost between teams at work.',
      detail:
        'Information came in from different places, and deciding which team should act took time. AutoOps collects each request, applies priority rules and sends it to the right team.',
      scope:
        'I designed the flow from intake to routing, including the business rules and the interface used to submit a request.'
    }
  },
  {
    key: 'staffsync',
    fullName: 'Yousef-martaa/staffsync',
    name: 'StaffSync',
    category: 'Employee management',
    caption: 'People, roles and the systems that keep access clear.',
    role: 'Team project · Full-stack development',
    description:
      'Managing people requires clear boundaries around access. In this team project, I worked on authentication, role-based access, user management, deployment and production troubleshooting.',
    technology: 'React · TypeScript · Node.js · Express · MongoDB Atlas',
    verifiedSite: 'https://staffsync-app.vercel.app/',
    source: 'Public repository homepage and README; HTTP 200 on 2026-10-27',
    palette: ['#081225', '#f8f5ed', '#3b82f6'],
    paletteSource: 'Public client/src/App.css',
    image: 'assets/staffsync.webp',
    imageAlt: 'StaffSync public landing page introducing employee, task, salary and leave management.',
    motif: 'people',
    scene: {
      short: 'StaffSync',
      title: 'Staff',
      accentTitle: 'Sync',
      label: 'StaffSync',
      credit: 'Team project',
      role: 'Full-stack development',
      category: 'Web · Employee management',
      colors: ['#101b32', '#a0d4ff', '#74b1ff'],
      alt: 'An archived screenshot of the StaffSync website.',
      lead: 'I built sign-in and access controls so staff and managers could use the same system.',
      detail:
        'StaffSync brings employee information and day-to-day management into one place. I worked on authentication, account management and role-based access.',
      scope: 'I also helped deploy the project and troubleshoot issues in production.'
    }
  },
  {
    key: 'aramf',
    fullName: 'morganlindbom/ARAMF',
    name: 'AR&MF',
    category: 'AI-assisted development',
    caption: 'Rules, context and memory for considered AI-assisted development.',
    role: 'Collaborative project with Morgan Lindbom',
    description:
      'A collaborative exploration of more efficient AI-assisted development. AR&MF organizes project rules, context and durable memory for repository-aware coding agents; reducing unnecessary token consumption is a goal, not a measured result.',
    technology: 'C++17 · Qt 6 · CMake',
    status: 'In development',
    motif: 'context',
    scene: {
      short: 'AR&MF',
      title: 'AR&MF',
      accentTitle: 'for developers',
      label: 'AR&MF',
      credit: 'With Morgan Lindbom',
      role: 'C++ development',
      category: 'Desktop · Developer tools',
      colors: ['#19152c', '#cdbbff', '#b29cff'],
      alt: 'An illustration of project rules, working context and memory as three layers.',
      lead: 'I helped build a desktop tool that gives coding agents the context they need for each task.',
      detail:
        'AR&MF brings project rules and selected source files together so a developer can carry context from one coding session to the next.',
      scope:
        'My contribution focused on how to prepare a context package and select source files for a particular task.'
    }
  }
];

export const additional = [
  {
    key: 'vegan',
    fullName: 'Yousef-martaa/VagenTillVegan',
    name: 'Vägen till Vegan',
    category: 'Restaurant discovery',
    description: 'Collecting, filtering and reviewing vegan-friendly restaurants in Sweden in one place.',
    image: 'assets/vegan.webp',
    imageAlt: 'Vägen till Vegan public restaurant discovery interface with rating and vegan-level controls.',
    verifiedSite: 'https://vagen-till-vegan.vercel.app/',
    source: 'Public repository homepage; HTTP 200 on 2026-10-27'
  },
  {
    key: 'mogges',
    fullName: 'FeatureDev/Mogges-Store',
    name: 'mogges-store.se',
    category: 'Commerce',
    role: 'Organization-owned project · FeatureDev',
    description:
      'An e-commerce platform with an integrated AI chatbot, previously featured in this portfolio.',
    image: 'assets/mogges.webp',
    imageAlt: 'Mogges Store public Swedish storefront with fashion categories and shopping links.',
    verifiedSite: 'https://mogges-store.se/',
    source: 'Public FeatureDev/Mogges-Store homepage; live storefront and HTTP 200 on 2026-10-27'
  },
  {
    key: 'mental-health',
    fullName: 'Chatbot-Mental-Health/Mental-Health-Chatbot',
    name: 'Mental-Health-Chatbot',
    category: 'Conversational software',
    description: 'A Python project exploring supportive conversations and mood tracking.',
    role: 'Organization-owned project'
  }
];

export const metadata = new Map(
  [...curated, ...additional].filter((p) => p.fullName).map((p) => [p.fullName.toLowerCase(), p])
);
