import { useState, useEffect } from 'react'
import { usePWA } from './usePWA'

export function PWAPrompt() {
  const { isInstallable, isInstalled, promptInstall, updateAvailable, updateApp } = usePWA()
  const [showInstallBanner, setShowInstallBanner] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Show install banner after 5 seconds if installable and not dismissed
    if (isInstallable && !isInstalled && !dismissed) {
      const timer = setTimeout(() => {
        setShowInstallBanner(true)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [isInstallable, isInstalled, dismissed])

  const handleInstall = async () => {
    await promptInstall()
    setShowInstallBanner(false)
  }

  const handleDismiss = () => {
    setShowInstallBanner(false)
    setDismissed(true)
    // Remember dismissal for 7 days
    localStorage.setItem('pwa-install-dismissed', Date.now().toString())
  }

  // Check if previously dismissed
  useEffect(() => {
    const dismissedTime = localStorage.getItem('pwa-install-dismissed')
    if (dismissedTime) {
      const daysSince = (Date.now() - parseInt(dismissedTime)) / (1000 * 60 * 60 * 24)
      if (daysSince < 7) {
        setDismissed(true)
      }
    }
  }, [])

  if (updateAvailable) {
    return (
      <div className="pwaUpdateBanner">
        <div className="pwaUpdateContent">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
          </svg>
          <div>
            <strong>Update Available</strong>
            <p>A new version of CampusConnect is ready</p>
          </div>
        </div>
        <button onClick={updateApp} className="pwaUpdateBtn">
          Update Now
        </button>
      </div>
    )
  }

  if (!showInstallBanner || isInstalled) {
    return null
  }

  return (
    <div className="pwaInstallBanner">
      <button className="pwaDismissBtn" onClick={handleDismiss} aria-label="Dismiss">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
      
      <div className="pwaInstallContent">
        <div className="pwaIcon">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M2 10L16 2L30 10L16 18Z" fill="#38bdf8"/>
            <path d="M3 17L16 24L29 17M3 23L16 30L29 23" stroke="white" strokeWidth="2.5" fill="none"/>
          </svg>
        </div>
        
        <div className="pwaInstallText">
          <strong>Install CampusConnect</strong>
          <p>Add to your home screen for quick access and offline support</p>
        </div>
      </div>
      
      <div className="pwaInstallActions">
        <button onClick={handleDismiss} className="pwaLaterBtn">
          Maybe Later
        </button>
        <button onClick={handleInstall} className="pwaInstallBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
          </svg>
          Install App
        </button>
      </div>
    </div>
  )
}
