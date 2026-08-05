import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { MyUserProvider } from './configs/MyUserContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MyUserProvider>  
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </MyUserProvider> 
  </StrictMode>,
)
