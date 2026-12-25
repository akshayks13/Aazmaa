import { createContext, useContext } from 'react'
export const langNames = { en: 'English', hi: 'हिन्दी', kn: 'ಕನ್ನಡ' }
export const AppCtx = createContext({})
export const useApp = () => useContext(AppCtx)
