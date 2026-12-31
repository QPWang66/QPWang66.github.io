const projects = JSON.parse(document.querySelector('#data').textContent)
const main = document.querySelector('main')
const root = new URL('.', document.currentScript.src)
const fileMode = location.protocol === 'file:'
const link = (path = '') => new URL(path + (fileMode ? 'index.html' : ''), root).href
const escapeHTML = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const narrow = matchMedia('(max-aspect-ratio: 6/5)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const route = location.pathname.slice(root.pathname.length).replace(/index\.html$/, '')
const detail = projects.find(p => route === 'projects/' + p.slug + '/')
const projectLink = p => link('projects/' + p.slug + '/')
const home = '<a href="'+link()+'" aria-label="QP home">QP</a>'
const gallery = link('projects/')

if (detail) {
  const article = main.querySelector('.detail')
  if (detail.motif === 'boulder') {
    article.insertAdjacentHTML('beforeend', `<button class="hill" aria-label="Hold to push the boulder">${drawMotif(detail.motif)}
      <span>Hold to push</span></button>`)
    pushStone(article.querySelector('.hill'))
  } else if (detail.screenshots) {
    const strip = article.querySelector('.screens')
    const pager = article.querySelector('.pager')
    const [prev, count, next] = pager.children
    const shots = [...strip.children]
    function update() {
      const step = shots[1].offsetLeft - shots[0].offsetLeft
      const start = Math.round(strip.scrollLeft / step)
      const end = Math.min(shots.length, start + Math.round(strip.clientWidth / step))
      const range = end === start + 1 ? end : `${start+1}–${end}`
      count.value = `${range} / ${shots.length}`
      prev.disabled = strip.scrollLeft < 1
      next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1
    }
    if (shots.length > 1) {
      pager.hidden = false
      prev.onclick = () => strip.scrollBy(-strip.clientWidth, 0)
      next.onclick = () => strip.scrollBy(strip.clientWidth, 0)
      strip.addEventListener('scroll', update)
      window.addEventListener('resize', update)
      update()
    }
  } else if (!detail.cover) article.insertAdjacentHTML('beforeend', drawMotif(detail.motif))
} else {
  startScene()
}

function pushStone(button) {
  const sim = new hill.Climb()
  const hint = button.querySelector('span')
  let frame, last, held=false, until=0
  function draw(now) {
    if (!button.isConnected) return
    const dt = Math.max(0,Math.min(50,now-last))/1000
    last = now
    const pushing = held || now<until
    if (!reduced.matches) {
      sim.step(dt*(hint ? 1.35 : 2.4),pushing)
      button.querySelector('.climb').outerHTML = sim.draw()
    }
    if (hint) {
      const label = reduced.matches ? (pushing?'99%':'Hold to push') :
        sim.phase==='top' ? '99%' : sim.phase==='ascend' ? 'Keep pushing…' :
        sim.phase==='idle' ? 'Hold to push' : 'Back down he goes.'
      if (hint.textContent!==label) {
        hint.textContent = label
        if (!reduced.matches) hint.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],180)
      }
    }
    const moving = reduced.matches ? !held && pushing : pushing || sim.phase!=='idle'
    frame = moving ? requestAnimationFrame(draw) : 0
  }
  function press(down) {
    held=down
    if (held) until=performance.now()+(hint?460:2150)
    if (!frame) {
      last=performance.now()
      draw(last)
    }
  }
  if (!hint) {
    button.onpointerenter=button.onfocus=()=>{ if (!frame && !reduced.matches) { press(true); press(false) } }
    return
  }
  button.onpointerdown = e=>{
    if (!e.isPrimary || e.button!==0) return
    button.setPointerCapture(e.pointerId)
    press(true)
  }
  button.onlostpointercapture = ()=>press(false)
  button.onkeydown = e=>{
    if (e.key!==' ' && e.key!=='Enter') return
    e.preventDefault()
    if (!e.repeat) press(true)
  }
  button.onkeyup = e=>{if (e.key===' ' || e.key==='Enter') press(false)}
  button.onblur = ()=>press(false)
  window.addEventListener('blur',button.onblur)
  button.onclick = e=>{if (!e.detail && !held) { press(true); press(false) }}
}

