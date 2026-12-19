// Public sample only. Each detail is a crop of the same 1920 × 1200 WebP.
// Positions are percentages within each crop, shared by the website and PDF.
export const roofViews=[
  {
    name:'Roof overview',zone:'Main ridge',crop:[0,0,1920,1200],
    x:64,y:26,severity:0,
    note:'The main ridge runs across the front roof plane. A smaller roof section is visible behind it.'
  },
  {
    name:'Side wing detail',zone:'Roof-to-wall junction',crop:[148,285,880,550],
    x:49,y:48,severity:1,
    note:'Shadow covers part of the junction between the lower roof and wall. Compare it on the next visit.'
  },
  {
    name:'Front eave detail',zone:'Gutter termination',crop:[1118,510,768,480],
    x:86,y:66,severity:2,
    note:'The front gutter ends at the right corner. A closer view would help a contractor review the connection.'
  }
] as const
