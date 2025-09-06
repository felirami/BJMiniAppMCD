/**
 * Utility function to check if the app is running as a Farcaster Mini App
 * @returns {boolean} True if running in a Mini App environment
 */
export function isMiniApp(): boolean {
  // Check if we're in a browser environment
  if (typeof window === 'undefined') {
    return false
  }

  // Check for Farcaster Mini App specific indicators
  // This checks for the presence of the Farcaster SDK and iframe context
  return (
    // Check if we're in an iframe (common for Mini Apps)
    window.self !== window.top ||
    // Check for Farcaster-specific user agent or other indicators
    navigator.userAgent.includes('Farcaster') ||
    // Check for Farcaster SDK availability
    typeof (window as any).farcaster !== 'undefined' ||
    // Check for postMessage communication (Mini Apps use this)
    window.parent !== window
  )
}
