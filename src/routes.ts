// These paths are shared by the navigation and the static GitHub Pages build.
export const pages = [
  {
    id: 'home',
    label: 'Home',
    path: '',
    ogDescription: 'Computer vision, document AI and independent iPhone apps. Based in Taipei, Taiwan.',
    description:
      'Elliot Su is a senior AI engineer in Taipei working on computer vision and document AI. Explore his projects and independent iPhone apps.',
  },
  {
    id: 'projects',
    label: 'Work',
    path: 'work/',
    description:
      'Explore Elliot Su’s iPhone apps and AI projects in document review, factory inspection and aerial imagery.',
  },
  {
    id: 'about',
    label: 'About',
    path: 'about/',
    description:
      'Meet Elliot Su, a Taipei-based AI engineer whose work began with mapping oil palms from drone images.',
  },
  {
    id: 'skills',
    label: 'Expertise',
    path: 'expertise/',
    description:
      'Explore Elliot Su’s work in iOS and desktop apps, LLM applications, document AI, model evaluation, computer vision and backend engineering.',
  },
  {
    id: 'experience',
    label: 'Experience',
    path: 'experience/',
    description: 'Elliot Su’s engineering roles at Pacston, Innodisk and GEOSAT, independent iPhone apps and the projects from each.',
  },
  {
    id: 'contact',
    label: 'Get in touch',
    path: 'contact/',
    description: 'Contact Elliot Su about AI engineering, computer vision and independent iPhone apps.',
  },
] as const
export type Page = (typeof pages)[number]
export type PageId = Page['id']

export function pageTitle(page: Page) {
  return page.id === 'home'
    ? 'Elliot Su — Senior AI Engineer & iOS Developer'
    : page.label + ' — Elliot Su'
}
