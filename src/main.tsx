import './style.css'
import { Theme } from '@astryxdesign/core/theme'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { defaultThemeSlug, themes } from './astryx-themes.ts'

createRoot(document.querySelector<HTMLDivElement>('#app')!).render(
  <StrictMode>
    <Theme theme={themes[defaultThemeSlug]} mode="dark">
      <App />
    </Theme>
  </StrictMode>,
)
