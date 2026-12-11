import React from 'react';
import { createRoot } from 'react-dom/client';
import { LockKeyhole } from 'lucide-react';
import './styles.css';

const PRIVATE_PROJECT_PATH = '/private-projects/digital-payments-settlement-platform';
const PRIVATE_PROJECTS = [
  {
    id: 'digital-payments-settlement-platform',
    indexPath: '/private-projects/digital-payments-settlement-platform',
    casePath: '/private-projects/digital-payments-settlement-platform/case-study',
    category: 'PRIVATE CASE STUDY',
    title: 'Digital Payments & Settlement Platform',
    thumbnail: '/assets/digital-payments-thumbnail-optimized.jpg',
    alt: 'Digital Payments & Settlement Platform'
  },
  {
    id: 'secure-network-access-management-platform',
    indexPath: '/private-projects/secure-network-access-management-platform',
    casePath: '/private-projects/secure-network-access-management-platform/case-study',
    category: 'PRIVATE CASE STUDY',
    title: 'Secure Network & Access Management Platform',
    thumbnail: '/assets/Nilethumbnail.jpg',
    alt: 'Secure Network & Access Management Platform'
  }
];
const DIGITAL_PAYMENTS_VIDEO = '/assets/digital-payments-mockup.mp4';
const DIGITAL_PAYMENTS_VIDEO_FALLBACK = 'https://framerusercontent.com/assets/STpgrtJgdEXcsv1nWF8ULluFG2s.mp4';

const routes = new Map([
  ['/', '/pages/home.html'],
  ['/about', '/pages/about.html'],
  ['/projects', '/pages/projects.html'],
  ['/stack', '/pages/stack.html'],
  ['/contact', '/pages/home.html#contact'],
  ['/projects/3d-web-portfolio', '/pages/project-3d-web-portfolio.html'],
  ['/projects/north-website-design-ui-ux', '/pages/project-north-website-design-ui-ux.html'],
  ['/projects/vr-hospital-simulation', '/pages/project-vr-hospital-simulation.html']
]);

const legacyPageRoutes = new Map([
  ['/framer', '/'],
  ['/framer/home', '/'],
  ['/framer/home.html', '/'],
  ['/framer/about', '/about'],
  ['/framer/about.html', '/about'],
  ['/framer/projects', '/projects'],
  ['/framer/projects.html', '/projects'],
  ['/framer/stack', '/stack'],
  ['/framer/stack.html', '/stack'],
  ['/pages/home.html', '/'],
  ['/pages/about.html', '/about'],
  ['/pages/projects.html', '/projects'],
  ['/pages/stack.html', '/stack'],
  ['/pages/project-3d-web-portfolio.html', '/projects/3d-web-portfolio'],
  ['/pages/project-north-website-design-ui-ux.html', '/projects/north-website-design-ui-ux'],
  ['/pages/project-vr-hospital-simulation.html', '/projects/vr-hospital-simulation']
]);

function normalizeAppPath(value) {
  let path = (value || '/').split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
  path = legacyPageRoutes.get(path) || path;
  return routes.has(path) || path.startsWith('/private-projects/') ? path : '/';
}

function currentFrame(path = normalizeAppPath(window.location.pathname)) {
  return routes.get(path) || routes.get('/');
}

function currentPath() {
  return normalizeAppPath(window.location.pathname);
}

function isPrivateProjectPath(path = currentPath()) {
  return path === PRIVATE_PROJECT_PATH || path.startsWith('/private-projects/');
}

function privateProjectById(projectId) {
  return PRIVATE_PROJECTS.find((project) => project.id === projectId) || null;
}

function privateProjectByCasePath(path) {
  return PRIVATE_PROJECTS.find((project) => project.casePath === path) || null;
}

function isPrivateCaseStudyPath(path = currentPath()) {
  return Boolean(privateProjectByCasePath(path));
}