function startScene() {
  main.className = 'scene'
  const isOpen = () => fileMode && location.hash ? location.hash === '#projects' :
    location.pathname.replace(/index\.html$/, "") === new URL(gallery).pathname.replace(/index\.html$/, "")
  let open = isOpen(), progress = Number(open), page = 0
  let swipe, animation, pose = 'idle', timer
  const empty = '<p class="note">No projects published yet.</p>'
  main.innerHTML = `<nav>${home}<a id="direct" href="${gallery}">Projects</a></nav>
  <div class="world">
    <div class="intro"></div>
    <div class="picture">
    <svg id="land" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <linearGradient id="first-light" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="630">
          <stop stop-color="var(--zenith)"/>
          <stop offset=".61" stop-color="var(--paper)"/>
          <stop offset="1" stop-color="var(--horizon)"/>
        </linearGradient>
        <pattern id="graphite" width="173" height="79" patternUnits="userSpaceOnUse" patternTransform="rotate(7)">
          <path stroke="var(--paper)" opacity=".13" stroke-width=".75" stroke-dasharray="1 5 4 2 1 1 8 10 2 16 4 7 1 2" d="M-4 3L68 4 181 1M4 11l93 3M84 8l80 4M19 22l144 -4M8 33l167 3M59 48l90 -2M-1 63l87 -3M47 72l135 -2"/>
          <path stroke="var(--paper)" opacity=".06" stroke-width="1.3" d="M36 8l37 .5M128 29l22 0M12 45l47 -1M72 55l59 -1M32 76l21 -1"/>
        </pattern>
      </defs>
      <path d="M-2 619Q42 611 75 615L132 617Q182 612 216 617T306 613L398 614 623 617 921 615Q1097 598 1203 605" stroke-width="1.6"/>
      <path stroke-width=".95" d="M9 615l37 -2 25 3M110 618l19 -2 25 1M224 617l20 -3 31 3M281 612l21 2 12 -1M347 617l44 -4M1108 606l28 -4 24 1"/>
      <path id="ridge" stroke-width="1.7"/>
      <g id="stage"></g>
      <path id="thread" pathLength="1" stroke-width="1.15" pointer-events="none"/>
    </svg>
    <svg id="sky" xmlns="http://www.w3.org/2000/svg">
      <clipPath id="phase"><path id="bite" clip-rule="evenodd"/></clipPath>
      <clipPath id="eclipse"><path id="daylight"/></clipPath>
      <g id="sun" tabindex="0" role="slider" aria-label="Sun position" aria-description="Press Enter to switch day and night. Drag or use the arrow keys to move the light. Home resets it." aria-valuemin="0" aria-valuemax="100" stroke="none">
        <title>Click to switch day and night, or drag to move</title>
        <path class="rays" fill="none" stroke="var(--red)" stroke-width="1.6" stroke-linecap="round" d="M-32 -23l6 5M-14 -37l2 7M6 -32l2 -10M24 -23l5 -6M32 -6l8 -1"/>
        <circle r="46" fill="transparent"/>
        <g clip-path="url(#phase)"><path class="disc" fill="var(--red)" d="M-20 2Q-19 -19 -2 -20C10 -21 19 -13 20 -1Q19 18 1 20Q-18 19 -20 2"/>
        </g>
      </g>
    </svg>
    <button id="push" aria-label="Turn the wall"></button>
    <button id="greet" aria-label="Wave to the figure" aria-description="Click to call the sun, or use the left and right arrow keys to walk."></button>
    </div>
  </div>
  <dialog aria-labelledby="index-title"><form method="dialog"><button>Close</button></form>
    <h2 id="index-title">Projects</h2>${projects.map(p=>`<a href="${projectLink(p)}">${escapeHTML(p.title)}${p.screenshots ? `<small>${escapeHTML(p.description)}</small>` : ''}${p.published?'':' (placeholder)'}</a>`).join('') || empty}
  </dialog>`
  const find = selector => main.querySelector(selector)
  const stage = find('#stage'), land = find('#land'), sun = find('#sun')
  const intro = find('.intro'), direct = find('#direct'), dialog = find('dialog')
  const push = find('#push'), greet = find('#greet')
  const sky = find('#sky')
  const actor={x:298,facing:1,gait:null,lift:0,kite:false,dark:0,boat:710}
  let x, y, bounds, flight, ladder=null, walking=0, twilight=0, night=false
  const morning = (mobile=narrow.matches)=>mobile ? [414,-16] : [280,145]
  function reset() {
    cancelAnimationFrame(twilight)
    twilight=0
    night=false
    actor.dark=actor.settle=0
    actor.landing=null
    actor.moon=false
    actor.behind=false
    pose='idle'
    cancelAnimationFrame(flight)
    stopWalking()
    actor.lift=0
    actor.kite=false
    cancelAnimationFrame(descent)
    descent=0
    move(...morning(),null)
  }
  const actions = ['pull','button','push','dog']
  let lastClose
  function chooseAction() {
    if (!open && (actor.moon || actor.landing || ladder?.amount===1)) return 'umbrella'
    const choices = actions.filter(a=>a!==actor.action && (!open || a!==lastClose))
    const action = choices[Math.floor(Math.random()*choices.length)]
    if (open) lastClose=action
    return action
  }
  let shelves, showingBack
  function stock() {
    shelves = drawCabinet(projects.slice(page*4,page*4+4))
      .replaceAll('href="/projects/', 'href="'+root.href+'projects/')
    if (fileMode) shelves = shelves.replaceAll('/" data-slug=', '/index.html" data-slug=')
  }
  function paint() {
    const {light,left,onFace,turn} = projection(progress,x,y)
    const back = turn>=.5
    const amount = reduced.matches ? 1 : easingAt(Math.abs(turn-.5))(0,.18)
    for (const label of [intro,direct]) {
      label.style.opacity = amount
      label.style.transform = amount===1 ? '' : `scaleX(${.55+.45*amount})`
    }
    if (back!==showingBack) {
      showingBack=back
      direct.textContent = back?'Index':'Projects'
      find('h1').textContent = back?'Projects':'Things I Made'
      find('.intro a').textContent = back?'Back':'View projects'
    }
    const limb = 22-44*light
    find('#daylight').setAttribute('d',onFace
      ? `M${left} -24h${40*light}v48H${left}Z`
      : `M${limb-24} -24a24 24 0 0 1 0 48H50v-48Z`)
    sun.setAttribute('clip-path',light===1 ? 'none' : 'url(#eclipse)')
    sky.style.visibility = light ? 'visible' : 'hidden'
    sky.toggleAttribute('inert',progress>0)
    find('#thread').removeAttribute('d')
    stage.innerHTML = drawStage(progress,x,y,pose,ladder,actor).replace('<g id="shelves"></g>',()=>shelves)
  }
  function position() {
    const scale=narrow.matches?1.42:1
    sun.setAttribute('transform',`translate(${x} ${y}) scale(${scale})`)
    const value = Math.round(100*(x-bounds.left)/(bounds.right-bounds.left))
    const dark=actor.dark
    const bite=46-36*dark
    find('#bite').setAttribute('d',`M-26 -26H26V26H-26Z M${bite-19} -8a19 19 0 1 0 38 0a19 19 0 1 0 -38 0`)
    document.documentElement.classList.toggle('night',night)
    document.documentElement.classList.toggle('twilit',dark>=.61)
    document.documentElement.style.setProperty('--dusk',dark*100+'%')
    const dawn=easingAt(dark)(0,.38)
    const deep=easingAt(dark)(.39,.82)
    document.documentElement.style.setProperty('--dawn',dawn*100+'%')
    document.documentElement.style.setProperty('--deep',deep*100+'%')
    document.documentElement.style.setProperty('--light',dawn*(1-easingAt(dark)(.46,.64))*100+'%')
    sun.setAttribute('aria-valuenow',value)
    sun.setAttribute('aria-valuetext',`${night?'Moon':'Sun'}, ${value}% across, ${Math.round(100*(710-y)/(710-bounds.top))}% high`)
    if (animation || swipe?.moved || !find('#cast')) return
    find('#cast').outerHTML = drawShadow(progress,x,y,actor.dark)
    updatePerson()
  }
  function updatePerson() {
    if (actor.landing==='boat' && actor.arrival===1) {
      actor.x=actor.boat+34*actor.bow
      actor.lift=groundY(actor.x)-waterY(y)+26
    }
    const thread = find('#thread')
    const person = open ? seat : journey(ladder,undefined,actor.x)
    const px = person.x
    greet.classList.toggle('perched',!!actor.moon)
    greet.style.left = (narrow.matches ? (px-230)/970 : px/1200)*100+'%'
    const py = person.y-actor.lift
    greet.style.top = (narrow.matches ? (py+100)/870 : (py-20)/750)*100+'%'
    const tether = !open && !actor.lift && !ladder && y<270 && actor.kite
    const hx = px+9*actor.facing, hy = py-23
    const slack = Math.max(0,hy-y-Math.abs(hx-x)*.65)
    const bow = narrow.matches ? -Math.min(64,slack*.16) : Math.min(156,slack*.37)
    const slackening=actor.kite ? easingAt(actor.dark)(.08,.72) : 0
    const tipY=y+(hy-y)*slackening
    thread.setAttribute('d',tether ? `M${hx} ${hy}Q${(hx+x)/2+bow} ${(hy+tipY)/2+bow*.32+180*slackening} ${x+(hx-x)*slackening} ${tipY}` : '')
    thread.setAttribute('opacity',1-slackening)
    thread.classList.toggle('draw',tether)
    find('#person').outerHTML = drawPerson(progress,x,y,pose,open?null:ladder,actor)
    const personNode=find('#person')
    if (actor.behind && actor.lift) {
      if (personNode.previousElementSibling) stage.prepend(personNode)
    } else if (personNode.nextElementSibling===find('#wall')) stage.append(personNode)
    if (!open) find('#screen').innerHTML = theatre(x,y,find('#face').getAttribute('d'),ladder,actor)
    greet.setAttribute('aria-label',open ? (projects.length?'Light the next exhibit':'Wave to the figure') :
      ladder ? 'Climb down' : actor.landing ? 'Float down with the umbrella' : actor.moon ? 'Float down from the moon' : actor.lift ? 'Land the paper plane' : actor.kite ? 'Release the sun' : !night && y<270 ? 'Fly the sun as a kite' : pose==='sit' ? 'Stand up' : 'Sit down')
    greet.setAttribute('aria-description',night && !open ? 'Drag onto the moon or press Shift and Up to stand on it. Press Down to descend.' : open ? 'Press to wave or light an exhibit.' : ladder ? 'Return to the ground.' : 'Drag sideways to walk. Drag up or press Up to launch a paper plane. Click to change pose.')
    sun.setAttribute('aria-label',night?'Moon position':'Sun position')
  }
  function layout() {
    bounds = narrow.matches ? {left:270,right:1158,top:-80} : {left:40,right:1160,top:42}
    const box = narrow.matches?'230 -120 970 870':'0 0 1200 750'
    land.setAttribute('viewBox',box)
    sky.setAttribute('viewBox',box)
    find('#ridge').setAttribute('d',narrow.matches?'M243 50Q292 42 333 44T429 27L517 21M270 45l31 -3 19 2M380 37l24 -7 13 -1M469 22l16 2':'M101 214L144 207Q166 202 182 201L199 195 212 193Q233 186 246 189L273 185 298 182 313 181 323 177Q347 176 355 172L383 168 405 169 424 173 447 172 463 168 472 169 489 167 507 170M121 212l34 -9 16 1M192 196l20 -1 15 -6M250 186l28 1 10 -5M324 180l39 -10 12 1M410 172l18 2 14 -3M460 166l13 2')
    if (x===undefined) reset()
    else move(x,y)
  }
  function rest(next='idle') {
    clearTimeout(timer)
    pose = next
    if (animation || swipe || walking) return
    updatePerson()
    if (!actor.lift && !actor.kite && !reduced.matches && next !== 'sit')
      timer = setTimeout(()=>rest(next==='idle'?'sit':'idle'), next==='idle'?16500:1250)
  }
  function display(focus=false) {
    open = progress === 1
    if (!progress) actor.returning=false
    if (open) { actor.landing=null; actor.moon=false; ladder=null; actor.lift=0; actor.kite=false; actor.behind=false }
    push.hidden = open
    showingBack = undefined
    direct.href = open ? '#index-title' : gallery
    document.title = open?'Projects | Things I Made':'Things I Made'
    intro.innerHTML = `<h1 tabindex="-1"></h1><a href="${open?link():gallery}"></a>`
    if (open) {
      if (!projects.length) intro.innerHTML += empty
      if (projects.slice(page*4,page*4+4).some(p=>!p.published))
        intro.innerHTML += '<p class="note">Preview with placeholder projects</p>'
      if (projects.length>4) {
        intro.innerHTML += `<div class="pages"><button aria-label="Previous cabinet">Prev</button>
        <span>${page+1} / ${Math.ceil(projects.length/4)}</span><button>Next</button></div>`
        find('.pages').querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
          const count = Math.ceil(projects.length/4)
          page = (page+count+(i?1:-1))%count
          stock()
          display()
          find('.pages').querySelectorAll('button')[i].focus()
        })
      }
    }
    find('.intro a').onclick = activate
    stage.removeAttribute('inert')
    pose = 'idle'
    paint()
    const sisyphus = find('.exhibit:has(.climb)')
    if (sisyphus) pushStone(sisyphus)
    rest()
    if (focus) find('h1').focus({preventScroll:true})
  }
  function activate(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (animation || swipe || descent) return
    actor.action = chooseAction()
    if (open) {
      actor.x=restingX(actor.action)
      actor.facing=1
      return settle(false)
    }
    settle(true,event.currentTarget===direct)
  }
  function settle(target,quick=false) {
    cancelAnimationFrame(flight)
    stopWalking()
    actor.kite=false
    actor.behind=false
    actor.returning = !target && open
    const from = progress
    const pace = quick ? 1550 : target ? 6200 : open ? 5400 : 3200
    // Give the climb its own time without changing the wall's speed.
    const climb = ladder && actor.action!=='umbrella' ? 1850*ladder.amount : 0
    const elapsed = p=>p*pace+climb*Math.min(1,p/.165)
    const end = open && actor.action!=='push' ? .165 : Number(target)
    const duration = reduced.matches ? 0 : Math.abs(elapsed(end)-elapsed(from))
    const start = performance.now()
    clearTimeout(timer)
    pose = 'idle'
    stage.setAttribute('inert','')
    function tick(now) {
      const t = duration?Math.max(0,Math.min(1,(now-start)/duration)):1
      const clock = elapsed(from)+(target?1:-1)*duration*t
      progress = t===1 ? Number(target) : clock<elapsed(.165) ? clock/(pace+climb/.165) : (clock-climb)/pace
      if (t<1) {
        paint()
        animation = requestAnimationFrame(tick)
      } else {
        animation = 0
        const url = fileMode ? (open?'#home':'#projects') : (open?link():gallery)
        if (target !== open) history.pushState(null,'',url)
        display(true)
      }
    }
    animation = requestAnimationFrame(tick)
  }
  window.onpopstate = ()=>{
    cancelAnimationFrame(animation)
    stopWalking()
    animation = 0
    swipe = null
    dialog.close()
    cancelAnimationFrame(flight)
    progress = Number(isOpen())
    display(true)
  }
  direct.onclick = event=>{
    if (!open) return activate(event)
    event.preventDefault()
    if (!animation && !swipe) dialog.showModal()
  }
  push.onpointerdown = e=>{
    if (animation || descent || reduced.matches || !e.isPrimary || e.button!==0) return
    push.setPointerCapture(e.pointerId)
    swipe = {left:e.clientX, id:e.pointerId, moved:false}
  }
  push.onpointermove = e=>{
    if (!swipe || swipe.id !== e.pointerId) return
    const dx = Math.abs(e.clientX-swipe.left)
    if (!swipe.moved && dx<8) return
    clearTimeout(timer)
    pose = 'idle'
    stopWalking()
    actor.kite=false
    actor.returning = false
    actor.action = actor.moon || actor.landing || ladder?.amount===1 ? 'umbrella' : 'drag'
    if (!swipe.moved) cancelAnimationFrame(flight)
    swipe.moved = true
    stage.setAttribute('inert','')
    progress = Math.min(.98,dx/(land.clientWidth*.34))
    paint()
  }
  push.onpointerup = push.onpointercancel = push.onlostpointercapture = e=>{
    if (!swipe || swipe.id !== e.pointerId) return
    if (swipe.moved) settle(e.type==='pointerup' && progress>.5)
    swipe = null
  }
  function climb() {
    const route=ladderAt(x,y,narrow.matches,actor.x)
    if (night || !route || actor.lift || open || animation || swipe) return
    stopWalking()
    actor.kite=false
    const start=performance.now(), walk=Math.abs(actor.x-route.foot)*5.4
    const up=route.rungs*145
    function step(now) {
      const elapsed=reduced.matches ? walk+up : Math.max(0,now-start)
      route.amount=elapsed<walk ? .5*elapsed/walk : Math.min(1,.5+.5*(elapsed-walk)/up)
      move(x,y,route)
      if (route.amount<1) flight=requestAnimationFrame(step)
    }
    step(start)
  }
  function nextScene() {
    if (animation || swipe) return
    if (open) {
      rest('wave')
      const slots = [...stage.querySelectorAll('.exhibit')]
      const next = slots.findIndex(slot=>slot.classList.contains('lit'))+1
      slots.forEach((slot,i)=>slot.classList.toggle('lit',i===next))
      slots[next]?.onpointerenter?.()
      return
    }
    cancelAnimationFrame(flight)
    cancelAnimationFrame(twilight)
    clearTimeout(timer)
    if (ladder) climbDown()
    night=!night
    if (actor.moon || actor.landing==='boat') parachute(false)
    const start=performance.now(), from=actor.dark, sit=night && actor.kite
    if (!night) actor.kite=false
    function change(now) {
      const u=reduced.matches ? 1 : easingAt(now-start)(0,1600)
      actor.dark=from+(Number(night)-from)*u
      actor.settle=sit && actor.kite ? easingAt(u)(.62,1) : 0
      if (u===1) {
        if (sit) actor.kite=false
        actor.settle=0
        if (sit && !actor.lift && !animation && !open) pose='sit'
        else if (!night) pose='idle'
      }
      position()
      twilight=u===1 ? 0 : requestAnimationFrame(change)
    }
    change(start)
  }
  function sail(goal) {
    cancelAnimationFrame(flight)
    if (actor.landing==='boat' && actor.arrival<1) stopWalking()
    const start=performance.now(), from=actor.boat
    const end=Math.max(458,Math.min(962,goal))
    function step(now) {
      const u=reduced.matches ? 1 : easingAt(now-start)(0,480+Math.abs(end-from)*2)
      actor.boat=from+(end-from)*u
      updatePerson()
      if (u<1) flight=requestAnimationFrame(step)
    }
    step(start)
  }
  function wallClick(e) {
    if (animation || swipe) return
    if (e.detail && !open && night) {
      const {a,d,e:left,f:top} = land.getScreenCTM()
      const u=(e.clientX-left)/a, v=(e.clientY-top)/d
      if (u>=397 && u<=1017 && v>=waterY(y)-55 && v<640) {
        return sail(u)
      }
    }
    activate(e)
  }
  push.onclick = wallClick
  function stopWalking() {
    cancelAnimationFrame(walking)
    held=null
    walking=0
    actor.fall=null
    actor.approach=0
    actor.arrival=1
    actor.gait=null
  }
  const withinStage = goal=>Math.max(narrow.matches?266:32,Math.min(1168,goal))
  function walkTo(goal) {
    if (open || animation || swipe || ladder) return
    stopWalking()
    clearTimeout(timer)
    pose='idle'
    const from=actor.x, light=x
    const end=withinStage(goal)
    const distance=Math.abs(end-from)
    if (!distance) return
    actor.facing=Math.sign(end-from)
    const start=performance.now()
    function advance(now) {
      const t=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/(160+distance*4.8)))
      const u=t<.12?t*t/.2112:t>.88?1-(1-t)**2/.2112:(t-.06)/.88
      actor.x=from+(end-from)*u
      actor.gait=gaitAt(distance*u,distance)
      if (actor.kite) move(light+(actor.x-from)*.68,y)
      if (t===1) {
        stopWalking()
        rest()
      } else {
        if (!actor.kite) updatePerson()
        walking=requestAnimationFrame(advance)
      }
    }
    advance(start)
  }
  let held, moved=false
  function nearMoon(px,py) {
    return night && y<groundY(x)-30 && Math.hypot(px-x,py-y-12)<(narrow.matches?62:40)
  }
  function perch() {
    const scale=narrow.matches?1.42:1
    actor.landing=null
    actor.moon=true
    actor.behind=false
    actor.facing=1
    actor.x=x+6*scale
    actor.lift=groundY(actor.x)-y-10.5*scale
  }
  function parachute(hit) {
    const approach=actor.approach || 0
    stopWalking()
    actor.landing=null
    actor.moon=actor.behind=false
    const start=performance.now(), from=actor.x, height=actor.lift
    const drift=hit ? -actor.facing*62 : (from>600 ? -52 : 52)
    function step(now) {
      const u=reduced.matches ? 1 : Math.min(1,Math.max(0,(now-start)/(1050+height*3)))
      actor.fall=u<1 ? {u,hit} : null
      actor.approach=approach*(1-easingAt(u)(0,.23))
      actor.x=withinStage(from+drift*(1-(1-u)**3)+Math.sin(u*3*Math.PI)*8*Math.sin(u*Math.PI))
      actor.lift=u===1 ? 0 : height*(1-u)+Math.sin(Math.PI*u)*Math.min(20,height*.22)
      if (u<1) {
        updatePerson()
        walking=requestAnimationFrame(step)
      } else {
        walking=0
        rest()
      }
    }
    step(start)
  }
  function hitWall(from,to,altitude,vx) {
    if (reduced.matches || actor.behind || actor.moon) return false
    const hit=wallContact(from,to,altitude,vx)
    if (hit===null) return false
    cancelAnimationFrame(flight)
    actor.x=hit
    actor.lift=groundY(hit)-altitude
    actor.kite=false
    actor.facing=Math.sign(vx)
    parachute(true)
    return true
  }
  function arrive(place,vx,vy) {
    const start=performance.now(), from=actor.x, py=groundY(from)-actor.lift
    const wall=place==='wall', water=place==='boat'
    if (water) actor.bow=actor.facing
    const end=wall ? Math.max(444,Math.min(1010,from+vx*95)) :
      water ? Math.max(458,Math.min(962,from-34*actor.bow))+34*actor.bow : from
    const target=wall ? Math.max(roofY(end)+40,Math.min(560,py+vy*78)) :
      roofY(end)-2
    actor.behind=false
    actor.landing=wall ? null : place
    actor.facing=water ? actor.bow : wall ? Math.sign(vx) || actor.facing : x<from ? -1 : 1
    const duration=wall ? 340 : water ? 1760 : 1680
    function step(now) {
      const u=reduced.matches ? 1 : Math.max(0,Math.min(1,(now-start)/duration))
      const ease=easingAt(u)
      const travel=wall ? u : ease(0,.22)
      actor.x=from+(end-from)*travel
      if (water) {
        const bob=3*Math.sin((u-.22)*Math.PI*5)*(1-ease(.22,1))
        const surface=waterY(y)-keelDepth(u)+bob
        actor.lift=groundY(actor.x)-py+(py-surface)*travel
        actor.boat=actor.x-34*actor.bow
      } else {
        actor.lift=groundY(actor.x)-py+(py-target)*travel+Math.sin(travel*Math.PI)*(wall?6:12)
      }
      actor.arrival=u
      if (wall) actor.approach=u
      if (u<1) {
        updatePerson()
        walking=requestAnimationFrame(step)
      } else if (wall) parachute(true)
      else {
        walking=0
        rest()
      }
    }
    step(start)
  }
  function landPlane(vx=0,vy=0) {
    if (actor.moon || actor.landing) return parachute(false)
    stopWalking()
    const place=landingAt(actor.x,groundY(actor.x)-actor.lift,Math.hypot(vx,vy),night,y)
    if (place) return arrive(place,vx,vy)
    const start=performance.now(), from=actor.x, height=actor.lift
    const duration=720+height*2
    let end=withinStage(from+Math.max(-280,Math.min(280,vx*duration*.29)))
    // Once beyond the roof, clear a side of the wall before touching down.
    const behind=actor.behind
    if (behind && end>356 && end<1158) {
      end=(Math.abs(vx)>.18 ? vx>0 : from>757) ? 1158 : 356
      actor.facing=Math.sign(end-from)
    }
    const rise=Math.max(-height*.3,Math.min(90,-vy*90))
    function step(now) {
      const u=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/duration))
      const previous=actor.x
      actor.x=from+(end-from)*(1-(1-u)**(behind ? 1.45 : 3))
      actor.lift=Math.min(groundY(actor.x)-bounds.top-38,(height*(1+2*u)+4*rise*u)*(1-u)**2)
      if (!behind && hitWall(previous,actor.x,groundY(actor.x)-actor.lift,vx)) return
      if (actor.x<=360 || actor.x>=1155 || u===1) actor.behind=false
      if (u<1) {
        updatePerson()
        walking=requestAnimationFrame(step)
      } else {
        walking=0
        rest()
      }
    }
    step(start)
  }
  function steer(end,height) {
    actor.kite=false
    actor.gait=null
    actor.facing=Math.sign(end-actor.x) || actor.facing
    actor.x=end
    actor.lift=Math.max(16,Math.min(groundY(end)-bounds.top-38,height))
    actor.landing=null
    actor.moon=false
    actor.behind=clearsRoof(end,groundY(end)-actor.lift)
    if (nearMoon(end,groundY(end)-actor.lift)) perch()
    updatePerson()
  }
  greet.onpointerdown=e=>{
    moved=false
    if (!e.isPrimary || e.button!==0 || open || ladder || animation || swipe || drag) return
    stopWalking()
    held={left:e.clientX,top:e.clientY,origin:actor.x,lift:actor.lift,light:x,time:e.timeStamp,vx:0,vy:0}
    greet.setPointerCapture(e.pointerId)
  }
  greet.onpointermove=e=>{
    if (!held || !greet.hasPointerCapture(e.pointerId)) return
    const dx=e.clientX-held.left, dy=e.clientY-held.top
    if (!moved && Math.hypot(dx,dy)<5) return
    moved=true
    clearTimeout(timer)
    pose='idle'
    const scale=land.getScreenCTM().a
    const end=withinStage(held.origin+dx/scale)
    const py=groundY(held.origin)-held.lift+dy/scale
    const rise=groundY(actor.x)-actor.lift-py
    const travel=end-actor.x
    const dt=Math.max(8,e.timeStamp-held.time)
    held.time=e.timeStamp
    const moon=nearMoon(end,py)
    // A fast throw can cross the entire edge before pointerup. Keep steep climbs free.
    if (!moon && (actor.lift || dy<-14) && rise<Math.abs(travel)*1.2 && hitWall(actor.x,end,py,travel/dt)) return
    if (actor.lift || (dy<-14 && -dy>Math.abs(dx)*.55) || moon) {
      cancelAnimationFrame(flight)
      held.vx=.35*held.vx+.65*travel/dt
      held.vy=.35*held.vy-.65*rise/dt
      return steer(end,groundY(end)-py)
    }
    actor.facing=Math.sign(end-actor.x) || actor.facing
    actor.x=end
    actor.gait=gaitAt(Math.abs(end-held.origin),Infinity)
    if (actor.kite) move(held.light+(end-held.origin)*.68,y)
    else updatePerson()
  }
  greet.onpointerup=greet.onlostpointercapture=greet.onpointercancel=e=>{
    if (!held) return
    const release=held
    held=null
    if (actor.moon && moved) return rest()
    if (actor.lift && (moved || e.type!=='pointerup')) {
      const flick=e.type==='pointerup' && e.timeStamp-release.time<100
      return flick ? landPlane(release.vx,release.vy) : landPlane()
    }
    if (moved) { actor.gait=null; rest() }
  }
  greet.onkeydown=e=>{
    if (open || ladder || animation || swipe || held || drag) return
    if (night && e.key==='ArrowUp' && e.shiftKey && y<groundY(x)-30) {
      e.preventDefault()
      stopWalking()
      perch()
      return rest()
    }
    const dx={ArrowLeft:-70,ArrowRight:70}[e.key] || 0
    const dy={ArrowDown:-60,ArrowUp:60}[e.key] || 0
    if ((!dx && !dy) || (dy<0 && !actor.lift)) return
    e.preventDefault()
    if (!actor.lift && dx) return walkTo(actor.x+dx)
    if (dy<0) return landPlane()
    cancelAnimationFrame(flight)
    cancelAnimationFrame(walking)
    walking=0
    const end=withinStage(actor.x+dx)
    steer(end,actor.lift+(actor.lift ? dy : 132))
  }
  greet.onclick=e=>{
    if ((moved && e.detail) || animation || swipe || descent) return
    if (open) return nextScene()
    if (ladder) return climbDown()
    if (actor.lift) return landPlane()
    stopWalking()
    if (!night && y<270) {
      cancelAnimationFrame(flight)
      actor.kite=!actor.kite
      rest()
      if (actor.kite) {
        const start=performance.now(), from=y
        function rise(now) {
          const u=reduced.matches?1:easingAt(now-start)(0,780)
          move(x,from-Math.min(58,from-bounds.top)*u)
          if (u<1) flight=requestAnimationFrame(rise)
        }
        rise(start)
      }
      return
    }
    rest(pose==='sit'?'idle':'sit')
  }
  stage.onclick = event=>{
    if (event.target.closest('#person')) greet.click()
    else if (!open && event.target.closest('#wall')) wallClick(event)
  }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) clearTimeout(timer)
    else if (!animation) rest()
  })
  function move(a,b,route) {
    x=Math.max(bounds.left,Math.min(bounds.right,a))
    y=Math.max(bounds.top,Math.min(710,b))
    if (route!==undefined) ladder=route
    if (actor.moon) {
      y=Math.min(y,groundY(x)-30)
      perch()
    }
    if (y>=270 || ladder) actor.kite=false
    position()
  }
  // A free drag moves only light. Let the climber get down before moving the ladder.
  let descent
  function climbDown() {
    if (!ladder || descent) return
    cancelAnimationFrame(flight)
    const start=performance.now(), previous=ladder
    const foot=previous.amount>=.5 ? .5 : 0
    if (foot) actor.x=previous.foot
    function descend(now) {
      const u=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/1850))
      ladder=u===1?null:{...previous,amount:previous.amount*(1-u)+foot*u,descending:true}
      if (!animation && !swipe && !open) updatePerson()
      descent=u===1?0:requestAnimationFrame(descend)
    }
    descend(start)
  }
  let drag, dragged=false
  sun.onpointerdown = e=>{
    e.preventDefault()
    if (animation || swipe || !e.isPrimary || e.button!==0) return
    cancelAnimationFrame(flight)
    dragged=false
    sun.setPointerCapture(e.pointerId)
    drag={x,y,left:e.clientX,top:e.clientY,time:e.timeStamp,vx:0,vy:0}
  }
  sun.onpointermove = e=>{
    if (!drag || !sun.hasPointerCapture(e.pointerId)) return
    if (!dragged && Math.hypot(e.clientX-drag.left,e.clientY-drag.top)<5) return
    if (!dragged) climbDown()
    dragged=true
    const scale=land.getScreenCTM().a
    const lastX=x, lastY=y
    move(drag.x+(e.clientX-drag.left)/scale,drag.y+(e.clientY-drag.top)/scale)
    const dt=Math.max(8,e.timeStamp-drag.time)
    drag.vx=.4*drag.vx+.6*(x-lastX)/dt
    drag.vy=.4*drag.vy+.6*(y-lastY)/dt
    drag.time=e.timeStamp
  }
  sun.onpointerup = e=>{
    if (!drag || !e.isPrimary || !dragged) return
    const release = ()=>{
      if (open || animation || swipe) return
      if (descent) flight=requestAnimationFrame(release)
      else climb()
    }
    if (reduced.matches || e.timeStamp-drag.time>70) return release()
    let {vx,vy}=drag
    const speed=Math.hypot(vx,vy)
    if (speed<.95) return release()
    vx*=Math.min(1,3/speed)
    vy*=Math.min(1,3/speed)
    let last=performance.now()
    function coast(now) {
      const dt=Math.max(0,Math.min(40,now-last))
      last=now
      move(x+vx*dt,y+vy*dt)
      const friction=Math.exp(-dt/160)
      vx*=friction*(x===bounds.left || x===bounds.right ? -.55 : 1)
      vy*=friction*(y===bounds.top || y===710 ? -.55 : 1)
      if (Math.hypot(vx,vy)>.04) flight=requestAnimationFrame(coast)
      else release()
    }
    flight=requestAnimationFrame(coast)
  }
  sun.onlostpointercapture=()=>{drag=null}
  sun.onclick=e=>{if (!e.detail || !dragged) nextScene()}
  sun.ondblclick=()=>{if (!animation && !swipe) reset()}
  sun.onkeydown = e=>{
    if (animation || swipe) return
    if (e.key==='Enter' || e.key===' ') {
      e.preventDefault()
      if (!e.repeat) nextScene()
      return
    }
    if (e.key==='Home') {
      e.preventDefault()
      reset()
      return
    }
    const step = e.shiftKey ? 90 : 24
    const keys={ArrowRight:[x+step,y],ArrowLeft:[x-step,y],ArrowUp:[x,y-step],ArrowDown:[x,y+step],End:[bounds.right,y]}
    if (!Object.hasOwn(keys,e.key)) return
    e.preventDefault()
    cancelAnimationFrame(flight)
    climbDown()
    move(...keys[e.key])
  }
  sun.onkeyup=e=>{
    if (!night && e.key.startsWith('Arrow') && !descent && !ladder) climb()
  }
  narrow.onchange=()=>{
    const [oldX,oldY]=morning(!narrow.matches)
    if (x===oldX && y===oldY) [x,y]=morning()
    layout()
    if (!animation && !swipe) display()
  }
  stock()
  layout()
  display()
}
