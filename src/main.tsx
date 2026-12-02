import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { LazyMotion } from 'framer-motion'
import App from './App'

const loadMotionFeatures = () => import('./lib/motionFeatures').then(mod => mod.default)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={loadMotionFeatures} strict>
      <App />
    </LazyMotion>
  </StrictMode>
)
