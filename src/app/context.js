import { createContext, useContext } from 'react'
export { langNames } from '../../shared/languages'
export const AppCtx = createContext({})
export const useApp = () => useContext(AppCtx)
