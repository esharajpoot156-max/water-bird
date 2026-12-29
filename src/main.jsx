// Entry point: loads React and puts the app on the page
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Router lets us have separate pages (Home, About, Services, Contact)
import { BrowserRouter } from 'react-router-dom'
// Main component and global styles
import App from './App.jsx'
import './index.css'

// Takes the folder name from vite.config.js and removes the last slash,
// so both /water-bird and /water-bird/ work
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

createRoot(document.getElementById('root')).render(
  // StrictMode shows extra warnings during development
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)