import { createContext, useContext } from 'react';
export const ThemeContext=createContext(null);
export function useThemeMode(){const value=useContext(ThemeContext);if(!value)throw new Error('ThemeProvider requerido');return value;}
