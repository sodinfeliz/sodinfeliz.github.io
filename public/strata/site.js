const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-width:700px), (max-aspect-ratio:3/4)')
function svgPath(container) {
  const path = document.createElementNS('http://www.w3.org/2000/svg','path')
  container.append(path)
  return path
}

// Eleven strokes, interpolated between the two outer curves as in the posters.
function drawRibbon(svg, from, to) {
  svg.replaceChildren()
  for (let i=0; i<=10; i++) {
    const path = svgPath(svg)
    const [x, y, ...points] = from.map((v,j)=> v + (to[j]-v)*i/10)
    path.setAttribute('d', 'M'+x+' '+y+' C'+points.join(' '))
    path.setAttribute('stroke-width', .85 + .16*i)
  }
}
function layout() {
  const cover = $('.cover .ribbon')
  const story = $('#stories .ribbon')
  if (portrait.matches) {
    drawRibbon(cover, [-10,464,410,360,790,346,1110,408,1260,437,1410,454,1510,440],
      [-10,373,440,384,730,425,1120,411,1270,412,1360,389,1510,371])
    drawRibbon(story, [-10,570,660,499,865,771,1510,588],[-10,639,720,540,988,712,1510,603])
  } else {
    drawRibbon(cover, [-10,605,401,605,473,816,822,816,1170,816,1166,372,1460,336],
      [-10,777,277,627,584,713,787,713,1100,713,1190,375,1460,560])
    drawRibbon(story, [-10,610,215,680,276,304,437,304,575,304,487,1030,1460,807],
      [-10,525,232,668,281,442,456,442,605,442,425,929,1460,762])
  }
}
layout()
portrait.addEventListener('change',layout)
function parallax() {
  if (scrollY > innerHeight * 2) return
  $('.sun').style.setProperty('--dy',reduce.matches ? '0px' : scrollY*.16+'px')
}
addEventListener('scroll',parallax,{passive:true})
reduce.addEventListener('change',parallax)

const stories = $$('#stories article')
const plates = $$('.plate')
let current = 0
function step(delta) {
  current = (current + stories.length + delta) % stories.length
  stories.forEach((article,i) => {
    article.hidden = plates[i].hidden = i !== current
  })
  $('.pager b').textContent = String(current+1).padStart(2,'0')
  if (!reduce.matches) {
    for (const node of [stories[current],plates[current]]) {
      node.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],
        {duration:340,easing:'cubic-bezier(.22,.61,.36,1)'})
    }
  }
}
$$('.pager button').forEach((button,i) => button.onclick = () => step(i ? 1 : -1))
let start
$('.art').addEventListener('touchstart',e=>start=e.touches[0],{passive:true})
$('.art').addEventListener('touchend',e=>{
  if(!start) return
  const end = e.changedTouches[0]
  const dx = end.clientX-start.clientX
  if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)) step(dx<0 ? 1 : -1)
  start = null
})

// President results from the same 22 county geometries and margin steps as the app.
const ramps = {
  國民黨:['CEDAFA','A6BCF5','7A97E9','4F6FD5','2C47B7'],
  民進黨:['C7E4C7','99CE9A','66B069','2F8D39','006915'],
  無黨籍:['DDDAD5','C8C4BC','AEAAA1','928E85','76726A']
}
const colors = {國民黨:'000094',民進黨:'009B00',無黨籍:'8E8E88',民眾黨:'23C9C9',親民黨:'FF6310',新黨:'FFDA00'}
const select = $('select')
let yearIndex = 7
const buttons = areas[0].elections.map((_,i)=>{
  const button = document.createElement('button')
  button.textContent = 1996 + i*4
  button.onclick = () => { yearIndex = i; render() }
  $('.years').append(button)
  return button
})
// Keep outlines above every county without changing the order of the hit targets.
const hoverOutline = $('#hover-outline')
const selectionOutline = $('#selection-outline')
const paths = areas.map(({name,d},i)=>{
  select.add(new Option(name,i))
  if (!i) return
  const path = svgPath($('#counties'))
  path.setAttribute('d',d)
  const title = document.createElementNS(path.namespaceURI,'title')
  path.append(title)
  path.onpointerenter = event => {
    if (event.pointerType !== 'touch') hoverOutline.setAttribute('d',d)
  }
  path.onpointerleave = () => hoverOutline.removeAttribute('d')
  path.onclick = () => { select.value = i; render() }
  return path
})
const sum = rows => rows.reduce((total,row)=>total+row[2],0)
function render() {
  const selected = Number(select.value)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===yearIndex)))
  paths.forEach((path,i)=>{
    if (!path) return
    const rows = areas[i].elections[yearIndex]
    const [name,party,votes] = rows[0]
    const margin = (votes-rows[1][2])/sum(rows)
    const bin = [.05,.1,.2,.3].filter(x=>x<=margin).length
    path.setAttribute('fill','#'+ramps[party][bin])
    path.firstChild.textContent = areas[i].name+'・'+name+'領先 '+(margin*100).toFixed(1)+' 個百分點'
  })
  selectionOutline.setAttribute('d',areas[selected].d)
  const rows = areas[selected].elections[yearIndex]
  $('.location span').textContent = buttons[yearIndex].textContent+' 年總統大選'
  $('.ranking').replaceChildren(...rows.map(([name,party,votes])=>{
    const li = document.createElement('li')
    li.style.setProperty('--party','#'+colors[party])
    const group = document.createElement('span')
    group.textContent = party
    const count = document.createElement('span')
    count.className = 'votes'
    count.textContent = votes.toLocaleString('zh-TW')+' 票'
    const share = document.createElement('b')
    share.textContent = (votes*100/sum(rows)).toFixed(1)+'%'
    li.append(name,group,count,share)
    return li
  }))
}
select.onchange = render
render()
