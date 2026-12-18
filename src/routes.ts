// These paths are shared by the navigation and the static GitHub Pages build.
export const pages = [
  { id: 'home', label: 'Home', path: '' },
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
      'Explore Elliot Su’s work in computer vision, document AI, backend engineering and iOS development.',
  },
  {
    id: 'experience',
    label: 'Experience',
    path: 'experience/',
    description: 'Elliot Su’s engineering roles and selected projects at Pacston, Innodisk and GEOSAT.',
  },
  {
    id: 'contact',
    label: 'Get in touch',
    path: 'contact/',
    description: 'Contact Elliot Su about AI engineering, computer vision and independent iPhone apps.',
  },
] as const
export type PageId = (typeof pages)[number]['id']
