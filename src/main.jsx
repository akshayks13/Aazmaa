import { createRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import './styles/main.css'
import { App } from './app/App'
createRoot(document.getElementById('root')).render(<App />)