function resolveInternalRoute(rawHref, activePath = '/') {
  if (!rawHref || rawHref.startsWith('#')) {
    return null;
  }

  if (/^(mailto:|tel:|javascript:)/i.test(rawHref)) {
    return null;
  }

  const hrefPath = rawHref
    .split(/[?#]/, 1)[0]
    .replace(/^\.?\//, '')
    .replace(/^projects\//, '');
  const publicProject = [
    '3d-web-portfolio',
    'north-website-design-ui-ux',
    'vr-hospital-simulation'
  ].find((slug) => hrefPath === slug);
  if (publicProject) {
    return `/projects/${publicProject}`;
  }

  const privateProject = PRIVATE_PROJECTS.find((project) => hrefPath === project.id);
  if (privateProject) {
    return privateProject.casePath;
  }

  if (rawHref === '../3dhome' || rawHref === '/3dhome') {
    return '/projects/3d-web-portfolio';
  }

  let url;
  try {
    const routeBase = new URL(activePath === '/' ? '/' : `${activePath.replace(/\/+$/, '')}/`, window.location.origin);
    url = new URL(rawHref, routeBase);
  } catch {
    return null;
  }

  if (url.origin !== window.location.origin) {
    return null;
  }

  let path = url.pathname;
  if (/^\/projects\/(3d-web-portfolio|north-website-design-ui-ux|vr-hospital-simulation)\/projects$/i.test(path)) {
    path = '/projects';
  }

  if (/^\/projects\/(3d-web-portfolio|north-website-design-ui-ux|vr-hospital-simulation)$/i.test(path)) {
    return normalizeAppPath(path);
  }

  if (/^\/(3d-web-portfolio|north-website-design-ui-ux|vr-hospital-simulation)$/i.test(path)) {
    return normalizeAppPath(`/projects${path}`);
  }

  return normalizeAppPath(path);
}

async function fetchPrivateIndexHtml() {
  const response = await fetch('/pages/projects.html', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('Unable to load private projects');
  }

  return (await response.text())
    .replace(
      /<script\b[^>]*data-framer-bundle="main"[^>]*>[\s\S]*?<\/script>/gi,
      ''
    )
    .replace(
      /window\.top\.postMessage\(\{ type: 'portfolio:navigate', href \}, window\.location\.origin\);/g,
      "window.top.postMessage({ type: 'portfolio:navigate', href }, '*');"
    );
}

function alignHomeTalkText(frameDocument) {
  const introParagraph = [...frameDocument.querySelectorAll('p')].find((paragraph) => {
    return paragraph.textContent?.includes('Bridging design and technology');
  });
  const talkText = [...frameDocument.querySelectorAll('p')].find((paragraph) => {
    return paragraph.textContent?.includes("Let's Talk!");
  });
  const talkGraphic = talkText?.closest('svg');

  if (!introParagraph || !talkGraphic) {
    return false;
  }

  talkGraphic.style.setProperty('transform', 'none', 'important');
  talkGraphic.style.setProperty('max-width', '100%', 'important');
  talkGraphic.style.setProperty('overflow', 'visible', 'important');

  if (window.innerWidth < 810) {
    return true;
  }

  const introLeft = introParagraph.getBoundingClientRect().left;
  const talkLeft = talkText.getBoundingClientRect().left;
  const frameWidth = frameDocument.documentElement.clientWidth || window.innerWidth;
  const graphicRect = talkGraphic.getBoundingClientRect();
  const rawOffset = introLeft - talkLeft;
  const minOffset = 12 - graphicRect.left;
  const maxOffset = frameWidth - graphicRect.right - 12;
  const offset = Math.max(minOffset, Math.min(rawOffset, maxOffset));

  talkGraphic.style.setProperty('transform', `translateX(${offset}px)`, 'important');
  return true;
}

function updateHomeLocation(frameDocument) {
  const walker = frameDocument.createTreeWalker(
    frameDocument.body,
    NodeFilter.SHOW_TEXT
  );

  let textNode = walker.nextNode();
  while (textNode) {
    if (textNode.nodeValue?.includes('Ahmedabad, India')) {
      textNode.nodeValue = textNode.nodeValue.replaceAll('Ahmedabad, India', 'Bangalore, India');
    }
    textNode = walker.nextNode();
  }
}

function localizeSharedAvatar(frameDocument) {
  const avatarPath = '/assets/profile-avatar-thumb.jpg';

  for (const image of frameDocument.images) {
    if (!(image.src || image.srcset).includes('exgmAY0pNbi5k5hKzyCPy18og0M.jpg')) {
      continue;
    }

    if (image.getAttribute('src') !== avatarPath) {
      image.src = avatarPath;
    }
    if (image.getAttribute('srcset') !== avatarPath) {
      image.srcset = avatarPath;
    }
    image.loading = 'eager';
    image.decoding = 'async';
  }
}

function ensureHomeProjectGrid(frameDocument) {
  const grid = [...frameDocument.querySelectorAll('.framer-15tq2a5')].find((candidate) => {
    const rect = candidate.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });

  if (!grid) {
    return;
  }

  const existingClones = [...grid.querySelectorAll('[data-local-home-project-card]')];
  if (window.innerWidth >= 1200) {
    existingClones.forEach((clone) => clone.remove());
    return;
  }

  if (grid.querySelectorAll('a.framer-q6VTF').length >= 4) {
    return;
  }

  const template = grid.querySelector('.ssr-variant') || grid.firstElementChild;
  if (!template) {
    return;
  }

  const cards = [
    {
      href: '/projects/vr-hospital-simulation',
      category: 'Unity Development',
      title: 'VR Hospital Simulation',
      image: 'https://framerusercontent.com/images/a61YmZc1rmi2yTzTckLHAPGNzs.png?width=3375&height=3375',
      srcset: 'https://framerusercontent.com/images/a61YmZc1rmi2yTzTckLHAPGNzs.png?scale-down-to=512&width=3375&height=3375 512w, https://framerusercontent.com/images/a61YmZc1rmi2yTzTckLHAPGNzs.png?scale-down-to=1024&width=3375&height=3375 1024w, https://framerusercontent.com/images/a61YmZc1rmi2yTzTckLHAPGNzs.png?scale-down-to=2048&width=3375&height=3375 2048w, https://framerusercontent.com/images/a61YmZc1rmi2yTzTckLHAPGNzs.png?width=3375&height=3375 3375w',
      alt: 'VR Hospital Simulation'
    },
    {
      href: '/private-projects/digital-payments-settlement-platform',
      category: 'PRIVATE CASE STUDIES',
      title: 'Show Other Projects',
      image: '/assets/private-projects-thumbnail-optimized.jpg',
      srcset: '/assets/private-projects-thumbnail-optimized.jpg',
      alt: 'Private case studies'
    }
  ];

  for (const card of cards) {
    if (grid.querySelector(`a[href="${card.href}"]`)) {
      continue;
    }

    const clone = template.cloneNode(true);
    clone.setAttribute('data-local-home-project-card', 'true');

    const anchor = clone.querySelector('a.framer-q6VTF');
    const category = clone.querySelector('.framer-1qv04uv p');
    const title = clone.querySelector('.framer-1hd1k8e h3');
    const image = clone.querySelector('img');

    anchor?.setAttribute('href', card.href);
    anchor?.setAttribute('target', '_top');

    if (category) {
      category.textContent = card.category;
    }

    if (title) {
      title.textContent = card.title;
    }

    if (image) {
      image.src = card.image;
      image.srcset = card.srcset;
      image.alt = card.alt;
    }

    grid.append(clone);
  }
}

function updateFramedByHarshProjectLabel(frameDocument) {
  const framedCards = [...frameDocument.querySelectorAll('a.framer-q6VTF')].filter((card) => {
    const href = card.getAttribute('href') || '';
    return href.includes('3d-web-portfolio');
  });

  for (const card of framedCards) {
    const category = card.querySelector('.framer-1qv04uv p');
    if (category) {
      category.textContent = '3D Web Experience';
    }
  }
}

function updatePrivateProjectThumbnail(frameDocument) {
  const privateCards = [...frameDocument.querySelectorAll('a.framer-q6VTF')].filter((card) => {
    const href = card.getAttribute('href') || '';
    const privatePath = card.getAttribute('data-private-case-path') || '';
    return PRIVATE_PROJECTS.some((project) => {
      return href.includes(project.indexPath)
        || href.includes(project.casePath)
        || privatePath === project.casePath
        || card.getAttribute('data-private-project-id') === project.id;
    });
  });

  for (const card of privateCards) {
    const href = card.getAttribute('href') || '';
    const privatePath = card.getAttribute('data-private-case-path') || '';
    const titleText = card.querySelector('.framer-1hd1k8e h3')?.textContent || '';
    const isPrivateIndexCard = Boolean(card.getAttribute('data-private-project-id') || privatePath);
    const project = !isPrivateIndexCard && /Show Other Projects/i.test(titleText)
      ? {
        thumbnail: '/assets/private-projects-thumbnail-optimized.jpg',
        alt: 'Private case studies'
      }
      : PRIVATE_PROJECTS.find((candidate) => {
      return href.includes(candidate.indexPath)
        || href.includes(candidate.casePath)
        || privatePath === candidate.casePath
        || card.getAttribute('data-private-project-id') === candidate.id;
    }) || PRIVATE_PROJECTS[0];
    const image = card.querySelector('img');
    if (!image) {
      continue;
    }

    if (image.getAttribute('src') !== project.thumbnail) {
      image.src = project.thumbnail;
    }
    if (image.getAttribute('srcset') !== project.thumbnail) {
      image.srcset = project.thumbnail;
    }
    image.alt = project.alt;
    image.loading = 'eager';
    image.decoding = 'async';
    image.fetchPriority = 'high';
  }
}

function stabilizeCompactProjectCards(frameDocument) {
  const frameWidth = frameDocument.documentElement.clientWidth || window.innerWidth;
  if (frameWidth > 480) {
    return;
  }

  const cards = [...frameDocument.querySelectorAll('.framer-124fobe a.framer-q6VTF, .framer-15tq2a5 a.framer-q6VTF')];

  for (const card of cards) {
    const applyStableText = () => {
      const textWrap = card.querySelector('.framer-1pby2nn');
      const category = card.querySelector('.framer-1qv04uv');
      const title = card.querySelector('.framer-1hd1k8e');

      for (const element of [category, title]) {
        element?.style.setProperty('width', '100%', 'important');
        element?.style.setProperty('max-width', '100%', 'important');
        element?.style.setProperty('transform', 'none', 'important');
      }

      if (textWrap && category && title) {
        const gap = 6;
        const stableHeight = Math.max(76, Math.ceil(category.getBoundingClientRect().height + title.getBoundingClientRect().height + gap));
        textWrap.style.setProperty('height', `${stableHeight}px`, 'important');
        textWrap.style.setProperty('min-height', `${stableHeight}px`, 'important');
        textWrap.style.setProperty('transform', 'none', 'important');
      }
    };

    applyStableText();

    if (!card.dataset.compactTextStableBound) {
      card.dataset.compactTextStableBound = 'true';
      card.addEventListener('pointerenter', () => {
        [0, 80, 180, 360].forEach((delay) => {
          window.setTimeout(applyStableText, delay);
        });
      }, true);
    }
  }
}

function ensurePrivateIndexBackButton(frameDocument) {
  if (frameDocument.querySelector('.local-private-back-button')) {
    return;
  }

  const section = [...frameDocument.querySelectorAll('[data-framer-name="Projects Section"], section')].find((candidate) => {
    return candidate.textContent?.includes('Private Projects') || candidate.querySelector('a.framer-q6VTF');
  });

  const host = section?.parentElement;
  if (!section || !host) {
    return;
  }

  const button = frameDocument.createElement('a');
  button.className = 'local-private-back-button';
  button.href = '/projects';
  button.target = '_top';
  button.innerHTML = '<span aria-hidden="true">&larr;</span><span>Back to all projects</span>';
  host.insertBefore(button, section);
}

function ensurePrivateMobileMenu(frameDocument) {
  const hamburger = frameDocument.querySelector('[data-framer-name="Hamburger Menu"]');
  if (!hamburger) {
    return;
  }

  let menu = frameDocument.querySelector('.local-private-mobile-menu');
  if (!menu) {
    menu = frameDocument.createElement('nav');
    menu.className = 'local-private-mobile-menu';
    menu.setAttribute('aria-label', 'Mobile navigation');
    menu.innerHTML = `
      <a href="/">Home</a>
      <a href="/about">About</a>
      <a href="/projects">Projects</a>
      <a href="/stack">Stack</a>
      <a href="/contact">Contact</a>
    `;
    frameDocument.body.append(menu);
  }

  hamburger.setAttribute('role', 'button');
  hamburger.setAttribute('aria-label', 'Toggle navigation');
  hamburger.setAttribute('aria-expanded', 'false');

  if (!hamburger.dataset.localMenuBound) {
    hamburger.dataset.localMenuBound = 'true';
    const toggleMenu = () => {
      const isOpen = frameDocument.documentElement.classList.toggle('local-private-menu-open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    };

    hamburger.addEventListener('click', toggleMenu);
    hamburger.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleMenu();
      }
    });
  }
}

function tunePrivateProjectsIndex(frameDocument, openPrivateCaseStudy) {
  frameDocument.documentElement.classList.add('local-private-index-page');

  const headings = [...frameDocument.querySelectorAll('h1, h2, p, div.framer-text')];
  const pageTitles = headings.filter((element) => /My Remarkable Projects/i.test(element.textContent || ''));
  pageTitles.forEach((pageTitle) => {
    pageTitle.textContent = 'Private Projects';
  });

  const projectCards = [...frameDocument.querySelectorAll('a.framer-q6VTF')];

  projectCards.forEach((card, index) => {
    const wrapper = card.closest('.ssr-variant') || card.parentElement;
    const project = PRIVATE_PROJECTS[index];

    if (!project) {
      wrapper?.style.setProperty('display', 'none', 'important');
      return;
    }

    wrapper?.style.removeProperty('display');
    wrapper?.style.removeProperty('visibility');

    card.setAttribute('href', `#${project.id}`);
    card.setAttribute('data-private-project-id', project.id);
    card.setAttribute('data-private-case-path', project.casePath);

    const category = card.querySelector('.framer-1qv04uv p');
    const title = card.querySelector('.framer-1hd1k8e h3');

    if (category) {
      category.textContent = project.category;
    }

    if (title) {
      title.textContent = project.title;
    }

    updatePrivateProjectThumbnail(frameDocument);

    if (!card.dataset.privateClickBound) {
      card.dataset.privateClickBound = 'true';
      card.addEventListener('click', (event) => {
        const selectedProject = privateProjectById(card.getAttribute('data-private-project-id'));
        event.preventDefault();
        event.stopImmediatePropagation();
        if (selectedProject) {
          openPrivateCaseStudy(selectedProject.id);
        }
      }, true);
    }
  });
}

function updateProjectCard(frameDocument, card, project, variant = 'grid') {
  card.setAttribute('href', `#${project.id}`);
  card.setAttribute('data-private-project-id', project.id);
  card.setAttribute('data-private-case-path', project.casePath);

  const category = card.querySelector(variant === 'suggestion' ? '.framer-11p7syy p' : '.framer-1qv04uv p');
  const title = card.querySelector(variant === 'suggestion' ? '.framer-1yjn5x6 h3' : '.framer-1hd1k8e h3');
  const image = card.querySelector('img');

  if (category) {
    category.textContent = project.category;
  }

  if (title) {
    title.textContent = project.title;
  }

  if (image) {
    if (image.getAttribute('src') !== project.thumbnail) {
      image.src = project.thumbnail;
    }
    if (image.getAttribute('srcset') !== project.thumbnail) {
      image.srcset = project.thumbnail;
    }
    image.alt = project.alt;
    image.loading = 'eager';
    image.decoding = 'async';
  }

  updatePrivateProjectThumbnail(frameDocument);
}

const PRIVATE_ICON_PATHS = {
  '/': 'M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z',
  '/about': 'M172,120a44,44,0,1,1-44-44A44.05,44.05,0,0,1,172,120Zm60,8A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88.09,88.09,0,0,0-91.47-87.93C77.43,41.89,39.87,81.12,40,128.25a87.65,87.65,0,0,0,22.24,58.16A79.71,79.71,0,0,1,84,165.1a4,4,0,0,1,4.83.32,59.83,59.83,0,0,0,78.28,0,4,4,0,0,1,4.83-.32,79.71,79.71,0,0,1,21.79,21.31A87.62,87.62,0,0,0,216,128Z',
  '/projects': 'M232,56V88a4,4,0,0,1-4,4H136V52a4,4,0,0,1,4-4h84A8,8,0,0,1,232,56Zm-4,52H184v44h44a4,4,0,0,0,4-4V112A4,4,0,0,0,228,108ZM88,152h80V108H88Zm-60,0H72V108H28a4,4,0,0,0-4,4v36A4,4,0,0,0,28,152Zm200,16H136v36a4,4,0,0,0,4,4h84a8,8,0,0,0,8-8V172A4,4,0,0,0,228,168ZM28,92h92V52a4,4,0,0,0-4-4H32a8,8,0,0,0-8,8V88A4,4,0,0,0,28,92Zm-4,80v28a8,8,0,0,0,8,8h84a4,4,0,0,0,4-4V168H28A4,4,0,0,0,24,172Z',
  '/stack': 'M220,169.09l-92,53.65L36,169.09A8,8,0,0,0,28,182.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,169.09Z',
  '/contact': 'M231.4,44.34s0,.1,0,.15l-58.2,191.94a15.88,15.88,0,0,1-14,11.51q-.69.06-1.38.06a15.86,15.86,0,0,1-14.42-9.15L107,164.15a4,4,0,0,1,.77-4.58l57.92-57.92a8,8,0,0,0-11.31-11.31L96.43,148.26a4,4,0,0,1-4.58.77L17.08,112.64a16,16,0,0,1,2.49-29.8l191.94-58.2.15,0A16,16,0,0,1,231.4,44.34Z',
  linkedin: 'M216,24H40A16,16,0,0,0,24,40V216a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V40A16,16,0,0,0,216,24ZM96,176a8,8,0,0,1-16,0V112a8,8,0,0,1,16,0ZM88,96a12,12,0,1,1,12-12A12,12,0,0,1,88,96Zm96,80a8,8,0,0,1-16,0V140a20,20,0,0,0-40,0v36a8,8,0,0,1-16,0V112a8,8,0,0,1,15.79-1.78A36,36,0,0,1,184,140Z',
  email: 'M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM98.71,128,40,181.81V74.19Zm11.84,10.85,12,11.05a8,8,0,0,0,10.82,0l12-11.05,58,53.15H52.57ZM157.29,128,216,74.18V181.82Z',
  left: 'M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z',
  right: 'M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z'
};

function addPrivateRuntimeIcon(frameDocument, container, path, color = '#999') {
  if (!container || container.querySelector('svg')) {
    return;
  }

  const mount = container.querySelector(':scope > div[style*="display:contents"]') || container;
  const svg = frameDocument.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const shape = frameDocument.createElementNS('http://www.w3.org/2000/svg', 'path');
  svg.setAttribute('viewBox', '0 0 256 256');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.cssText = `display:block;width:100%;height:100%;fill:${color};color:${color};`;
  shape.setAttribute('d', path);
  svg.append(shape);
  mount.append(svg);
}

function restorePrivateRuntimePresentation(frameDocument) {
  frameDocument.documentElement.classList.add('private-static-ready');

  const animationCandidates = frameDocument.querySelectorAll(
    '[data-framer-appear-id], section[style*="will-change:transform"][style*="opacity:0"], section[style*="will-change: transform"][style*="opacity: 0"]'
  );
  animationCandidates.forEach((element) => {
    element.style.setProperty('opacity', '1', 'important');
    element.style.setProperty('transform', 'none', 'important');
    element.style.setProperty('will-change', 'auto', 'important');
  });

  frameDocument.querySelectorAll('.framer-m4gi18-container').forEach((container) => {
    const anchor = container.closest('a[href]');
    const href = anchor?.getAttribute('href') || '';
    const iconKey = href.startsWith('https://www.linkedin.com')
      ? 'linkedin'
      : href.startsWith('mailto:')
        ? 'email'
        : href;
    const path = PRIVATE_ICON_PATHS[iconKey];
    if (path) {
      addPrivateRuntimeIcon(frameDocument, container, path);
    }
  });

  frameDocument.querySelectorAll('.framer-xbo92z-container').forEach((container) => {
    const label = container.closest('a')?.textContent || '';
    addPrivateRuntimeIcon(
      frameDocument,
      container,
      /Back/i.test(label) ? PRIVATE_ICON_PATHS.left : PRIVATE_ICON_PATHS.right
    );
  });

  frameDocument.querySelectorAll('.framer-1ar2v8m-container').forEach((container) => {
    addPrivateRuntimeIcon(frameDocument, container, PRIVATE_ICON_PATHS.right, '#4ce6a6');
  });

  frameDocument.querySelectorAll('.framer-1tpcuds-container').forEach((container) => {
    addPrivateRuntimeIcon(frameDocument, container, PRIVATE_ICON_PATHS.right, '#4ce6a6');
  });
}

function tunePrivateCaseSuggestions(frameDocument, currentProjectId, openPrivateCaseStudy) {
  if (!currentProjectId || !openPrivateCaseStudy) {
    return;
  }

  const section = frameDocument.querySelector('[data-framer-name="Projects Section"]');
  if (!section) {
    return;
  }

  section.classList.add('private-case-suggestions');
  section.classList.remove('digital-payments-source-hidden');
  section.style.removeProperty('display');
  section.style.removeProperty('visibility');
  section.style.setProperty('opacity', '1', 'important');
  section.style.setProperty('transform', 'none', 'important');
  section.style.setProperty('will-change', 'auto', 'important');

  const suggestions = PRIVATE_PROJECTS.filter((project) => project.id !== currentProjectId).slice(0, 2);
  const cards = [...section.querySelectorAll('a.framer-UGeb1, a.framer-q6VTF')];

  cards.forEach((card, index) => {
    const wrapper = card.closest('.ssr-variant') || card.parentElement;
    const project = suggestions[index];

    if (!project) {
      wrapper?.style.setProperty('display', 'none', 'important');
      return;
    }

    wrapper?.style.removeProperty('display');
    wrapper?.style.removeProperty('visibility');
    updateProjectCard(frameDocument, card, project, 'suggestion');

    if (!card.dataset.privateSuggestionClickBound) {
      card.dataset.privateSuggestionClickBound = 'true';
      card.addEventListener('click', (event) => {
        const selectedProject = privateProjectById(card.getAttribute('data-private-project-id'));
        event.preventDefault();
        event.stopImmediatePropagation();
        if (selectedProject) {
          openPrivateCaseStudy(selectedProject.id);
        }
      }, true);
    }
  });
}

function tuneFramerFrame(
  frame,
  shouldFixPrivateLayout,
  shouldScrollToContact,
  shouldAlignHomeTalk,
  shouldExpandHomeProjects,
  shouldTunePrivateIndex,
  openPrivateCaseStudy,
  currentPrivateProjectId
) {
  const frameDocument = frame.contentDocument;

  if (!frameDocument) {
    return;
  }

  frameDocument.querySelectorAll(
    '#__framer-badge-container, [id*="framer-badge"], [class*="framer-badge"], [data-framer-badge], a[href^="https://www.framer.com"]'
  ).forEach((badge) => badge.remove());
  localizeSharedAvatar(frameDocument);

  if (!frameDocument.getElementById('local-global-framer-fixes')) {
    const style = frameDocument.createElement('style');
    style.id = 'local-global-framer-fixes';
    style.textContent = `
      #__framer-badge-container,
      [id*="framer-badge"],
      [class*="framer-badge"],
      [data-framer-badge],
      a[href^="https://www.framer.com"],
      a[href*="framer.com"][style*="fixed"] {
        display: none !important;
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      section,
      main,
      [data-framer-root] {
        overflow-x: clip;
      }

      html,
      body {
        max-width: 100% !important;
        overflow-x: hidden !important;
      }

      @media (max-width: 809.98px) {
        html,
        body,
        #main,
        [data-framer-root],
        main {
          width: 100% !important;
          max-width: 100vw !important;
          overflow-x: hidden !important;
        }

        section {
          max-width: 100vw !important;
        }

        .framer-xm5nqp,
        .framer-xm5nqp section,
        .framer-xm5nqp ul {
          max-width: 100% !important;
          overflow: hidden !important;
        }
      }

      .local-private-back-button {
        align-items: center;
        align-self: flex-start;
        background: rgba(5, 5, 5, 0);
        border: 1px solid var(--token-bbb54a95-9e73-4c8c-ac1e-b3ba6454c678, rgb(230, 230, 230));
        border-radius: 12px;
        color: var(--token-bbb54a95-9e73-4c8c-ac1e-b3ba6454c678, rgb(230, 230, 230));
        display: inline-flex;
        font-family: Inter, "Inter Placeholder", sans-serif;
        font-size: 14px;
        font-weight: 400;
        gap: 8px;
        height: 44px;
        justify-content: center;
        line-height: 1;
        margin: 0 0 24px;
        padding: 12px 18px;
        position: relative;
        text-decoration: none;
        white-space: nowrap;
        width: max-content;
        z-index: 5;
      }

      .local-private-back-button:hover {
        background: var(--token-fca815f1-c168-4500-ab2f-4b352d862cd9, rgb(26, 26, 26));
      }

      .local-private-mobile-menu {
        display: none;
      }

      .private-static-ready .framer-fb2w2l-container > section {
        opacity: 1 !important;
      }

      .private-static-ready .framer-m4gi18-container svg,
      .private-static-ready .framer-xbo92z-container svg,
      .private-static-ready .framer-1ar2v8m-container svg,
      .private-static-ready .framer-1tpcuds-container svg {
        display: block !important;
        width: 100% !important;
        height: 100% !important;
      }

      .private-case-suggestions {
        opacity: 1 !important;
        transform: none !important;
        will-change: auto !important;
      }

      .private-case-suggestions [data-private-project-id] .framer-1n88bwc-container {
        opacity: 0 !important;
        transform: translateX(-8px) !important;
        transition: opacity 180ms ease, transform 220ms ease !important;
      }

      .private-case-suggestions [data-private-project-id]:hover .framer-1n88bwc-container,
      .private-case-suggestions [data-private-project-id]:focus-visible .framer-1n88bwc-container {
        opacity: 1 !important;
        transform: none !important;
      }

      @media (max-width: 809.98px) {
        .local-private-menu-open {
          overflow: hidden !important;
        }

        .local-private-menu-open .local-private-mobile-menu {
          position: fixed;
          inset: 72px 0 0;
          z-index: 2147480000;
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 18px 24px 32px;
          overflow-y: auto;
          background: #050505;
          border-top: 1px solid rgba(230, 230, 230, 0.1);
        }

        .local-private-mobile-menu a {
          display: flex;
          align-items: center;
          min-height: 52px;
          padding: 0 14px;
          border-radius: 8px;
          color: #e6e6e6;
          font-family: Inter, "Inter Placeholder", sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 1.2;
          text-decoration: none;
        }

        .local-private-mobile-menu a:hover,
        .local-private-mobile-menu a:focus-visible {
          background: #1a1a1a;
          outline: none;
        }

        .private-static-ready main.framer-19irn1u {
          flex: none !important;
          width: 100% !important;
          height: auto !important;
          min-height: 0 !important;
          overflow: visible !important;
        }

        .private-case-suggestions .framer-n2grfh {
          display: grid !important;
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          gap: 12px !important;
          width: 100% !important;
          min-width: 0 !important;
        }

        .private-case-suggestions .framer-l0jniu-container,
        .private-case-suggestions a.framer-UGeb1 {
          width: 100% !important;
          min-width: 0 !important;
          max-width: 100% !important;
        }

        .private-case-suggestions a.framer-UGeb1 .framer-62y9jo,
        .private-case-suggestions a.framer-UGeb1 .framer-11p7syy,
        .private-case-suggestions a.framer-UGeb1 .framer-1yjn5x6 {
          width: 100% !important;
          min-width: 0 !important;
          max-width: 100% !important;
        }
      }

      .local-private-index-page .framer-124fobe a.framer-q6VTF .framer-1pby2nn {
        height: auto !important;
        overflow: visible !important;
        width: 100% !important;
      }

      .local-private-index-page .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container {
        display: block !important;
        flex: 0 0 auto !important;
        height: 24px !important;
        max-height: 24px !important;
        opacity: 0 !important;
        overflow: visible !important;
        pointer-events: none !important;
        position: absolute !important;
        right: 0 !important;
        top: 50% !important;
        transform: translate(-48px, -50%) !important;
        transition: opacity 0.18s ease, transform 0.34s cubic-bezier(0.44, 0, 0, 1) !important;
        width: min(120px, 100%) !important;
        z-index: 2 !important;
      }

      .local-private-index-page .framer-124fobe a.framer-q6VTF:hover .framer-1jhy1kf-container {
        opacity: 1 !important;
        transform: translate(0, -50%) !important;
      }

      .local-private-index-page .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container section {
        height: 24px !important;
        max-height: 24px !important;
        overflow: hidden !important;
        padding: 0 !important;
      }

      .local-private-index-page .framer-124fobe a.framer-q6VTF .framer-1hd1k8e {
        position: relative !important;
        z-index: 1 !important;
      }

      @media (max-width: 1199.98px) {
        .framer-124fobe,
        .framer-15tq2a5 {
          display: grid !important;
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          gap: 16px !important;
          width: 100% !important;
          align-items: start !important;
        }

        .framer-124fobe > .ssr-variant,
        .framer-15tq2a5 > .ssr-variant {
          display: contents !important;
        }

        .framer-124fobe .framer-i0od4x-container,
        .framer-124fobe .framer-1owmt0m-container,
        .framer-15tq2a5 .framer-q65kcb-container,
        .framer-124fobe a.framer-q6VTF,
        .framer-15tq2a5 a.framer-q6VTF {
          width: 100% !important;
          height: auto !important;
          min-height: 0 !important;
        }

        .framer-124fobe a.framer-q6VTF,
        .framer-15tq2a5 a.framer-q6VTF {
          display: flex !important;
          flex-direction: column !important;
          gap: 14px !important;
        }

        .local-private-index-page .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container,
        .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container,
        .framer-15tq2a5 a.framer-q6VTF .framer-1jhy1kf-container {
          display: block !important;
          flex: 0 0 auto !important;
          height: 18px !important;
          max-height: 18px !important;
          opacity: 0 !important;
          overflow: visible !important;
          pointer-events: none !important;
          position: absolute !important;
          right: 0 !important;
          top: 0 !important;
          transform: translateX(-48px) !important;
          transition: opacity 0.18s ease, transform 0.34s cubic-bezier(0.44, 0, 0, 1) !important;
          width: clamp(56px, 30%, 120px) !important;
          z-index: 2 !important;
        }

        .local-private-index-page .framer-124fobe a.framer-q6VTF:hover .framer-1jhy1kf-container,
        .framer-124fobe a.framer-q6VTF:hover .framer-1jhy1kf-container,
        .framer-15tq2a5 a.framer-q6VTF:hover .framer-1jhy1kf-container {
          opacity: 1 !important;
          transform: translateX(0) !important;
        }

        .local-private-index-page .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container section,
        .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container section,
        .framer-15tq2a5 a.framer-q6VTF .framer-1jhy1kf-container section {
          height: 18px !important;
          max-height: 18px !important;
          overflow: hidden !important;
          padding: 0 !important;
        }

        @media (max-width: 480px) {
          .local-private-index-page .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container,
          .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container,
          .framer-15tq2a5 a.framer-q6VTF .framer-1jhy1kf-container {
            height: 12px !important;
            max-height: 12px !important;
            top: 2px !important;
            transform: translateX(-20px) !important;
            width: 32px !important;
          }

          .local-private-index-page .framer-124fobe a.framer-q6VTF:hover .framer-1jhy1kf-container,
          .framer-124fobe a.framer-q6VTF:hover .framer-1jhy1kf-container,
          .framer-15tq2a5 a.framer-q6VTF:hover .framer-1jhy1kf-container {
            transform: translateX(0) !important;
          }

          .local-private-index-page .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container section,
          .framer-124fobe a.framer-q6VTF .framer-1jhy1kf-container section,
          .framer-15tq2a5 a.framer-q6VTF .framer-1jhy1kf-container section {
            height: 12px !important;
            max-height: 12px !important;
          }

          .local-private-index-page .framer-124fobe a.framer-q6VTF:hover .framer-1qv04uv,
          .framer-124fobe a.framer-q6VTF:hover .framer-1qv04uv,
          .local-private-index-page .framer-124fobe a.framer-q6VTF:hover .framer-1hd1k8e,
          .framer-124fobe a.framer-q6VTF:hover .framer-1hd1k8e,
          .framer-15tq2a5 a.framer-q6VTF:hover .framer-1qv04uv,
          .framer-15tq2a5 a.framer-q6VTF:hover .framer-1hd1k8e {
            transform: none !important;
            width: 100% !important;
          }
        }

        .framer-124fobe a.framer-q6VTF .framer-14ikcuq,
        .framer-15tq2a5 a.framer-q6VTF .framer-14ikcuq,
        .framer-124fobe a.framer-q6VTF .framer-15kyor3,
        .framer-15tq2a5 a.framer-q6VTF .framer-15kyor3 {
          width: 100% !important;
          height: auto !important;
          aspect-ratio: 4 / 3 !important;
        }

        .framer-124fobe a.framer-q6VTF .framer-1pby2nn,
        .framer-15tq2a5 a.framer-q6VTF .framer-1pby2nn {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          flex: 0 1 auto !important;
          height: auto !important;
          min-height: 76px !important;
          gap: 6px !important;
          overflow: visible !important;
        }

        .framer-124fobe a.framer-q6VTF .framer-1qv04uv,
        .framer-124fobe a.framer-q6VTF .framer-1hd1k8e,
        .framer-15tq2a5 a.framer-q6VTF .framer-1qv04uv,
        .framer-15tq2a5 a.framer-q6VTF .framer-1hd1k8e {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          flex: 0 1 auto !important;
          height: auto !important;
          min-height: 0 !important;
          overflow: visible !important;
        }

        .framer-124fobe a.framer-q6VTF .framer-1qv04uv *,
        .framer-124fobe a.framer-q6VTF .framer-1hd1k8e *,
        .framer-15tq2a5 a.framer-q6VTF .framer-1qv04uv *,
        .framer-15tq2a5 a.framer-q6VTF .framer-1hd1k8e * {
          max-width: 100% !important;
          overflow: visible !important;
          text-overflow: clip !important;
          white-space: normal !important;
          overflow-wrap: anywhere !important;
        }

        .framer-124fobe a.framer-q6VTF .framer-1qv04uv p,
        .framer-15tq2a5 a.framer-q6VTF .framer-1qv04uv p {
          font-size: 12px !important;
          line-height: 1.4em !important;
          white-space: normal !important;
        }

        .framer-124fobe a.framer-q6VTF .framer-1hd1k8e h3,
        .framer-15tq2a5 a.framer-q6VTF .framer-1hd1k8e h3 {
          display: block !important;
          width: 100% !important;
          font-size: 14px !important;
          line-height: 1.25em !important;
          white-space: normal !important;
        }
      }
    `;
    frameDocument.head.append(style);
  }

  if (shouldFixPrivateLayout) {
    const isDigitalPaymentsProject = currentPrivateProjectId === PRIVATE_PROJECTS[0].id;
    const root = frameDocument.querySelector('[data-framer-root]');
    const layout = frameDocument.querySelector('.framer-wdnrd6');
    const main = frameDocument.querySelector('main');

    root?.style.setProperty('width', '100%', 'important');
    root?.style.setProperty('max-width', 'none', 'important');
    layout?.style.setProperty('width', '100%', 'important');
    layout?.style.setProperty('max-width', 'none', 'important');
    const isMobileFrame = (frameDocument.documentElement.clientWidth || 0) <= 809;

    if (isMobileFrame) {
      main?.style.setProperty('width', '100%', 'important');
      main?.style.setProperty('max-width', '100%', 'important');
      main?.style.setProperty('min-width', '0', 'important');
      main?.style.setProperty('box-sizing', 'border-box', 'important');
      main?.style.setProperty('flex', 'none', 'important');
      main?.style.setProperty('height', 'auto', 'important');
      main?.style.setProperty('min-height', '0', 'important');
      main?.style.setProperty('overflow', 'visible', 'important');
    } else {
      main?.style.setProperty('width', 'auto', 'important');
      main?.style.setProperty('max-width', 'none', 'important');
      main?.style.setProperty('flex', '1 1 auto', 'important');
    }

    const bottomMediaBlock = frameDocument.querySelector('[data-framer-name="Heading + Paragraph"] > .framer-1kf03ng');

    if (isDigitalPaymentsProject) {
      bottomMediaBlock?.remove();
    } else {
      frameDocument.querySelectorAll('video').forEach((video) => {
        if (!video.closest('.secure-network-media-card')) {
          video.remove();
        }
      });
    }

    if (isDigitalPaymentsProject && !frameDocument.getElementById('digital-payments-video-style')) {
      const style = frameDocument.createElement('style');
      style.id = 'digital-payments-video-style';
      style.textContent = `
        [data-framer-name="Heading + Paragraph"] h1,
        [data-framer-name="Heading + Paragraph"] h2,
        [data-framer-name="Heading + Paragraph"] .framer-text {
          max-width: 100% !important;
          overflow-wrap: anywhere !important;
        }

        html,
        body {
          max-width: 100% !important;
          overflow-x: hidden !important;
        }

        [data-framer-name="Heading + Paragraph"],
        [data-framer-name="Heading + Paragraph"] > * {
          max-width: 100% !important;
          min-width: 0 !important;
        }

        [data-framer-name="Heading + Paragraph"] h1 {
          width: 100% !important;
          max-width: calc(100vw - 48px) !important;
          font-size: clamp(30px, 4.2vw, 56px) !important;
          line-height: 1.05em !important;
          letter-spacing: 0 !important;
        }

        [data-framer-name="Heading + Paragraph"] h1.framer-text {
          max-width: calc(100vw - 48px) !important;
        }

        @media (max-width: 1199.98px) {
          [data-framer-name="Heading + Paragraph"] h1 {
            font-size: clamp(28px, 5.5vw, 44px) !important;
          }
        }

        @media (max-width: 809.98px) {
          [data-framer-name="Heading + Paragraph"] h1 {
            font-size: clamp(24px, 8vw, 32px) !important;
            line-height: 1.08em !important;
          }
        }

        .digital-payments-video-card {
          width: 100%;
          aspect-ratio: 16 / 9;
          border-radius: 12px;
          overflow: hidden;
          background: #1a1a1a;
          position: relative;
        }

        .digital-payments-video-card video {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }
      `;
      frameDocument.head.append(style);
    }

    if (isDigitalPaymentsProject && !frameDocument.querySelector('.digital-payments-video-card')) {
      const article = frameDocument.querySelector('[data-framer-name="Heading + Paragraph"]');
      const heading = article?.firstElementChild;

      if (article && heading) {
        const card = frameDocument.createElement('div');
        card.className = 'digital-payments-video-card';

        const video = frameDocument.createElement('video');
        video.autoplay = true;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.setAttribute('aria-label', 'Digital payments project mockup');

        const localSource = frameDocument.createElement('source');
        localSource.src = DIGITAL_PAYMENTS_VIDEO;
        localSource.type = 'video/mp4';

        const fallbackSource = frameDocument.createElement('source');
        fallbackSource.src = DIGITAL_PAYMENTS_VIDEO_FALLBACK;
        fallbackSource.type = 'video/mp4';

        video.append(localSource, fallbackSource);
        card.append(video);
        heading.insertAdjacentElement('afterend', card);
      }
    }

    if (isDigitalPaymentsProject) {
      const video = frameDocument.querySelector('.digital-payments-video-card video');
      if (video) {
        video.poster = '/assets/digital-payments-thumbnail-optimized.jpg';
        video.preload = 'metadata';
      }
    }

    tunePrivateCaseSuggestions(frameDocument, currentPrivateProjectId, openPrivateCaseStudy);
    ensurePrivateMobileMenu(frameDocument);
    restorePrivateRuntimePresentation(frameDocument);
  }

  if (shouldScrollToContact) {
    window.requestAnimationFrame(() => {
      const contactSection = [...frameDocument.querySelectorAll('section')].find((section) => {
        return section.textContent?.includes("Let's Talk!");
      });

      contactSection?.scrollIntoView({ block: 'start' });
    });
  }

  if (shouldAlignHomeTalk) {
    updateHomeLocation(frameDocument);
    alignHomeTalkText(frameDocument);
  }

  if (shouldExpandHomeProjects) {
    ensureHomeProjectGrid(frameDocument);
  }

  if (shouldTunePrivateIndex && openPrivateCaseStudy) {
    tunePrivateProjectsIndex(frameDocument, openPrivateCaseStudy);
    ensurePrivateIndexBackButton(frameDocument);
    ensurePrivateMobileMenu(frameDocument);
    restorePrivateRuntimePresentation(frameDocument);
  }

  updateFramedByHarshProjectLabel(frameDocument);
  updatePrivateProjectThumbnail(frameDocument);
  stabilizeCompactProjectCards(frameDocument);

  const talkSections = [...frameDocument.querySelectorAll('section, a, div')].filter((element) => {
    return /Let's (Talk|Connect)!/i.test(element.textContent || '');
  });

  for (const element of talkSections) {
    element.style.setProperty('overflow', 'visible', 'important');
    element.style.setProperty('max-width', '100%', 'important');
  }

  for (const svg of frameDocument.querySelectorAll('svg')) {
    if (/Let's (Talk|Connect)!/i.test(svg.textContent || '')) {
      svg.style.setProperty('max-width', '100%', 'important');
      svg.style.setProperty('overflow', 'visible', 'important');
    }
  }
}

function tuneFramerFrameWhenReady(
  frame,
  shouldFixPrivateLayout,
  shouldScrollToContact,
  shouldAlignHomeTalk,
  shouldExpandHomeProjects = false,
  shouldTunePrivateIndex = false,
  openPrivateCaseStudy = null,
  currentPrivateProjectId = null,
  onFirstTune = null
) {
  const tuneKey = [
    shouldFixPrivateLayout,
    shouldScrollToContact,
    shouldAlignHomeTalk,
    shouldExpandHomeProjects,
    shouldTunePrivateIndex,
    currentPrivateProjectId || ''
  ].join(':');
  if (frame.__portfolioTuneKey === tuneKey) {
    return;
  }
  frame.__portfolioTuneKey = tuneKey;

  let attempts = 0;
  let readinessAttempts = 0;
  let initialDocument = null;
  let didNotify = false;
  let lastPublicElementCount = -1;
  let stablePublicChecks = 0;

  function tune() {
    if (!frame.isConnected) {
      return;
    }

    const frameDocument = frame.contentDocument;
    const frameRoot = frameDocument?.querySelector('[data-framer-root]');
    const isPrivateFrame = shouldFixPrivateLayout || shouldTunePrivateIndex;
    let publicHydrationReady = isPrivateFrame;

    if (frameDocument?.body && frameRoot && !isPrivateFrame) {
      const main = frameDocument.querySelector('#main');
      const hasReactContainer = main && Object.keys(main).some((key) => key.startsWith('__reactContainer$'));
      const hasReactFiber = Object.keys(frameRoot).some((key) => key.startsWith('__reactFiber$'));
      const elementCount = frameRoot.querySelectorAll('*').length;

      if (hasReactContainer && hasReactFiber && elementCount === lastPublicElementCount) {
        stablePublicChecks += 1;
      } else {
        stablePublicChecks = 0;
      }
      lastPublicElementCount = elementCount;
      publicHydrationReady = stablePublicChecks >= 2 || readinessAttempts >= 60;
    }

    const frameReady = frameDocument?.body && frameRoot && publicHydrationReady;
    if (!frameReady) {
      readinessAttempts += 1;
      if (readinessAttempts < 200) {
        window.setTimeout(tune, 50);
      }
      return;
    }

    if (!initialDocument) {
      initialDocument = frameDocument;
    } else if (frameDocument !== initialDocument) {
      return;
    }

    attempts += 1;
    tuneFramerFrame(
      frame,
      shouldFixPrivateLayout,
      shouldScrollToContact,
      shouldAlignHomeTalk,
      shouldExpandHomeProjects,
      shouldTunePrivateIndex,
      openPrivateCaseStudy,
      currentPrivateProjectId
    );

    if (!didNotify) {
      didNotify = true;
      onFirstTune?.();
    }

    if (attempts < 30) {
      window.setTimeout(tune, 500);
    }
  }

  window.setTimeout(tune, 0);
}

function App() {
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [hasPrivateAccess, setHasPrivateAccess] = React.useState(false);
  const [privateDocuments, setPrivateDocuments] = React.useState({});
  const [privateIndexHtml, setPrivateIndexHtml] = React.useState('');
  const [isUnlocking, setIsUnlocking] = React.useState(false);
  const [isProjectTransitioning, setIsProjectTransitioning] = React.useState(false);
  const [path, setPath] = React.useState(currentPath);
  const requestSequence = React.useRef(0);
  const privateProjectPage = isPrivateProjectPath(path);
  const privateCaseProject = privateProjectByCasePath(path);
  const privateCaseStudyPage = isPrivateCaseStudyPath(path);
  const privateProjectLocked = privateProjectPage && !hasPrivateAccess;
  const contactPage = path === '/contact';
  const homePage = path === '/' || contactPage;
  const matchingPrivateDocument = privateCaseProject ? privateDocuments[privateCaseProject.id] : null;

  const lockPrivateAccess = React.useCallback(() => {
    requestSequence.current += 1;
    setPassword('');
    setError('');
    setHasPrivateAccess(false);
    setPrivateDocuments({});
    setPrivateIndexHtml('');
    setIsUnlocking(false);
    setIsProjectTransitioning(false);
  }, []);

  const navigateTo = React.useCallback((nextValue, options = {}) => {
    const nextPath = normalizeAppPath(nextValue);
    const currentBrowserPath = window.location.pathname.replace(/\/+$/, '') || '/';

    if (!isPrivateProjectPath(nextPath)) {
      lockPrivateAccess();
    }

    if (currentBrowserPath !== nextPath) {
      window.history[options.replace ? 'replaceState' : 'pushState']({}, '', nextPath);
    }

    setPath(nextPath);
  }, [lockPrivateAccess]);

  React.useEffect(() => {
    const normalizedInitialPath = currentPath();
    const browserPath = window.location.pathname.replace(/\/+$/, '') || '/';
    if (browserPath !== normalizedInitialPath) {
      window.history.replaceState({}, '', normalizedInitialPath);
    }

    const handlePopState = () => {
      const nextPath = currentPath();
      if (isPrivateProjectPath(nextPath)) {
        setIsProjectTransitioning(true);
      } else {
        lockPrivateAccess();
      }
      setPath(nextPath);
    };
    const handleFrameNavigation = (event) => {
      const isCurrentFrame = [...document.querySelectorAll('iframe')].some((frame) => {
        return frame.contentWindow === event.source;
      });
      const isTrustedOrigin = event.origin === window.location.origin || event.origin === 'null';
      if (!isCurrentFrame || !isTrustedOrigin || event.data?.type !== 'portfolio:navigate') {
        return;
      }

      const nextPath = resolveInternalRoute(event.data.href, path);
      if (nextPath) {
        navigateTo(nextPath);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('message', handleFrameNavigation);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('message', handleFrameNavigation);
    };
  }, [lockPrivateAccess, navigateTo, path]);

  async function requestPrivateCaseStudyHtml(projectId = PRIVATE_PROJECTS[0].id) {
    const result = await fetch('/api/private-project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password, project: projectId })
    });

    if (result.status === 401) {
      throw new Error('Incorrect password');
    }

    if (!result.ok) {
      throw new Error('Unable to load private project');
    }

    return result.text();
  }

  async function openPrivateCaseStudy(projectId = PRIVATE_PROJECTS[0].id) {
    const project = privateProjectById(projectId);
    if (!project) {
      setError('Unable to open project.');
      return;
    }

    const requestId = ++requestSequence.current;
    setIsUnlocking(true);
    setIsProjectTransitioning(true);
    setError('');

    try {
      const html = await requestPrivateCaseStudyHtml(project.id);
      if (requestId !== requestSequence.current) {
        return;
      }

      setPrivateDocuments((documents) => ({
        ...documents,
        [project.id]: { projectId: project.id, html }
      }));
      setHasPrivateAccess(true);
      navigateTo(project.casePath);
    } catch {
      if (requestId !== requestSequence.current) {
        return;
      }

      setError('Unable to open project. Please enter the password again.');
      setHasPrivateAccess(false);
      setPrivateDocuments({});
      setIsProjectTransitioning(false);
    } finally {
      if (requestId === requestSequence.current) {
        setIsUnlocking(false);
      }
    }
  }

  async function unlockPrivateProject(event) {
    event.preventDefault();
    setIsUnlocking(true);
    setIsProjectTransitioning(true);
    setError('');

    try {
      if (privateCaseStudyPage) {
        if (!privateCaseProject) {
          throw new Error('Unknown private project');
        }

        const [html, indexHtml] = await Promise.all([
          requestPrivateCaseStudyHtml(privateCaseProject.id),
          fetchPrivateIndexHtml()
        ]);
        setPrivateDocuments((documents) => ({
          ...documents,
          [privateCaseProject.id]: { projectId: privateCaseProject.id, html }
        }));
        setPrivateIndexHtml(indexHtml);
      } else {
        await requestPrivateCaseStudyHtml(PRIVATE_PROJECTS[0].id);
        setPrivateIndexHtml(await fetchPrivateIndexHtml());
      }

      setHasPrivateAccess(true);
      setError('');
    } catch (unlockError) {
      setError(unlockError.message === 'Incorrect password' ? 'Incorrect password' : 'Unable to unlock project. Please try again.');
      setIsProjectTransitioning(false);
    } finally {
      setIsUnlocking(false);
    }
  }

  const finishPrivateFrameTransition = React.useCallback((frame) => {
    const frameDocument = frame.contentDocument;
    const frameWindow = frameDocument?.defaultView;
    if (!frameDocument || !frameWindow) {
      setIsProjectTransitioning(false);
      return;
    }

    const startedAt = window.performance.now();
    const waitForVisibleImages = () => {
      if (!frame.isConnected || frame.contentDocument !== frameDocument) {
        return;
      }

      const visibleImages = [...frameDocument.images].filter((image) => {
        const bounds = image.getBoundingClientRect();
        const styles = frameWindow.getComputedStyle(image);
        return bounds.width > 0
          && bounds.height > 0
          && styles.display !== 'none'
          && styles.visibility !== 'hidden';
      });
      const imagesReady = visibleImages.every((image) => {
        return image.complete && image.naturalWidth > 0;
      });
      const timedOut = window.performance.now() - startedAt >= 5000;

      if (imagesReady || timedOut) {
        window.requestAnimationFrame(() => setIsProjectTransitioning(false));
        return;
      }

      window.setTimeout(waitForVisibleImages, 100);
    };

    waitForVisibleImages();
  }, []);

  return (
    <>
      {privateProjectLocked ? (
        <div className="framer-frame framer-frame--locked-placeholder" aria-hidden="true" />
      ) : privateProjectPage && hasPrivateAccess && privateCaseStudyPage && matchingPrivateDocument ? (
        <iframe
          key={`${privateCaseProject.id}-private`}
          className="framer-frame"
          title="Framed by Harsh private project"
          srcDoc={matchingPrivateDocument.html}
          ref={(frame) => frame && tuneFramerFrameWhenReady(frame, true, false, false, false, false, openPrivateCaseStudy, privateCaseProject?.id, () => finishPrivateFrameTransition(frame))}
          onLoad={(event) => tuneFramerFrameWhenReady(event.currentTarget, true, false, false, false, false, openPrivateCaseStudy, privateCaseProject?.id, () => finishPrivateFrameTransition(event.currentTarget))}
        />
      ) : privateProjectPage && hasPrivateAccess && privateIndexHtml ? (
        <iframe
          key="private-index"
          className="framer-frame"
          title="Framed by Harsh private projects"
          srcDoc={privateIndexHtml}
          ref={(frame) => frame && tuneFramerFrameWhenReady(frame, false, false, false, false, true, openPrivateCaseStudy, null, () => finishPrivateFrameTransition(frame))}
          onLoad={(event) => tuneFramerFrameWhenReady(event.currentTarget, false, false, false, false, true, openPrivateCaseStudy, null, () => finishPrivateFrameTransition(event.currentTarget))}
        />
      ) : privateProjectPage && hasPrivateAccess ? (
        <div className="framer-frame framer-frame--locked-placeholder" aria-hidden="true" />
      ) : (
        <iframe
          key={path}
          className="framer-frame"
          title="Framed by Harsh clone"
          src={currentFrame(path)}
          onLoad={(event) => tuneFramerFrameWhenReady(event.currentTarget, false, contactPage, homePage, path === '/')}
        />
      )}

      {privateProjectPage && hasPrivateAccess && isProjectTransitioning ? (
        <div className="private-transition" role="status" aria-label="Loading private project">
          <span className="private-transition__bar" />
        </div>
      ) : null}

      {privateProjectLocked ? (
        <div className="private-gate" role="dialog" aria-modal="true" aria-labelledby="private-gate-title">
          <form className="private-gate__panel" onSubmit={unlockPrivateProject}>
            <div className="private-gate__status">
              <span className="private-gate__dot" aria-hidden="true" />
              Private Case Studies
            </div>
            <h1 id="private-gate-title">Password required</h1>
            <p>Enter the access password to view this project.</p>
            <label className="private-gate__label" htmlFor="private-project-password">
              Password
            </label>
            <input
              id="private-project-password"
              className="private-gate__input"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError('');
              }}
              autoComplete="current-password"
              autoFocus
            />
            {error ? <p className="private-gate__error">{error}</p> : null}
            <button className="private-gate__button" type="submit">
              <LockKeyhole size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{isUnlocking ? 'Unlocking...' : 'Unlock Project'}</span>
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
