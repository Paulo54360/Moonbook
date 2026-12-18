const PATHS = {
  home: 'M4 11l8-7 8 7v9H4z',
  write: 'M5 20l1-4L17 5l3 3L9 19z',
  sheets: 'M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20a7 7 0 0 1 14 0',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  plots: 'M4 7h16M4 12h10M4 17h13',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  back: 'M15 5l-7 7 7 7',
  note: 'M5 4h14v12l-4 4H5zM15 20v-4h4',
  inbox: 'M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4',
  library: 'M5 4h4v16H5zM10 4h4v16h-4zM15.5 5l3.5-1 3 15-3.5 1z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  focus: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
  export: 'M12 3v12M7 8l5-5 5 5M5 15v5h14v-5',
  import: 'M12 15V3M7 10l5 5 5-5M5 15v5h14v-5',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  pin: 'M12 3l6 6-6 12-6-12z',
  web: 'M12 5a2 2 0 1 0 0 .1zM5 18a2 2 0 1 0 0 .1zM19 18a2 2 0 1 0 0 .1zM12 7l-6 9M12 7l6 9M7 18h10',
  list: 'M4 6h16M4 12h16M4 18h16',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
  brush: 'M14 4l6 6-9 9H5v-6zM12 6l6 6',
  select: 'M5 3l14 7-6 2-2 6z',
  fill: 'M4 12l7-7 7 7-7 7zM19 15c1 2 2 3 2 4a2 2 0 0 1-4 0c0-1 1-2 2-4z',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  ruler: 'M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2',
  sculpt: 'M3 19l6-10 4 6 3-4 5 8zM12 3v4M10 5l2-2 2 2',
  eraser: 'M8 20h12M5 16l9-11 6 5-9 11H8z',
  stamp: 'M12 3l8 16H4z',
  path: 'M4 18c4 0 4-12 8-12s4 12 8 12',
  label: 'M5 6h14M12 6v13',
  region: 'M5 7l7-3 7 4-1 9-8 3-6-6z',
  hand: 'M8 11V5a1.5 1.5 0 0 1 3 0v6M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6H10a5 5 0 0 1-4.3-2.5L3.5 13a1.5 1.5 0 0 1 2.6-1.5L8 14',
  history: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2',
  user: 'M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20a7 7 0 0 1 14 0',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
