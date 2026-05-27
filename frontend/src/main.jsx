import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(255, 255, 255, 0.42)',
            color: '#122033',
            border: '1px solid rgba(255, 255, 255, 0.48)',
            borderRadius: '20px',
            fontFamily: "'Inter', sans-serif",
            fontWeight: '700',
            boxShadow: '0 22px 48px rgba(31, 51, 84, 0.16)',
            backdropFilter: 'blur(24px)',
          },
          success: {
            iconTheme: { primary: '#20b486', secondary: '#ffffff' },
          },
          error: {
            iconTheme: { primary: '#ff7f94', secondary: '#ffffff' },
          }
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
)
