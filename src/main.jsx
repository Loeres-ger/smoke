import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { listenForAppLinks } from '@/lib/nativeLinks'

listenForAppLinks()

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
