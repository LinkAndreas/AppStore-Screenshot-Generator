/**
 * The Storyframe mark: three frames of a storyboard, the middle one in focus. Same drawing as
 * public/favicon.svg and the mark in legal/render.ts.
 */
export const BrandMark = ({ size = 40, className }: { size?: number; className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="#9FD8EC" />
    <rect x="7" y="18" width="11" height="28" rx="2" fill="#fff" fillOpacity=".6" />
    <rect x="46" y="18" width="11" height="28" rx="2" fill="#fff" fillOpacity=".6" />
    <rect x="21" y="11" width="22" height="42" rx="3" fill="#fff" />
    <rect x="25" y="16" width="14" height="3.5" fill="#16191B" />
    <rect x="26" y="24" width="12" height="24" rx="2.5" fill="#16191B" />
  </svg>
);
