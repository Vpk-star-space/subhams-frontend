import React, { useState, useEffect } from 'react';

const InstallPopup = () => {

  // INSTALL PROMPT STATE
  const [isInstallable, setIsInstallable] = useState(
    () => typeof window !== 'undefined' &&
      !!window.deferredInstallPrompt
  );

  // TEMPORARY BANNER VISIBILITY
  // No localStorage: dismissal resets after page refresh.
  const [isBannerVisible, setIsBannerVisible] = useState(true);

  // CHECK WHETHER APP IS ALREADY INSTALLED
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;

    const isStandalone = window.matchMedia(
      '(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)'
    ).matches;

    const isIOS = window.navigator.standalone === true;

    return isStandalone || isIOS;
  });


  useEffect(() => {

    // Check if install event arrived before component mounted
    if (window.deferredInstallPrompt) {
      setIsInstallable(true);
    }

    // INSTALL PROMPT AVAILABLE
    const handleReady = () => {
      setIsInstallable(true);
    };

    // APP SUCCESSFULLY INSTALLED
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setIsBannerVisible(false);
      window.deferredInstallPrompt = null;
    };

    window.addEventListener('pwa-installable', handleReady);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('pwa-installable', handleReady);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };

  }, []);


  // CLOSE BANNER TEMPORARILY
  const handleDismiss = () => {
    setIsBannerVisible(false);
  };


  // INSTALL APPLICATION
  const handleInstallClick = async () => {

    const promptEvent = window.deferredInstallPrompt;

    if (!promptEvent) return;

    try {

      await promptEvent.prompt();

      const { outcome } = await promptEvent.userChoice;

      // Prompt can only be used once
      window.deferredInstallPrompt = null;

      setIsInstallable(false);

      if (outcome === 'accepted') {
        setIsInstalled(true);
        setIsBannerVisible(false);
      }

    } catch (err) {
      console.error('Installation failed:', err);
    }
  };


  // SHARE APPLICATION
  const handleShare = async () => {

    if (navigator.share) {

      try {

        await navigator.share({
          title: 'Subhams PMMS',
          text: 'Check out the Subhams Personal Money Management System (PMMS). Secure architecture engineered for financial tracking.',
          url: window.location.origin,
        });

      } catch (err) {
        console.log('Share failed', err);
      }

    } else {

      alert(
        "Copy this link to share: " + window.location.origin
      );

    }
  };


  return (
    <>

      <style>
        {`
          @keyframes liquidGlow {
            0% {
              box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
            }
            70% {
              box-shadow: 0 0 0 15px rgba(16, 185, 129, 0);
            }
            100% {
              box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
            }
          }

          @keyframes iconFloat {
            0%, 100% {
              transform: translateY(0) scale(1);
            }
            50% {
              transform: translateY(-3px) scale(1.1);
            }
          }

          @keyframes bannerSlideDown {
            0% {
              transform: translateY(-100%);
              opacity: 0;
            }
            100% {
              transform: translateY(0);
              opacity: 1;
            }
          }
        `}
      </style>


      {/* LIQUID GLASS SHARE BUTTON */}

      <div
        style={{
          position: 'fixed',
          bottom: '95px',
          right: '25px',
          zIndex: 9997
        }}
      >

        <button
          onClick={handleShare}
          title="Share Subhams PMMS"
          style={{
            padding: '12px 20px',
            borderRadius: '30px',
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(16, 185, 129, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            color: '#0f172a',
            fontWeight: '700',
            fontSize: '14px',
            animation: 'liquidGlow 2.5s infinite',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)'
          }}
        >

          <span
            style={{
              fontSize: '18px',
              animation: 'iconFloat 2s infinite ease-in-out',
              display: 'inline-block'
            }}
          >
            ↗️
          </span>

        </button>

      </div>


      {/* PMMS INSTALL BANNER */}

      {isInstallable && !isInstalled && isBannerVisible && (

        <div
          style={{
            background: 'linear-gradient(90deg, #0f172a, #065f46)',
            color: 'white',
            padding: '12px 15px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            boxSizing: 'border-box',
            zIndex: 99999,
            boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
            animation: 'bannerSlideDown 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >

          {/* APP INFORMATION */}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >

            <span
              style={{
                fontSize: '28px',
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
              }}
            >
              💰
            </span>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column'
              }}
            >

              <span
                style={{
                  fontSize: '15px',
                  fontWeight: '900',
                  letterSpacing: '0.5px'
                }}
              >
                Install PMMS Vault
              </span>

              <span
                style={{
                  fontSize: '11px',
                  color: '#a7f3d0',
                  fontWeight: '600'
                }}
              >
                Secure • Fast • App Access
              </span>

            </div>

          </div>


          {/* INSTALL AND CLOSE BUTTONS */}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >

            {/* INSTALL BUTTON */}

            <button
              onClick={handleInstallClick}
              style={{
                background: 'linear-gradient(135deg, #facc15, #f59e0b)',
                color: '#713f12',
                border: 'none',
                padding: '8px 18px',
                borderRadius: '20px',
                fontWeight: '900',
                fontSize: '12px',
                cursor: 'pointer',
                boxShadow: '0 4px 10px rgba(245, 158, 11, 0.4)',
                transition: 'transform 0.2s',
                whiteSpace: 'nowrap'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              INSTALL APP
            </button>


            {/* CLOSE BUTTON */}

            <button
              onClick={handleDismiss}
              title="Not now"
              aria-label="Close install banner"
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.25)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                lineHeight: 1,
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              ×
            </button>

          </div>

        </div>

      )}

    </>
  );
};

export default InstallPopup;