// Capture a sharing crop using the site's own photograph, wordmark and local fonts.
export async function renderCard(browser,url){
  const card=await browser.newPage({viewport:{width:1200,height:630}})
  await card.goto(url)
  await card.waitForSelector('.heroShot img')
  await card.addStyleTag({content:`
    header,main>section:not(.hero),footer,.area,.heroActions,.highlights,.target{display:none!important}
    .hero{height:630px}
    .hero .wrap{width:90%;height:100%}
    .heroText{padding:182px 0 0;width:58%}
    .heroText h1{font-size:68px;margin:24px 0}
    .heroText .lede{font-size:22px;line-height:1.45;max-width:435px}
    .heroText .wordmark{position:absolute;top:54px;left:0;font-size:28px}
    .wordmark svg{width:54px;height:43px}
    .heroText .spec{font-size:16px}
    .heroShot{width:85%;right:-5%}
    .heroScene:after{background:linear-gradient(90deg,#090f16 20%,#090f16d9 36%,#090f160f 76%)}
  `})
  await card.evaluate(async()=>{
    document.querySelector('.heroText').prepend(document.querySelector('.wordmark').cloneNode(true))
    document.querySelector('.lede').textContent='Roof photos, site overviews and construction progress reports.'
    await Promise.all([document.fonts.ready,document.querySelector('.heroShot img').decode()])
  })
  await card.screenshot({path:'review/og-card.png'})
  await card.close()
}
