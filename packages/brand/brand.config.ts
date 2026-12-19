// All values here are public. Never put secrets or private pilot identifiers in a public repo.
export const brand = {
  name: 'Upstate Aerial Ops',
  tagline: 'Commercial aerial documentation',
  area: 'Syracuse / Central NY',
  email: 'upstateaerialops@gmail.com',
  phone: '',
  paymentInstructions: 'Payment instructions to be confirmed with the provider.',
  part107Verified: false,
  certificate: '', // Optional public default. Prefer entering this locally.
  coiAvailable: false,
  showBallparkPricing: false,
  // Replace these illustrative per-visit ranges before enabling public pricing.
  priceRanges: ['$250–400','$400–700','$700–1,200'],
  travelRadiusMiles: 0, // zero means travel is confirmed by address
  gpsDisclaimer: 'Approximate camera GPS coordinates — visual reference only, not a property boundary determination',
  disclaimer: 'Visual documentation only — no professional inspection, certification, engineering opinion or property boundary determination.'
}
export const initials = brand.name.split(/\s+/).map(word => word[0]).join('').toUpperCase()
export const services = [
  'Roof, gutter & building envelope', 'Construction progress', 'Commercial lots & pavement',
  'Towers, silos & tall structures', 'Real estate & acreage', 'Agriculture & land scouting'
]
export const priorities = ['Informational','Monitor','Action Recommended'] as const
export const colors = ['#0EA5E9','#F59E0B','#EF4444']
