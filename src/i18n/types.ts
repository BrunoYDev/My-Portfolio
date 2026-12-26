export type Locale = "en" | "pt" | "de";

export type ProjectCategory = "all" | "ai" | "gamedev" | "systems";

export type PillarId = "ai" | "gamedev" | "systems";

export interface ProjectSlide {
  src: string;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
  fit?: "cover" | "contain";
}

export interface ProjectItem {
  id: string;
  code: string;
  category: Exclude<ProjectCategory, "all">;
  year: string;
  featured?: boolean;
  isPrivateRepo?: boolean;
  githubUrl?: string;
  liveUrl?: string;
  stack: string[];
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  description: Record<Locale, string>;
  highlights: Record<Locale, string[]>;
  slides: ProjectSlide[];
}

export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    deck: string;
    projects: string;
    systems: string;
    dossier: string;
    transmit: string;
    sfxOn: string;
    sfxOff: string;
    menuLabel: string;
  };
  hero: {
    unitTag: string;
    statusOnline: string;
    greeting: string;
    name: string;
    primaryRole: string;
    rotatingRoles: string[];
    summary: string;
    ctaProjects: string;
    ctaDossier: string;
    ctaCv: string;
    crtLabel: string;
    crtHint: string;
    channels: {
      id: number;
      code: string;
      label: string;
    }[];
    telemetry: {
      locationLabel: string;
      locationValue: string;
      focusLabel: string;
      focusValue: string;
      uptimeLabel: string;
      uptimeValue: string;
    };
  };
  projects: {
    sectorCode: string;
    title: string;
    subtitle: string;
    filters: Record<ProjectCategory, string>;
    prevSlide: string;
    nextSlide: string;
    expandView: string;
    closeLightbox: string;
    viewSource: string;
    liveDemo: string;
    privateBadge: string;
    architectureLabel: string;
  };
  systems: {
    sectorCode: string;
    title: string;
    subtitle: string;
    gyroLabel: string;
    gyroHint: string;
    pillars: {
      id: PillarId;
      code: string;
      title: string;
      tagline: string;
      description: string;
      skills: string[];
    }[];
  };
  dossierPreview: {
    sectorCode: string;
    title: string;
    subtitle: string;
    bioParagraph1: string;
    bioParagraph2: string;
    readFull: string;
    scannerLabel: string;
    stats: {
      label: string;
      value: string;
    }[];
  };
  contact: {
    sectorCode: string;
    title: string;
    subtitle: string;
    tapeLabel: string;
    tapeStatus: string;
    directChannels: string;
    downloadCv: string;
    availability: string;
    copyEmail: string;
    copiedEmail: string;
  };
  about: {
    backToDeck: string;
    unitHeader: string;
    title: string;
    roleLine: string;
    statusTitle: string;
    statusBody: string;
    philosophyTitle: string;
    philosophyBody: string;
    aiTitle: string;
    aiBody: string;
    matrixTitle: string;
    matrixGroups: {
      title: string;
      items: string[];
    }[];
    logsTitle: string;
    logsBody: string;
    logsLinkLabel: string;
  };
  footer: {
    station: string;
    builtWith: string;
    rights: string;
  };
}
