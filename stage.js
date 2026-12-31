// Fixed pencil pressure and retraced fragments stay attached to each moving edge.
function pencilEdge(ax, ay, bx, by, weight = 1) {
  const angle = Math.atan2(by - ay, bx - ax) * 180 / Math.PI
  const length = Math.hypot(bx - ax, by - ay)
  if (length < 1) return ''
  return `<g transform="translate(${ax} ${ay}) rotate(${angle}) scale(${length / 500} ${weight})">
    <path stroke-width="1.3" d="M-3 3L43 1 73 -2 113 -4 139 -2M78 2L125 -2Q151 -6 196 -1M150 1Q213 6 268 2M307 -2Q390 -7 439 -2M425 2L471 4 494 1"/>
    <path d="M-2 0L16 -1 29 .4 52 1.3 70 -.8 91 -1.4 114 .3 134 0 147 -1.6 172 .8 192 .3 227 -1.4 232 -.3 264 .8 287 -.7 298 0 338 1.6 350 .7 379 -1.2 404 .6 429 -.4 435 .4 468 -1.3 502 0" stroke-width="2.4"/>
    <path d="M4 3L42 -1 97 -3 70 -1M133 2L176 -1 191 0M202 1L296 -2 333 -3M320 2L377 0 384 1 427 0M451 2L496 -3 477 1" stroke-width="1.45"/>
    <path fill="var(--ink)" stroke="none" d="M16 1L83 -2.3 69 -.4ZM99 .6L176 2 157 -.6ZM211 -2.8L285 .7 236 -.1ZM368 -.4L434 1.7 388 1.4ZM442 0L495 -2.6 472 -.3Z"/>
    <path d="M-4 1L26 -4 84 1M115 -2L151 2M275 -2L253 3 318 -1M409 -2L475 3 504 1" stroke-width=".95"/>
    ${length>120 ? `<g opacity="${Math.min(1,(length-120)/100)}" transform="scale(1 ${by>ay?-1:1})">
      <path stroke-width=".8" d="M-6 -3l19 2 21 -1M11 5l32 -5 19 1M56 -5l23 2 20 -1M105 2l16 2 28 -1M137 -2l42 4 -10 1M188 -3l18 2 23 -2M238 5l31 -4 17 1M313 -6l16 2 42 1M373 1l33 4 16 -1M448 -2l16 -2 31 4 11 -1"/>
      <path stroke-width="1.55" d="M-2 -2l17 4 14 -.5M72 3l14 -2 22 1M154 -4l15 1M253 -1l13 -2 30 4M334 3l31 -2M427 -2l17 4M482 4l15 -5 5 1"/>
    </g>` : ''}
  </g>`
}

function easingAt(t) {
  return (start,end)=>{
    const n = Math.max(0,Math.min(1,(t-start)/(end-start)))
    return n*n*(3-2*n)
  }
}

function projection(t, sunX, sunY) {
  const ease = easingAt(t)
  // Track the same corner from the left edge to the right across the edge-on turn.
  const drive = 620*ease(.22,.78)
  const cosine = drive<283 ? 1-drive/283 : (283-drive)/337
  const turn = Math.acos(cosine)/Math.PI
  const k = Math.abs(cosine), depth = Math.sqrt(1-k*k)
  const x = 397+283*(1-k)
  const altitude = Math.max(.04, Math.min(1, sunY / 615))
  const dx = (741 - sunX) * (.38 + 2.35 * altitude) + depth * 270
  const dy = 46 + 255 * Math.sqrt(altitude)
  const back = Math.max(0,1-2*turn)*k
  const r = x+620*k+48*back
  const edge = r+68*k-14*back+122*depth
  const high = 78-35*depth-3*back
  const top = high+27*k+191*back
  // The same edge that crops the disc controls its cast shadows.
  const onFace = sunX>430 && sunX<1030 && sunY>316-.335*(sunX-405) && sunY<615
  const left = onFace ? Math.max(-20,x-sunX) : 40*ease(.29,.48)-20
  const right = onFace ? Math.min(20,r-sunX) : 20
  const light = turn>=.5 ? 0 : Math.max(0,(right-left)/40)
  return {ease,light,left,onFace,turn,k,depth,x,dx,dy,r,edge,bottom:615+k*(28+16*(1-k)),back,high,top,drive}
}

function drawShadow(t,sunX,sunY,dark=0) {
  const {x,dx:width,dy:height,r,edge,bottom,light} = projection(t,sunX,sunY)
  const daylight=Math.max(0,1-2*dark)
  const dx=width*daylight, dy=height*daylight
  const ink = 'var(--ink)', paper = 'var(--paper)'
  const shape = `M${x} 615l${dx} ${dy}l${r-x} 28 ${edge-r} -25L${edge-4} 618 ${r} ${bottom}Z`
  return `<g id="cast" opacity="${light*daylight*Math.min(1,Math.max(0,(615-sunY)/87))}">
    <path fill="${ink}" d="${shape}"/>
    <path fill="url(#graphite)" stroke="none" d="${shape}"/>
    <clipPath id="ink-edge"><path d="${shape}"/></clipPath>
    <g clip-path="url(#ink-edge)" stroke="${paper}" opacity=".14">
      <path stroke-width=".8" d="M360 615l271 18 -127 -6M442 632l257 14M600 621l210 19 -93 -6M904 644l152 6M996 649l146 8M450 640l134 7M722 660l107 7M959 729l159 11"/>
      <path stroke-width="1.4" stroke-dasharray="8 4 1 3 27 2" d="M377 621l238 14M568 633l168 9M935 653l177 9M524 646l57 3M687 636l98 4"/>
    </g>
    ${pencilEdge(x,615,x+dx,615+dy,1.4)}
    ${pencilEdge(edge-4,618,edge-4+dx,618+dy)}
    <g transform="translate(${x} 615) matrix(${dx/350} ${dy/350} 0 1 0 0)">
      <path d="M28 0L129 5 165 1M73 -3L240 3M183 -1L276 -3M0 2L47 5 112 0M212 1L320 -2" stroke-width="1.1"/>
      <path stroke="${paper}" opacity=".19" stroke-width=".9" d="M29 6L106 9 65 8M110 6L195 10M186 17L369 15M190 33L313 29M195 18L218 18M321 38L421 37"/>
    </g>
    </g>`
}

