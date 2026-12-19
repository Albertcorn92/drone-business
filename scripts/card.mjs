// Reuse the actual vector and type from the site, with a fixed social sharing crop.
export async function renderCard(browser,url){
  const card=await browser.newPage({viewport:{width:1200,height:630}})
  await card.goto(url)
  await card.waitForSelector('.airframe')
  await card.addStyleTag({content:`
    header,main>section:not(.hero),footer,.area,.heroText .flex,.telemetry{display:none!important}
    .hero{height:630px}
    .hero .wrap{width:90%;height:100%}
    .heroText{padding:175px 0 0;width:54%}
    .heroText h1{font-size:64px;line-height:1.02;margin:24px 0}
    .heroText .lede{font-size:23px;line-height:1.4;max-width:490px}
    .heroText .wordmark{position:absolute;top:54px;left:0;font-size:28px}
    .wordmark svg{width:54px;height:43px}
    .heroText .spec{font-size:17px}
    .airframe{width:56%;right:-4%;top:52%}
  `})
  await card.evaluate(async()=>{
    document.querySelector('.heroText').prepend(document.querySelector('.wordmark').cloneNode(true))
    document.querySelector('.lede').textContent='Roof imagery, site overviews and construction progress reports.'
    await document.fonts.ready
  })
  await card.screenshot({path:'review/og-card.png'})
  await card.close()
}
