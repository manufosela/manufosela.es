export const Site = {
  url: 'https://manufosela.es'
};

// Current role, shown in the home hero, the About hero and the footer
export const Role = {
  es: 'CTO en TRIBBU',
  en: 'CTO at TRIBBU'
};

export const Footer = {
  name: 'Mánu Fosela',
  es: { book: 'Libro: Liderazgo Afectivo', bookHref: '/es/leadership', linksLabel: 'Redes y proyectos' },
  en: { book: 'Book: Affective Leadership', bookHref: '/en/leadership', linksLabel: 'Networks and projects' },
  links: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/manufosela/' },
    { name: 'X', url: 'https://x.com/manufosela' },
    { name: 'Bluesky', url: 'https://bsky.app/profile/manufosela.es' },
    { name: 'GitHub', url: 'https://github.com/manufosela' },
    { name: 'Substack', url: 'https://manufosela.substack.com' },
    { name: 'theunread.dev', url: 'https://theunread.dev' }
  ]
};

export const Navigation = {
  es: {
    text: ['Inicio', 'Sobre mí', 'Contribuciones', 'Artículos', 'Media'],
    links: ['/', '/about', '/contributions', '/articles', '/media']
  },
  en: {
    text: ['Home', 'About', 'Contributions', 'Articles', 'Media'],
    links: ['/', '/about', '/contributions', '/articles', '/media']
  }
};

export const Book = {
  es: {
    title: 'Mi nuevo libro: Liderazgo Afectivo',
    description: 'Descubre mi nuevo libro sobre liderazgo emocional y gestión de equipos.',
    bookLink: 'https://liderazgoafectivo.com',
    blogLink: 'https://manufosela.substack.com'
  },
  en: {
    title: 'My new book: Affective Leadership',
    description: 'Discover my new book about emotional leadership and team management.',
    bookLink: 'https://liderazgoafectivo.com',
    blogLink: 'https://manufosela.substack.com'
  }
};
