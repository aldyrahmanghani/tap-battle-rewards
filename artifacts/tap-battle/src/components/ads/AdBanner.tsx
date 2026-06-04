import { useEffect, useRef, useState } from "react";

interface AdBannerProps {
  slot?: string;
  className?: string;
  width?: string;
  height?: string;
}

export function AdBanner({ 
  slot = "your-ad-slot-id", 
  className = "",
  width = "320",
  height = "50"
}: AdBannerProps) {
  const adRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadAd = async () => {
      try {
        // Check if AdSense script is already loaded
        if (!document.querySelector('script[src*="pagead2.googlesyndication.com"]')) {
          const script = document.createElement("script");
          script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX";
          script.async = true;
          script.crossOrigin = "anonymous";
          
          script.onload = () => {
            if (isMounted) setIsLoaded(true);
          };
          
          script.onerror = () => {
            console.error("Failed to load AdSense script");
            if (isMounted) setHasError(true);
          };
          
          document.head.appendChild(script);
        } else {
          setIsLoaded(true);
        }

        // Initialize ad after script loads
        if (isMounted && adRef.current) {
          try {
            (window as any).adsbygoogle = (window as any).adsbygoogle || [];
            (window as any).adsbygoogle.push({});
          } catch (error) {
            console.error("Failed to initialize ad:", error);
            if (isMounted) setHasError(true);
          }
        }
      } catch (error) {
        console.error("Error loading ad:", error);
        if (isMounted) setHasError(true);
      }
    };

    loadAd();

    return () => {
      isMounted = false;
    };
  }, [slot]);

  if (hasError) {
    return null; // Don't show anything if ad fails to load
  }

  return (
    <div 
      ref={adRef}
      className={`ad-container ${className}`}
      style={{ 
        width: width === "auto" ? "100%" : `${width}px`,
        minHeight: `${height}px`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {!isLoaded && (
        <div 
          style={{ 
            width: "100%", 
            height: `${height}px`,
            backgroundColor: "#1a1a2e",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "8px",
          }}
        >
          <span style={{ color: "#666", fontSize: "12px" }}>Advertisement</span>
        </div>
      )}
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
