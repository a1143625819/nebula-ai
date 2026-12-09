import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 20, children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconSparkles = (p: IconProps) => (
  <Base {...p}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" /><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" /></Base>
);
export const IconBrain = (p: IconProps) => (
  <Base {...p}><path d="M9.5 3A2.5 2.5 0 007 5.5v.2A3 3 0 005 8.5c0 1 .5 1.9 1.3 2.4A3 3 0 007 16v.5A2.5 2.5 0 009.5 19c1 0 1.9-.6 2.5-1.5V5c-.6-.9-1.5-2-2.5-2z" /><path d="M14.5 3A2.5 2.5 0 0117 5.5v.2a3 3 0 012 2.8c0 1-.5 1.9-1.3 2.4A3 3 0 0117 16v.5a2.5 2.5 0 01-2.5 2.5c-1 0-1.9-.6-2.5-1.5" /></Base>
);
export const IconOpenAI = (p: IconProps) => (
  <Base {...p}><path d="M12 2l2.4 7.4L22 12l-7.6 2.6L12 22l-2.4-7.4L2 12l7.6-2.6L12 2z" /></Base>
);
export const IconZhipu = (p: IconProps) => (
  <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M8 12h8M12 8v8" /></Base>
);
export const IconQwen = (p: IconProps) => (
  <Base {...p}><path d="M4 12a8 8 0 0116 0" /><path d="M7 15a5 5 0 0110 0" /><circle cx="12" cy="18" r="1" /></Base>
);
export const IconMoon = (p: IconProps) => (
  <Base {...p}><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 108.5 10.5z" /></Base>
);
export const IconBolt = (p: IconProps) => (
  <Base {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" /></Base>
);
export const IconPlus = (p: IconProps) => (<Base {...p}><path d="M12 5v14M5 12h14" /></Base>);
export const IconSend = (p: IconProps) => (<Base {...p}><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></Base>);
export const IconStop = (p: IconProps) => (<Base {...p}><rect x="6" y="6" width="12" height="12" rx="2" /></Base>);
export const IconSettings = (p: IconProps) => (<Base {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.34 1.88l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.88-.34 1.7 1.7 0 00-1 1.56V21a2 2 0 01-4 0v-.09a1.7 1.7 0 00-1.1-1.56 1.7 1.7 0 00-1.88.34l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.7 1.7 0 004.6 15a1.7 1.7 0 00-1.56-1H3a2 2 0 010-4h.09A1.7 1.7 0 004.6 9a1.7 1.7 0 00-.34-1.88l-.06-.06a2 2 0 012.83-2.83l.06.06A1.7 1.7 0 009 4.6a1.7 1.7 0 001-1.56V3a2 2 0 014 0v.09a1.7 1.7 0 001 1.56 1.7 1.7 0 001.88-.34l.06-.06a2 2 0 012.83 2.83l-.06.06A1.7 1.7 0 0019.4 9v0a1.7 1.7 0 001.56 1H21a2 2 0 010 4h-.09a1.7 1.7 0 00-1.51 1z" /></Base>);
export const IconTrash = (p: IconProps) => (<Base {...p}><path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /></Base>);
export const IconCopy = (p: IconProps) => (<Base {...p}><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></Base>);
export const IconCheck = (p: IconProps) => (<Base {...p}><path d="M20 6L9 17l-5-5" /></Base>);
export const IconChevronDown = (p: IconProps) => (<Base {...p}><path d="M6 9l6 6 6-6" /></Base>);
export const IconSun = (p: IconProps) => (<Base {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Base>);
export const IconMenu = (p: IconProps) => (<Base {...p}><path d="M3 12h18M3 6h18M3 18h18" /></Base>);
export const IconClose = (p: IconProps) => (<Base {...p}><path d="M18 6L6 18M6 6l12 12" /></Base>);
export const IconRefresh = (p: IconProps) => (<Base {...p}><path d="M3 12a9 9 0 0115.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 01-15.5 6.2L3 16M3 21v-5h5" /></Base>);
export const IconPin = (p: IconProps) => (<Base {...p}><path d="M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3-1-6z" /></Base>);
export const IconExternal = (p: IconProps) => (<Base {...p}><path d="M15 3h6v6M10 14L21 3M21 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h5" /></Base>);
export const IconCode = (p: IconProps) => (<Base {...p}><path d="M16 18l6-6-6-6M8 6l-6 6 6 6" /></Base>);
export const IconGlobe = (p: IconProps) => (<Base {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" /></Base>);
export const IconLayers = (p: IconProps) => (<Base {...p}><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></Base>);
export const IconShield = (p: IconProps) => (<Base {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></Base>);
export const IconClock = (p: IconProps) => (<Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Base>);
export const IconDownload = (p: IconProps) => (<Base {...p}><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" /></Base>);
export const IconEdit = (p: IconProps) => (<Base {...p}><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></Base>);

export const MODEL_ICONS: Record<string, (p: IconProps) => React.ReactElement> = {
  sparkles: IconSparkles,
  brain: IconBrain,
  openai: IconOpenAI,
  zhipu: IconZhipu,
  qwen: IconQwen,
  moon: IconMoon,
  bolt: IconBolt,
};