function trigger(t,action,closing) {
  const ease = easingAt(t)
  const origin = closing ? seat.x : 298
  const ground = closing ? seat.y : 615
  const direction = closing ? -1 : 1
  if (action!=='dog' || t<=0 || t>=.45) return ''
  const hit = ease(.195,.22)*(1-ease(.22,.26))
  const speed = closing ? 190 : 420
  const x = origin+direction*((closing?38:81)+4*hit-speed*Math.max(0,(.22-t)/.15)-speed*ease(.245,.45))
  const stride = Math.sin(x*.15)*(1-hit)
  const facing = direction*(t<.26 ? 1 : -1)
  return `<g id="dog" transform="translate(${x} ${ground-1-3*Math.abs(stride)-9*Math.sin(Math.PI*ease(.22,.29))}) scale(${facing} 1)">
    <g transform="scale(${1-.18*hit} ${1+.18*hit})">
      <path d="M-11 -10Q-20 -12 -18 ${-19+stride*4}M-8 -7l${-4-6*stride} 7M-6 -7l${4+5*stride} 6M6 -8l${5+6*stride} 8M5 -7l${-4-4*stride} 6" stroke-width="2.5"/>
      <path fill="var(--ink)" d="M-11 -9Q-11 -14 1 -12L7 -15Q13 -21 15 -14L18 -13Q19 -9 11 -10L7 -6Q-10 -3 -11 -9Z"/>
      <path fill="var(--ink)" d="M10 -16Q4 -19 2 ${-16-stride*3}L7 -12Z"/>
      <path stroke="var(--red)" stroke-width="3" d="M5 -14l4 5"/>
      <circle cx="12" cy="-14" r=".85" fill="var(--paper)" stroke="none"/>
    </g>
    <path opacity="${hit}" stroke-width="1.3" d="M16 -21l-2 -7M20 -20l4 -5M22 -16l6 -1"/>
  </g>`
}

function drawStage(t, sunX = 280, sunY = 155, pose = 'idle', ladder = ladderAt(sunX,sunY), actor) {
  const {turn,k,depth,x,r,edge,bottom,back,high,top} = projection(t,sunX,sunY)
  const peak=r+36*back, corner=edge+21*back
  const sideTop = high + 43 + 32 * depth
  const ink = 'var(--ink,#26231e)', paper = 'var(--paper,#f3ecdf)'
  const face = `M${x} 615L${x+8*k} ${top} ${peak} ${high} ${r} ${bottom}Z`
  const action = t>0 && actor?.action
  const closing = t>0 && actor?.returning
  const cue = closing ? 1-t : t
  const behind = (!closing && action==='pull' && t>=.49) || (action==='dog' && cue>.3)
  const easeRing = action==='umbrella' && easingAt(t)(.07,.24)
  const person = drawPerson(t,sunX,sunY,pose,ladder,actor)
  return `<g id="wall">
    ${drawShadow(t,sunX,sunY,actor?.dark)}
    ${behind?person:''}
    <path fill="${paper}" d="M${peak} ${high}L${corner} ${sideTop} ${edge-4} 618 ${r} ${bottom}Z"/>
    <path fill="${ink}" opacity="${turn}" d="M${peak} ${high}L${corner} ${sideTop} ${edge-4} 618 ${r} ${bottom}Z"/>
    ${pencilEdge(peak,high,corner,sideTop)}
    ${pencilEdge(corner,sideTop,edge-4,618)}
    ${pencilEdge(edge-4,618,r,bottom)}
    <path id="face" fill="${paper}" d="${face}"/>
    <g id="screen">${turn<.5 ? theatre(sunX,sunY,face,ladder,t && actor?.landing==='boat' ? {...actor,landing:null,lift:0} : actor) : ''}</g>
    ${pencilEdge(x,615,x+8*k,top,1+.34*back)}
    ${pencilEdge(x+8*k,top,peak,high,1.38)}
    ${pencilEdge(peak,high,r,bottom,1.25+.64*back)}
    ${pencilEdge(r,bottom,x,615)}
    ${turn >= .5 ? `<g transform="translate(${x} 0) scale(${k} 1) translate(-397 0)"><g id="shelves"></g></g>` : ''}
  </g>
  ${action==='umbrella' && t>.07 && t<.24 ? `<circle cx="${sunX}" cy="${sunY}" r="${21+33*easeRing}" opacity="${1-easeRing}" stroke="var(--red)" stroke-width="1.2"/>` : ''}
  ${behind?'':person}
  ${trigger(cue,action,closing)}`
}

