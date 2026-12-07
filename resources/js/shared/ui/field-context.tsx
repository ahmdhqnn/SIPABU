import { createContext, useContext } from 'react';

export const FieldContext = createContext<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean; 'aria-required'?: boolean }>({});
export const useFieldAttributes = () => useContext(FieldContext);
