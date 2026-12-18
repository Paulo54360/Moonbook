import { createContext, useContext } from 'react';
import { paletteOf, type MapPalette } from './mapPalette';

export const PaletteContext = createContext<MapPalette>(paletteOf(undefined));
export const usePalette = () => useContext(PaletteContext);
