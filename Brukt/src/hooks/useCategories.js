import { createContext, useContext } from 'react';
export const CategoryContext=createContext(null);
export function useCategories(){const value=useContext(CategoryContext);if(!value)throw new Error('CategoryProvider requerido');return value;}
