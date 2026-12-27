import { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import brandLogo from "@/assets/brand-logo.png";
import { 
  useSiteContent, 
  BrandingContent, 
  defaultBrandingContent,
  LoadingPageContent,
  defaultLoadingPageContent
} from "@/hooks/useSiteContent";

export const PageLoader = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();
  const { resolvedTheme } = useTheme();
  const { data: branding } = useSiteContent<BrandingContent>('branding');
  const { data: loadingSettings } = useSiteContent<LoadingPageContent>('loading-page');
  
  // Track previous path to prevent double-render on same route
  const prevPathRef = useRef<string | null>(null);
  const isInitialMount = useRef(true);
  
  const siteName = branding?.siteName || defaultBrandingContent.siteName;
  const settings = loadingSettings || defaultLoadingPageContent;
  const isDark = resolvedTheme === 'dark';
  
  // Determine which logo to show based on settings and theme
  const getDisplayLogoUrl = () => {
    // If custom loading logo is enabled, use it (no theme variant for custom loading logo)
    if (settings.useCustomLogo && settings.customLogoUrl) {
      return settings.customLogoUrl;
    }

    // Otherwise use branding logo with theme awareness
    if (isDark && branding?.logoUrlDark) {
      return branding.logoUrlDark;
    }
    if (branding?.logoUrl) return branding.logoUrl;

    // Project default logo (bundled)
    return brandLogo;
  };

  const displayLogoUrl = getDisplayLogoUrl();

  // If loading screen is disabled in settings, make sure it never stays visible.
  useEffect(() => {
    if (!settings.enabled) {
      setIsLoading(false);
      setIsVisible(false);
    }
  }, [settings.enabled]);

  useEffect(() => {
    // Don't show loader if disabled
    if (!settings.enabled) return;

    // Skip if the path hasn't actually changed (prevents double render)
    if (!isInitialMount.current && prevPathRef.current === location.pathname) {
      return;
    }

    isInitialMount.current = false;
    prevPathRef.current = location.pathname;

    const duration = Number.isFinite(settings.duration) ? Number(settings.duration) : defaultLoadingPageContent.duration;

    // Show loader on initial load and route changes
    setIsLoading(true);
    setIsVisible(true);

    // Hide loader after configured duration
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, duration);

    // Remove from DOM after animation
    const hideTimer = window.setTimeout(() => {
      setIsVisible(false);
    }, duration + 200);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(hideTimer);
    };
    // Intentionally keyed only by pathname: site_content settings load async and
    // must not clear the hide timers mid-flight (that caused the loader to stick).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  if (!isVisible || !settings.enabled) return null;

  const getAnimationClass = () => {
    switch (settings.animationType) {
      case 'pulse':
        return 'animate-pulse-logo';
      case 'float':
        return 'animate-logo-float';
      case 'spin':
        return 'animate-logo-spin';
      default:
        return 'animate-pulse-logo';
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-300 ${
        isLoading ? "opacity-100" : "opacity-0"
      }`}
      style={{
        backgroundColor: settings.backgroundColor || 'hsl(var(--background))'
      }}
    >
      <div className="flex flex-col items-center gap-6">
        {/* Animated Logo */}
        {settings.showLogo && (
          <div className="relative flex items-center justify-center">
            {/* Orbit ring */}
            <div
              className="absolute rounded-full border-2 border-primary/20 border-t-primary/80 animate-logo-orbit"
              style={{ width: 'calc(100% + 34px)', height: 'calc(100% + 34px)' }}
              aria-hidden="true"
            />
            <div
              className="absolute rounded-full border border-primary/10 border-b-primary/50 animate-logo-orbit-reverse"
              style={{ width: 'calc(100% + 58px)', height: 'calc(100% + 58px)' }}
              aria-hidden="true"
            />

            <img
              src={displayLogoUrl || brandLogo}
              alt={siteName}
              className={`relative z-10 object-contain ${getAnimationClass()} ${
                settings.logoSize === 'small' ? 'h-10 sm:h-12 max-w-[120px]' :
                settings.logoSize === 'large' ? 'h-20 sm:h-28 max-w-[280px]' :
                settings.logoSize === 'xlarge' ? 'h-28 sm:h-36 max-w-[360px]' :
                'h-16 sm:h-20 max-w-[200px]'
              }`}
            />

            {/* Glow effect behind logo */}
            <div className="absolute inset-0 -z-0 blur-2xl opacity-60 pointer-events-none" aria-hidden="true">
              <div
                className="w-full h-full rounded-full animate-pulse-slow"
                style={{ backgroundColor: settings.glowColor || 'hsl(var(--primary) / 0.35)' }}
              />
            </div>
          </div>
        )}

        {/* Loading bar */}
        {settings.showLoadingBar && (
          <div className="w-32 sm:w-48 h-1 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full animate-loading-bar" />
          </div>
        )}

        {/* Loading text */}
        {settings.showLoadingText && (
          <p className="text-sm text-muted-foreground animate-pulse">
            {settings.loadingText}
          </p>
        )}
      </div>
    </div>
  );
};