// One planted shoe travels backwards in local coordinates as the body moves forward.
function gaitAt(distance,total) {
  const weight = Math.max(0,Math.min(1,distance/8,(total-distance)/8))
  const phase = (distance%16)/16
  const lift = Math.sin(Math.PI*phase)
  const planted = {x:(8-phase*16)*weight,up:0}
  const moving = {x:(16*phase*phase*(3-2*phase)-8)*weight,up:4*weight*lift}
  const leftUp = Math.floor(distance/16)%2
  return {left:leftUp?moving:planted,right:leftUp?planted:moving,weight}
}

const figureScale = 2/3
const seat = {x:1138,y:604}

function restingX(action) {
  if (action==='pull') return 282
  if (action==='push') return 369
  return action==='button' ? 335 : 298
}

function drawPerson(t,sunX,sunY,pose,ladder,actor={x:298,facing:1}) {
  const {ease,light,dx,dy,x,k,top,drive,bottom,r,edge,turn} = projection(t,sunX,sunY)
  const closing = t>0 && actor.returning
  const action = t>0 ? actor.action : null
  const cue = closing ? 1-t : t
  const cueEase = closing ? easingAt(cue) : ease
  const perched = actor.moon || actor.landing
  const sailing = action==='umbrella' && (ladder || perched)
  const auto = ['dog','button','umbrella'].includes(action)
  const remote = action==='button'
  const jumpAt = .24
  const landed = remote && cue>=jumpAt
  const pull = action==='pull'
  const around = pull && !closing
  const reach = pull ? (closing ? 397-restingX(action) : 150) : 22*figureScale
  const start = auto ? restingX(action) : 397+(pull ? reach : -reach)*(closing ? -1 : 1)
  const walk = ease(0,.165), run = ease(.815,.955)
  const push = auto ? 0 : ease(.165,.22)*(1-(around ? ease(.44,.49) : ease(.78,.815)))
  const squeeze = remote ? cueEase(.214,jumpAt)-cueEase(jumpAt,.279) : 0
  const pulse = cueEase(jumpAt,.345)
  const press = remote && !landed ? cueEase(.165,.21) : 0
  if (!sailing && ladder && t>0 && t<.165 && !closing && !landed) {
    const base = ladder.amount>=.5 ? start : actor.x+(start-actor.x)*walk
    return drawPerson(0,sunX,sunY,'idle',{...ladder,amount:ladder.amount*(1-t/.165),descending:true},{...actor,x:base})
  }
  const route = journey(!t || sailing ? ladder : null,undefined,actor.x)
  const drift = ease(.23,.88)
  const fall = !t && actor.fall
  const drop = easingAt(fall?.u || 0)
  const canopy = fall ? drop(.05,.21)*(1-drop(.9,1)) : sailing ? ease(.23,.33)*(1-ease(.86,.93)) : 0
  const distance = auto ? seat.x-start : around ? 425 : 620
  const travelX = auto ? distance*(closing ? ease(.165,.69) : ease(.31,.95)) : drive-(around ? 195*ease(.49,.72) : 0)
  const finish = seat.x-start-distance
  const teleport = landed && !closing
  const px = sailing ? route.x+(seat.x-route.x)*drift : teleport ? seat.x : route.x+(start-route.x)*walk+(landed ? 0 : travelX)+finish*run
  const base = closing && pull && r>x ? (bottom-615)*Math.max(0,1-reach/(r-x)) : bottom-615
  const rise = auto ? -11*travelX/distance : around ? -11*ease(.5,.78) : drive>283 ? Math.max(0,base-4) : 0
  const floor = route.y+(615-route.y)*walk+rise
  const py = sailing ? route.y+(seat.y-route.y)*ease(.18,.89) : teleport ? seat.y : landed ? route.y+(615-route.y)*walk : floor+(seat.y-floor)*run
  // The dog passes under the figure on the sprint and again on the rebound.
  const hop = action==='dog' ? Math.max(0,1-(Math.min(Math.abs(cue-.191),Math.abs(cue-.303))/.026)**2) : 0
  const approach = Math.abs(start-route.x)
  const steps = (d,total)=>gaitAt(d*.36,total*.36)
  const approaching = walk>0 && walk<1
  const running = approaching ? approach>100 : auto || (run>0 && run<1 && Math.abs(finish)>100)
  const travel = running ? steps : gaitAt
  const gait = teleport || sailing || (actor.lift && walk<1) ? null : approaching ? travel(approach*walk,approach) :
    !landed && travelX>0 && travelX<distance ? steps(travelX,distance) :
    run>0 && run<1 ? travel(Math.abs(finish)*run,Math.abs(finish)) : route.gait || actor.gait
  const stride = route.stride || (gait ? gait.right.x*.7 : 0)
  const climbing = route.climb>0 && (!sailing || t<.92)
  const direction = closing ? -1 : 1
  let face = climbing ? 1 : route.amount ? (ladder.descending?-1:1)*Math.sign(ladder.foot-actor.x || 1) : actor.facing
  if (!t && actor.dark && (actor.settle || pose==='sit')) face = Math.sign(sunX-px) || face
  else if (teleport || t>=.95) face = -1
  else if (sailing) face = 1
  else if (auto && t>=.165) face = landed ? 1 : direction
  else if (t>.815) face = direction*Math.sign(finish)
  else if (t>=.165) face = pull ? -direction : direction
  else if (t>0) face = direction*Math.sign(start-route.x || 1)
  const lift = (actor.lift || 0)*(1-(perched && sailing ? ease(.18,.89) : walk))
  const landing = !t && actor.landing
  const arrival = landing ? actor.arrival : 0
  const roof = landing==='roof'
  const wing = actor.moon || fall || (t && perched) ? 0 : Math.min(1,lift/24)
  const afloat = landing==='boat'
  const fold = fall?.hit ? 1-drop(0,.32) : wing*(roof ? 1-easingAt(arrival)(.22,1) : 1)
  const departure = roof ? easingAt(arrival)(.18,1) : 0
  const depth = 1-.33*(actor.approach || 0)
  const sit = (fall?.hit ? 1-drop(0,.1) : wing) || (!t && actor.settle) || (teleport ? ease(jumpAt+.05,jumpAt+.14) : pose==='sit' && !route.amount && !stride && !t ? 1 : ease(.95,1))
  const wave = !wing && !fall && ((!t && actor.kite && !actor.settle) || pose==='wave' && !route.amount && (t===0 || t===1) && !stride)
  const ink = 'var(--ink)'
  const effort = Math.sin(drive*.36*Math.PI/16)
  const hip = -16+13*sit+(route.feet ? 5 : Math.abs(stride)*.16)+push*(3+effort*.9)
  const lean = -9*canopy+6*press+push*((pull?-17:30)+effort*2) + (gait?.weight||0)*(running?14:4-2*push) + (climbing?3:0) - 9*sit
  function leg(side) {
    if (landing) {
      const hang=afloat ? easingAt(arrival)(.54,.88) : easingAt(arrival)(.08,.45)
      const knee=7+side*2
      return `M${side} ${hip}L${knee} -2l${5-5*hang+side*2} ${1+hang*(14+side*2)}h3`
    }
    if (route.feet) {
      const up=route.feet[side<0?0:1]/figureScale
      const toe=side*4+up*ladder.lean/ladder.height
      return `M${side} ${hip}L${toe*.6+5+up*.5} ${(hip-up)*.5} ${toe} ${-1-up}h3`
    }
    const shoe = side<0 ? gait?.left : gait?.right
    const foot = (shoe?.x || 0)*(t ? face : 1)*(running?1.5:1)+side*2*(1-(gait?.weight||0)) + (side<0?-7:3)*push*(1-.66*(gait?.weight||0)) + 12*sit
    const up = climbing ? canopy*(side<0 ? 5 : 1) : (shoe?.up || 0)*(running?2:1)+hop*(5+side*2)
    const knee = foot*.56+up*.8+1+push*3
    if (sit) return `M${side} ${hip}L${knee} ${hip*.56-(side>0?6:0)*sit} ${foot} -1h3`
    return `M${side} ${hip} Q${knee} ${hip*.56-up*.6} ${foot} ${-1-up}l2.3 -.2`
  }
  // Hands use the wall's actual sloped edge, independent of shoulder rotation.
  function brace(height,side) {
    const contact = pull ? 15+side*3 : drive>=283 ? 22 : direction*((x-px)/figureScale+8*k*height/(615-top))
    const angle = lean*Math.PI/180
    const sx = 12*Math.sin(angle)+2*side
    const sy = hip-12*Math.cos(angle)
    const hx = sx+(Math.min(24,contact)-sx)*push
    const hy = (sy+12)*(1-push)-(pull?20:height)*push
    const elbowY = (sy+hy)/2 + (side>0?1:4)*push
    return `<path class="palm" d="M${hx} ${hy}v${-3*push}m0 ${2*push}L${(sx+hx)/2} ${elbowY} ${sx} ${sy}"/>`
  }
  const ropeLength = reach/figureScale
  const cord = `M${18*push} ${-16-4*push}Q${(ropeLength+18)/2} ${-27+48*(1-push)} ${ropeLength} -34`
  const crossing = turn>.5 && px>r-28 && px<edge+25 && (sailing || (!auto && !around && (closing || run>0)))
  const grip = route.feet ? `M-2 -12l-6 5 1 ${-2+stride*.28}M2 -12l6 5 -1 ${-2-stride*.28}` : null
  const hand = hop ? `M2 -12l${2+5*hop} ${6-9*hop}l${1+4*hop} ${6-10*hop}` : canopy ? 'M2 -12l5 -5 3 -6' :
    wave ? 'M2 -12l6 3 5 -10' : `M2 -12l${2-stride*.52} 6l${1-stride*.36} 6`
  return `<g id="person" transform="translate(${px} ${py})" color="${ink}">
    <path opacity="${sunY>=615 || route.climb>0 ? 0 : light*Math.max(0,1-2*(actor.dark || 0))}" fill="${ink}" stroke-width=".8" d="M-3 0l${dx*.104} ${dy*.078}L4 0Z"/>
    ${crossing?`<clipPath id="side-light"><path d="M${r-px} -74h${edge-r-3}v79H${r-px}Z"/></clipPath>`:''}
    ${landed && pulse<1 ? `<g class="jump" stroke="var(--red)" stroke-width="1.6" fill="none" opacity="${1-pulse}">
      <g transform="translate(${closing?seat.x-px:start-px} ${(closing?seat.y:615)-py-14})">
        <ellipse rx="${15+9*pulse}" ry="${20*(1-pulse)}"/>
        <path d="M-20 -5l-7 -3M18 -9l6 -6M-1 -26l1 -8"/>
      </g>
      <g transform="translate(0 -14) scale(${.65+pulse})">
        <path d="M-17 -16l-9 -9M-20 -2l-13 1M-15 9l-6 4M16 -17l8 -10M22 -4l11 -2M19 9l9 5M1 -22l1 -12"/>
      </g></g>` : ''}
    ${fall?.hit && fall.u<.14 ? `<path transform="translate(${face*33} ${-lift}) scale(${face} 1)" opacity="${1-drop(.03,.14)}" stroke-width="1.5" d="M-5 -9l-9 -8M-2 -10l-2 -12M-6 7l-9 6"/>` : ''}
    ${actor.approach ? `<path fill="${ink}" opacity=".2" stroke="none" transform="translate(0 ${-lift+40*(1-actor.approach)}) scale(${face*depth} ${depth})" d="M-26 -3L34 -2L-15 11L-11 3Z"/>` : ''}
    ${fold ? `<g id="${afloat && arrival===1 ? 'skiff' : 'plane'}" transform="translate(${face*departure*295} ${-lift+(fall ? Math.min(lift,68*(1-fold)) : 0)-departure*162+15*Math.sin(departure*7)}) scale(${face*fold*depth} ${fold*depth})${roof ? ` rotate(${-22*arrival})` : ''}${fall ? ` rotate(${110*(1-fold)})` : ''}" stroke-width="1.25">
      ${paperCraft(afloat ? arrival : 0)}
    </g>` : ''}
    <g id="walker" transform="translate(0 ${-26*hop-lift}) scale(${face*(1-.94*squeeze)} ${1+.38*squeeze}) scale(${figureScale*depth})">
      ${pull && push ? `<g class="rope" opacity="${push}"><path d="${cord}" stroke="var(--paper)" stroke-width="3"/><path d="${cord}" stroke-width="1.2"/></g>`:''}
      <path stroke-width="2.65" d="${leg(-1)+leg(1)}"/>
      <g transform="translate(0 ${hip}) rotate(${lean})" fill="currentColor" stroke-width="1">
        <path d="M-2 -15Q-5 -14 -4 -9L-6 2Q-2 4 4 2L3 -12Q2 -15 -2 -15Z"/>
        <path ${!t && actor.dark && sit && !wing ? `transform="rotate(${-23*sit} 0 -14)"` : ''} d="M-1 -13L-2 -17C-6 -23 -1 -26 2 -24Q4 -23 4 -20L5 -19 4 -18Q4 -16 1 -16L1 -13Z"/>
        ${canopy ? `<g id="umbrella" transform="translate(10 -23) scale(${canopy})" stroke-width="1.3">
          <path d="M0 -26V4q0 4 -4 1" fill="none"/>
          <path d="M-28 -10Q-23 -26 0 -25Q22 -25 28 -10Q20 -15 14 -10Q7 -15 0 -10Q-7 -15 -14 -10Q-21 -15 -28 -10Z" fill="var(--red)" stroke="var(--red)"/>
          <path d="M-14 -11Q-13 -21 0 -25Q13 -21 14 -11M0 -24v13" fill="none" stroke="var(--paper)" opacity=".42" stroke-width=".8"/>
        </g>` : ''}
        ${grip ? `<path fill="none" stroke-width="2.35" d="${grip}"/>` : press ? `<g id="switch" transform="rotate(${(1-press)*42} 2 -12)" stroke-width="1.3">
          <path fill="none" stroke-width="2.4" d="M2 -12L6 -3H16M-2 -12L6 -17L14 ${-16+5*cueEase(.2,.22)}"/>
          <path fill="var(--red)" stroke="none" d="M11 -10v${-5+4*cueEase(.2,.22)}h7V-10Z"/>
          <path fill="var(--paper)" d="M8 -11h13v8H8Z"/><path d="M17 -8h2"/>
        </g>` : push===0 ? `<path fill="none" stroke-width="2.35" d="M-2 -12l${-2+stride*.66} 6l${2+stride*.36} 6${hand}"/>` : ''}
        <path fill="none" stroke-width="1.45" d="M-2 -14q-4 0 -6 2t-5 1"/>
      </g>
      ${push>0 ? `<g stroke-width="2.45">${brace(20,-1)}${brace(26,1)}</g>` : ''}
    </g>
    ${crossing?'<use href="#walker" clip-path="url(#side-light)" color="var(--paper)" stroke="var(--paper)"/>':''}
  </g>`
}

