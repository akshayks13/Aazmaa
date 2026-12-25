import { useState, useEffect } from 'react'
export const get = (name, def) => {
  try {
    return JSON.parse(localStorage.getItem('az:' + name)) ?? def
  } catch {
    return def
  }
}
export function useLocal(name, def) {
  const [v, set] = useState(() => get(name, def))
  useEffect(() => {
    try {
      localStorage.setItem('az:' + name, JSON.stringify(v))
    } catch {
      /* Browsers may block persistence in private mode. */
    }
  }, [v, name])
  return [v, set]
}
