export function Logo({ compact = false }: { compact?: boolean }) {
  const size = compact ? 24 : 32;
  return (
    <span className={compact ? 'logo logo--compact' : 'logo'}>
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect x="3" y="3" width="26" height="26" rx="2" className="logo__frame" />
        <path d="M16 7.5a8.5 8.5 0 1 0 8.5 8.5A6.5 6.5 0 0 1 16 7.5Z" className="logo__crescent" />
        <circle cx="22.5" cy="9.5" r="1.6" className="logo__rubric" />
      </svg>
      <span className="logo__wordmark">{'Moonbook'}</span>
    </span>
  );
}