function groundY(x) {
  return 615+Math.max(0,Math.min(28,(x-397)*28/620))
}

// Test the nose against the same sloping edges used by the closed wall.
function wallContact(from,to,y,vx) {
  if (Math.abs(vx)<.18 || y>580) return null
  const {x,top,edge,high}=projection(0,0,0)
  if (vx>0 && y>=top) {
    const left=x+8*(615-y)/(615-top)-34
    if (from<=left && to>=left) return left
  }
  if (vx<0 && y>=high+43) {
    const right=edge-4*(y-high-43)/(618-high-43)+34
    if (from>=right && to<=right) return right
  }
  return null
}

function roofY(x) {
  const {top,high,r,back}=projection(0,0,0)
  return top+(high-top)*(x-405)/(r+36*back-405)
}

function clearsRoof(x,y) {
  return x>405 && x<1101 && y+13<roofY(x+34)
}

function waterY(moonY) {
  return 503-moonY*.046
}

function landingAt(x,y,speed,night,moonY) {
  if (x<430 || x>1030) return null
  const gap=y-roofY(x)
  if (Math.abs(gap)<=26 && speed<.45) return 'roof'
  if (night && y>=waterY(moonY)-50 && y<=604) return 'boat'
  return gap>30 && y<566 && speed>.62 ? 'wall' : null
}

