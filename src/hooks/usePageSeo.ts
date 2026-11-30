import { useEffect } from 'react';

/**
 * SEO metadata configuration for each page of CoreLab.
 * Updates document.title and meta description on route changes
 * so that crawlers (including Googlebot with JS rendering) and
 * browser tab labels reflect the active section.
 */

interface PageSeoConfig {
  title: string;
  description: string;
  canonical: string;
}

const BASE_URL = 'https://corelab-simulator.vercel.app';

const PAGE_SEO: Record<string, PageSeoConfig> = {
  dashboard: {
    title: 'CoreLab -- Interactive CPU Simulator & Computer Organisation Platform',
    description:
      'Free interactive 8-bit CPU simulator and computer organisation learning platform. Visualize fetch-decode-execute cycle, Harvard datapath, ALU operations, write assembly programs, explore 3D chip models, and study processor micro-architecture.',
    canonical: `${BASE_URL}/`,
  },
  'basic-simulator': {
    title: 'Basic CPU Simulator -- Step-by-Step Datapath Execution | CoreLab',
    description:
      'Interactive 8-bit Harvard CPU simulator with animated datapath. Step through T-state micro-operations, observe fetch-decode-execute cycle, monitor registers, ALU flags, and memory buses in real time.',
    canonical: `${BASE_URL}/?page=basic-simulator`,
  },
  learn: {
    title: 'Learn Computer Organisation -- 57 Lessons & 3D Hardware Models | CoreLab',
    description:
      'Structured computer organisation curriculum with 6 modules covering digital logic, number systems, instruction set architecture, CPU datapath, memory hierarchy, and 5-stage RISC pipelining. Includes interactive circuit demos and 15 WebGL 3D chip models.',
    canonical: `${BASE_URL}/?page=learn`,
  },
  'advanced-simulator': {
    title: 'Advanced CPU Workstation -- Assembly IDE & Pipeline Debugger | CoreLab',
    description:
      'Freeform assembly language editor with real-time two-pass assembler, breakpoint debugging, 5-stage pipeline visualization, execution trace, 256-byte RAM hex editor, and architecture statistics. Write, assemble, and debug programs on an 8-bit Harvard CPU.',
    canonical: `${BASE_URL}/?page=advanced-simulator`,
  },
  'knowledge-check': {
    title: 'Knowledge Check -- Computer Organisation Assessment | CoreLab',
    description:
      '36 technical challenges covering CPU architecture, assembly language, register transfer level operations, pipeline hazards, and cache organization. Test your understanding with MCQs, assembly output prediction, and RTL tracing.',
    canonical: `${BASE_URL}/?page=knowledge-check`,
  },
};

/**
 * Custom hook that updates the document title, meta description,
 * canonical link, and Open Graph tags whenever the current page changes.
 */
export function usePageSeo(currentPage: string): void {
  useEffect(() => {
    const config = PAGE_SEO[currentPage] || PAGE_SEO.dashboard;

    // Update document title
    document.title = config.title;

    // Update meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', config.description);
    } else {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      metaDescription.setAttribute('content', config.description);
      document.head.appendChild(metaDescription);
    }

    // Update canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonicalLink) {
      canonicalLink.href = config.canonical;
    } else {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = config.canonical;
      document.head.appendChild(canonicalLink);
    }

    // Update Open Graph tags
    const ogUpdates: Record<string, string> = {
      'og:title': config.title,
      'og:description': config.description,
      'og:url': config.canonical,
    };

    for (const [property, content] of Object.entries(ogUpdates)) {
      let ogTag = document.querySelector(`meta[property="${property}"]`);
      if (ogTag) {
        ogTag.setAttribute('content', content);
      } else {
        ogTag = document.createElement('meta');
        ogTag.setAttribute('property', property);
        ogTag.setAttribute('content', content);
        document.head.appendChild(ogTag);
      }
    }

    // Update Twitter tags
    const twitterUpdates: Record<string, string> = {
      'twitter:title': config.title,
      'twitter:description': config.description,
    };

    for (const [name, content] of Object.entries(twitterUpdates)) {
      let twitterTag = document.querySelector(`meta[name="${name}"]`);
      if (twitterTag) {
        twitterTag.setAttribute('content', content);
      } else {
        twitterTag = document.createElement('meta');
        twitterTag.setAttribute('name', name);
        twitterTag.setAttribute('content', content);
        document.head.appendChild(twitterTag);
      }
    }
  }, [currentPage]);
}
