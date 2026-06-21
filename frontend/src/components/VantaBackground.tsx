import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    VANTA: any;
    THREE: any;
  }
}

const VantaBackground = () => {
  const vantaRef = useRef<HTMLDivElement>(null);
  const vantaEffect = useRef<any>(null);

  useEffect(() => {
    // 1. Load Three.js if not present
    if (!document.getElementById('three-lib')) {
      const threeScript = document.createElement('script');
      threeScript.id = 'three-lib';
      threeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js';
      threeScript.async = true;
      document.body.appendChild(threeScript);
    }

    // 2. Load Vanta.js if not present
    if (!document.getElementById('vanta-lib')) {
      const vantaScript = document.createElement('script');
      vantaScript.id = 'vanta-lib';
      vantaScript.src = 'https://cdn.jsdelivr.net/npm/vanta@latest/dist/vanta.net.min.js';
      vantaScript.async = true;
      document.body.appendChild(vantaScript);
    }

    // 3. Poll until libraries are loaded and initialize
    const interval = setInterval(() => {
      // Check for both THREE and VANTA
      if (window.THREE && window.VANTA && window.VANTA.NET && vantaRef.current && !vantaEffect.current) {
        try {
          vantaEffect.current = window.VANTA.NET({
            el: vantaRef.current,
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            scaleMobile: 1.00,
            color: 0x4dff3f,        // Green color
            backgroundColor: 0x0,    // Black background
            maxDistance: 23.00,
            spacing: 16.00,
            points: 15.00,
            showDots: true,
            THREE: window.THREE // Explicitly pass THREE to Vanta just in case
          });
        } catch (error) {
          console.error("Vanta initialization failed:", error);
        }
        clearInterval(interval);
      }
    }, 100);

    // Cleanup function
    return () => {
      if (vantaEffect.current) {
        vantaEffect.current.destroy();
        vantaEffect.current = null;
      }
      clearInterval(interval);
    };
  }, []);

  return (
    <div
      ref={vantaRef}
      style={{
        position: 'fixed',
        width: '100%',
        height: '100%',
        top: 0,
        left: 0,
        zIndex: 0
      }}
    />
  );
};

export default VantaBackground;