function ladderAt(x,y,mobile=false,start=298) {
  if (x<480 || x>978 || y<316-.335*(x-405) || y>393) return null
  const top = y+(mobile ? 54 : 45)
  const reach = (615-top)*.4
  const lean = Math.max(x-1030,-reach,Math.min(reach,x-458,x-17-start))
  const foot = x-17-lean
  const height = groundY(foot)-top
  return {foot,height,lean,rungs:Math.round(height/12),amount:1}
}

function journey(ladder,amount=ladder?.amount || 0,start=298) {
  if (!amount) return {x:start,y:groundY(start),stride:0,climb:0,amount:0}
  const walk = Math.min(1,2*amount)
  const climb = Math.max(0,2*amount-1)
  // One foot holds a rung while the other passes it. The hips follow their midpoint.
  const step = climb*(ladder.rungs+1)
  const held = Math.min(ladder.rungs,Math.floor(step))
  const swing = easingAt(step-held)(.05,.95)
  const low = Math.max(0,held-1)
  const moving = low+(Math.min(ladder.rungs,held+1)-low)*swing
  const progress = (held+moving)/(2*ladder.rungs)
  const lift = (moving-held)*ladder.height/(2*ladder.rungs)*(held%2 ? -1 : 1)
  const x = start+(ladder.foot-start)*walk+ladder.lean*progress
  const y = groundY(start)+(groundY(ladder.foot)-groundY(start))*walk-ladder.height*progress
  const distance = Math.abs(ladder.foot-start)
  const gait = climb ? null : gaitAt(distance*.55*(ladder.descending ? 1-walk : walk),distance*.55)
  const feet = climb>0 && climb<1 ? [lift,-lift] : null
  return {x,y,stride:feet ? lift/figureScale : 0,climb,amount,gait,feet}
}

