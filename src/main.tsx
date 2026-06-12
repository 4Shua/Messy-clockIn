import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { initTheme } from './themes/initTheme'
import './index.css'
import './themes/pixel-arcade.css'
import './themes/loopy.css'
import './themes/cyberpunk.css'
import './themes/2077.css'
import './themes/stardew.css'

initTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)