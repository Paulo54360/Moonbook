export function Logo({ compact = false }: { compact?: boolean }) {
  const size = compact ? 26 : 40;
  return (
    <span className={compact ? 'logo logo--compact' : 'logo'}>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <path d="M8 4h24v32l-12-9L8 36z" />
        <path d="M14 12h12M14 18h12" />
      </svg>
      <b>MOONBOOK</b>
    </span>
  );
}