function theatre(x,y,face,ladder=ladderAt(x,y),actor={}) {
  const {dark=0,boat}=actor
  if (!ladder?.amount) {
    const bay = y>425 && y<615 && dark<1 ? estuary(x,y,face) : ''
    if (!dark) return bay
    return (bay ? `<g opacity="${1-dark}">${bay}</g>` : '') + nightSea(x,y,face,boat,dark,actor)
  }
  const {foot,height,lean,amount} = ladder
  const rungs = []
  for (let i=ladder.rungs;i>0;i--) {
    const n=height*i/ladder.rungs
    const a = lean*n/height, b = 12-3*n/height
    rungs.push(`M${a-b} ${-n}l${2*b} ${n%3-1}`)
  }
  return `<clipPath id="wall-cut"><path d="${face}"/></clipPath>
    ${y>425 ? estuary(x,y,face) : ''}
    <g id="ladder" clip-path="url(#wall-cut)" opacity="${Math.min(1,amount*5)}">
      <g transform="translate(${foot} ${groundY(foot)})" stroke-width="1.8">
        <path d="M-13 5L${lean-9} ${-height-6}M12 5L${lean+9} ${-height-5}"/>
        <path d="${rungs.join('')}" stroke-width="1.35"/>
        <path d="M-15 4l${lean*.38+4} ${-height*.38}M${lean+8} ${-height-2}l${-lean*.32+3} ${height*.32}" stroke-width=".75"/>
      </g>
    </g>`
}

// Distant ink ridges move less than the foreground shore.
function estuary(x,y,face) {
  const drift = (740-x)*.045
  const water = 544+(y-518)*.18
  const reveal = Math.min(1,(y-425)/76,(615-y)/44)
  const reflection = Math.max(0, Math.min(1,(x-475)/130,(995-x)/145,(550-y)/18))
  return `<clipPath id="bay-cut"><path d="${face}"/></clipPath>
  <g id="estuary" clip-path="url(#bay-cut)" opacity="${reveal}" stroke="none" fill="var(--ink)">
    <g transform="translate(0 ${water})">
      <g transform="translate(${drift} 0)">
        <path opacity=".1" d="M323 -135Q403 -140 443 -98L458 -95 474 -100Q487 -105 509 -84L526 -72 553 -78Q577 -69 585 -57L620 -39Q657 -52 668 -44L711 -29 750 -43 770 -42 798 -60 805 -59 819 -52Q844 -59 863 -75L881 -71 912 -58 965 -86 978 -85 1001 -91 1050 -99 1110 -89V-5H323Z"/>
        <path opacity=".16" d="M302 -108L442 -67 476 -71 506 -60 532 -61 565 -44 612 -43 640 -26 676 -30 720 -14 764 -26 790 -25 811 -35 838 -30 889 -48 918 -36 992 -68 1039 -66 1130 -90V-5H302Z"/>
        <path opacity=".35" d="M325 -115L400 -91 428 -62 473 -43 480 -45 495 -38 527 -35 555 -21 587 -21 644 -10 649 -5 538 -3 411 2H325Z"/>
      </g>
      <path opacity=".65" d="M338 -104L443 -58 460 -53 488 -31 514 -27 537 -18 562 -16 597 -5 643 -2 581 1 615 3 453 4 344 11Z"/>
      <path d="M333 -95L418 -45 465 -32 502 -12 536 -6 567 1 473 5 531 9 405 13 450 14 334 19Z"/>
      <path opacity=".53" d="M1130 -91L1001 -66 988 -60 970 -61 941 -40 930 -42 900 -28 851 -22 834 -15 809 -14 774 -5 745 -4 849 -3 810 0 911 1 861 4 1130 10Z"/>
      <path d="M1130 -91L1053 -75 1023 -69 1001 -53 992 -54 978 -44 950 -40 933 -30 925 -31 907 -22 889 -20 874 -11 858 -9 849 -5 916 -3 886 -2 1023 4 982 6 1130 11Z"/>
      <path stroke="var(--ink)" stroke-width="1.15" d="M893 -19l82 -21 -31 7 53 -20M441 -36l61 24 -21 -6 41 10M931 -42l13 7 18 -16M945 -42l78 -39"/>
      <path opacity=".55" stroke="var(--ink)" stroke-width="1" d="M419 19l154 -5m-55 -4h110m-80 -4h46m7 -8l173 -2m-40 7h92m44 6l127 3m-228 19l150 1m-436 9l102 -2m-179 33l136 -3m147 -14l52 -1m120 5l72 2"/>
      <path d="M387 -55L412 -68 447 -35 458 -17 480 -12 511 -3 400 8ZM474 -30l9 -27 4 31h-3l-1 4h-8ZM496 -14l5 -26 5 25h-3v5Z"/>
      <path stroke="var(--ink)" stroke-width="1.5" d="M482 -44l-9 13m12 -6l6 7m-10 -12l-6 6m9 -9l5 8m11 15l-6 5m8 -8l7 10"/>
      <g transform="translate(${x} 0)" fill="var(--red)" opacity="${reflection}">
        <path d="M-29 6l62 -.5 -29 2ZM-17 11l37 -1 -23 2ZM-35 16l57 -1 -36 2ZM-14 20h42l-24 1ZM-21 25l38 -1 -28 2ZM-9 32l31 -1 -16 2ZM-16 37l22 .4 -9 1ZM-8 47l12 -1 -6 2Z"/>
      </g>
    </g>
    <g transform="translate(${707+drift*3} ${421-(y-490)*.2})" fill="none" stroke="var(--ink)" stroke-width="1.6">
      <path d="M-22 -8q14 0 21 9 3 -9 15 -14M30 -25q5 0 11 5 4 -7 11 -8M-51 10q5 -1 10 3 1 -5 8 -7"/>
    </g>
  </g>`
}

function moonlight(x,y,tide) {
  const {top,high,r,bottom,back}=projection(0,0,0)
  const peak=r+36*back
  const roof=top+(high-top)*(x-405)/(peak-405)
  const left=405-8*(y-top)/(615-top)
  const right=peak-(peak-r)*(y-high)/(bottom-high)
  const height=tide-13-y
  const opacity=easingAt(Math.min(x-left,right-x,y-roof,height))(0,32)
  if (!opacity) return ''

  // Broken strokes lengthen as the moon rises. Keep the boat in front.
  const stretch=.42+Math.min(1,height/330)*.76
  const drift=3*Math.sin(x*.052+y*.084)
  return `<g id="moonlight" opacity="${opacity}" transform="translate(${x} 0) scale(1 ${stretch})" fill="var(--ink)" stroke="none">
    <path opacity=".43" d="M-13 -5l21 -.5 -9 1.5ZM-3 -2l18 .5 -15 1ZM-25 4l12 -1 -3 1.5Z"/>
    <path opacity=".82" d="M-12 3Q-1 -1 13 5L0 4 -8 6ZM-17 8L-3 6 9 8 -10 9 -18 11ZM-21 13L-6 11 -9 15 -16 16Z"/>
    <g transform="translate(${drift} 0)">
      <path opacity=".68" d="M-26 19l20 -2 -7 3 -10 .5ZM-18 23l11 -2 -4 3 -13 .5ZM-21 27l14 -1 -4 2ZM-15 31l6 -1 5 1Z"/>
      <path opacity=".48" d="M-31 35l19 -1 15 1 -25 1ZM8 34h12l-8 1ZM-9 40l22 -1 -16 2ZM-23 46l28 -2 -12 2Z"/>
    </g>
    <path opacity=".31" d="M-10 51l36 -1 -24 2ZM-32 57h16l-9 1ZM-11 59l27 -1 -19 2ZM-6 67l15 -1 -6 1.5ZM16 75h9l-5 1ZM-17 83l12 -.5 -8 1.5Z"/>
  </g>`
}

// Coordinates are relative to the rider. The keel stays on the water as the sides open.
function keelDepth(u) {
  return 11+15*easingAt(u)(.26,.72)
}

function paperCraft(u) {
  const ease=easingAt(u)
  const spread=ease(.2,.61), bow=ease(.38,.76)
  const angle=ease(.46,.86)*Math.PI/2
  const keel=keelDepth(u)
  const stern=`${-26-58*spread} ${-3+3*spread-14*Math.sin(Math.PI*spread)}`
  const tip=`${34-19*bow} ${-2-4*bow-9*Math.sin(Math.PI*bow)}`
  const seam=`${-11-26*spread} ${3+10*spread}`
  const base=`${-15-45*spread} ${keel}`
  const chine=`${3-12*bow} ${6.23+(keel-7.23)*bow}`
  const peak=`${-29-17*Math.cos(angle)} ${5-35*Math.sin(angle)}`
  const crease=`${1-46*spread} ${2+17*spread}`
  const hinge=`${-11-26*spread-(4+19*spread)*spread} ${3+10*spread+(keel-3-10*spread)*spread}`
  const flap=`${-15-45*spread+(18+45*spread-12*bow)*bow} ${keel+(6.23+(keel-7.23)*bow-keel)*bow}`
  const rim=`${seam} 0 ${-2.56+1.56*spread} ${tip}`
  return `<g class="paper-craft" stroke-width="1.25">
    <path fill="var(--paper)" d="M${stern}L${-11-26*spread} ${-2.75+15.75*spread} 0 ${-2.56+1.56*spread} ${tip} ${chine} ${base} ${seam}Z"/>
    ${angle ? `<path fill="var(--ink)" d="M-55 6L${peak} -15 4 -37 13Z"/>
      <path fill="var(--paper)" d="M-55 6L${peak} -37 13Z"/>
      <path fill="none" stroke-width=".8" opacity="${Math.sin(angle)}" d="M-55 9L${peak}M-51 11L-39 -2"/>` : ''}
    <path fill="var(--ink)" d="M${stern}L${seam} ${hinge}Z"/>
    <path fill="var(--paper)" d="M${rim} ${chine} ${base}Z"/>
    <path fill="var(--ink)" d="M${base}L${seam} ${flap}Z"/>
    <path stroke="none" fill="var(--red)" d="M${seam}L${base} ${crease}Z"/>
    <path d="M${rim}M${base}L${crease}" stroke-width=".9"/>
    ${bow ? `<path opacity="${bow}" d="M-24 16L1 6M-19 18L11 4M-14 20L5 10" stroke-width=".8"/>` : ''}
  </g>`
}

function nightSea(x,y,face,boat=710,dark=1,actor={}) {
  const tide = waterY(y)
  const riding=actor.landing==='boat'
  const ease=easingAt(riding ? actor.arrival : 1)
  // Leave the water clear when the plane approaches from either side.
  const moored=actor.lift && !actor.moon && !actor.fall && !actor.landing
    ? easingAt(Math.max(430-actor.x,actor.x-1030,tide-50-groundY(actor.x)+actor.lift))(0,100) : 1
  const stars = [[505,333],[523,354],[618,306],[632,281],[748,255],[811,309],[868,196],[882,215],[921,179],[937,299],[801,246],[548,390],[727,373]]
  return `<clipPath id="sea-cut"><path d="${face}"/></clipPath>
    <g clip-path="url(#sea-cut)" stroke-width="1.1" id="night-sea" opacity="${dark}">
      <g transform="translate(${(600-x)*.035} ${(300-y)*.04})" fill="var(--ink)" stroke="none">
        ${stars.map(([u,v],i)=>`<circle cx="${u}" cy="${v}" r="${i%4===0?1.7:1}" opacity="${.5+i%3*.24}"/>`).join('')}
        <path d="M811 300Q812 309 817 309Q812 309 811 318Q810 309 805 309Q810 309 811 300"/>
      </g>
      <g transform="translate(0 ${tide})">
        <path opacity=".105" fill="var(--ink)" stroke="none" d="M372 -95L449 -62 463 -65 517 -37 542 -39 621 -17 416 -9H357ZM739 -15L823 -26 886 -49 896 -47 938 -67 953 -65 989 -83 1010 -87 1130 -112V-10Z"/>
        <path opacity=".23" fill="var(--ink)" stroke="none" d="M385 -60L435 -47 485 -23 498 -24 559 -12 391 -10ZM888 -13L951 -38 975 -40 1040 -65 1134 -71V-9Z"/>
        <path opacity=".56" d="M390 -13Q493 -17 557 -14T740 -13L804 -15 902 -13 1030 -15M427 -9l112 -1M850 -10l70 -1M1024 -15l98 1M578 -11h75"/>
        <path opacity=".57" d="M417 21l86 -1m-30 4h10m24 35l51 -.5m32 -48l38 -.5m225 8l63 -1m-28 3h15m-28 40l126 -2m-273 38l74 -1m-240 26l121 -2m-156 -35l-102 1"/>
        ${moonlight(x,y,tide)}
        ${riding && actor.arrival>.22 && actor.arrival<1 ? `<ellipse cx="${actor.x}" cy="4" rx="${105*ease(.22,.88)}" ry="${9*ease(.22,.88)}" opacity="${1-ease(.34,.88)}"/>` : ''}
        <g transform="translate(${boat} 0)" opacity="${riding ? ease(.36,.85) : moored}">
          <path d="M-76 3L-27 1 20 2 66 0M-45 7l65 -1" stroke-width="1.4"/>
          ${riding || !moored ? '' : `<g transform="scale(${actor.bow || 1} ${moored}) translate(34 -26)">${paperCraft(1)}</g>`}
        </g>
      </g>
    </g>`
}
