// Browser adaptation of QPWang66/Sisyphus 5d722a0 (geometry.py, sim.py and render.py).
const hill = (() => {
  const R=17, top=.85, dx=259.6, dy=-154, length=Math.hypot(dx,dy)
  const bumps=[[0,0],[.08,3],[.16,-2.5],[.26,4],[.34,-2],[.45,5],
    [.55,-3],[.66,3.5],[.76,-2],[.88,3],[1,0]]
  function terrain(t,height=0) {
    if (t>0) {
      const i=bumps.findIndex(([at])=>at>=t)
      const [start,a]=bumps[i-1], [end,b]=bumps[i]
      height+=a+(b-a)*(t-start)/(end-start)
    }
    return [92.4+t*dx+dy*height/length,221.2+t*dy-dx*height/length]
  }
  const outline=[1,.86,1.08,.92,1.12,.84,1.05,.90,1.1,.88].map((r,i)=>
    [R*r*Math.cos(i*Math.PI/5),R*r*Math.sin(i*Math.PI/5)]).join(' ')
  const ground=[terrain(-5.1*R/length),...bumps.map(([t])=>terrain(t))].join(' ')
  const landscape=`<circle cx="86" cy="68" r="12" fill="var(--red)" stroke="none"/>
    <path d="M9 146L48 126 97 109 136 123 176 101 202 118M220 81L277 45 317 50 356 25 436 62" opacity=".46" stroke-width="1.2"/>
    <polyline points="${ground} 362,76 372,80 382,93 398,100 414,119" stroke-width="2.5"/>`

  class Climb {
    phase='idle'
    ball=0
    man=0
    time=0
    lean=.45
    face=1
    push=1
    moving=0
    step(dt,held) {
      if (this.phase==='idle' && !held) return
      const previous=this.man
      this.time+=dt
      if (this.phase==='idle' && held) this.phase='ascend'
      if (this.phase==='ascend' || this.phase==='top') {
        if (!held) {
          this.from=this.ball
          this.phase='roll'
          this.time=0
        } else if (this.phase==='ascend') {
          this.ball=this.man=Math.min(top,this.ball+.27*(1-.5*this.ball/top)*dt)
          if (this.ball===top) {
            this.phase='top'
            this.time=0
          }
        } else {
          // The stone slips quickly, then takes three times as long to recover.
          const age=this.time%3-2
          const slip=age<0 ? 0 : Math.min(age/.25,(1-age)/.75)
          this.ball=top-.014*(1-Math.cos(Math.PI*slip))
        }
      } else if (this.phase==='roll') {
        const p=Math.min(1,this.time/(1.5*Math.max(.35,Math.sqrt(this.from/top))))
        this.ball=this.from*(1-p*p)
        if (p===1) {
          this.phase='watch'
          this.time=0
        }
      } else if (this.phase==='watch' && this.time>=1.8) {
        this.phase='return'
        this.from=this.man
        this.time=0
      } else if (this.phase==='return') {
        const p=Math.min(1,this.time/Math.max(1,5.5*this.from/top))
        const ease=p<.5 ? 2*p*p : 1-2*(1-p)**2
        this.man=this.from*(1-.55*p-.45*ease)
        if (p===1) return Object.assign(this,new Climb())
      }
      const pushing=this.phase==='ascend' || this.phase==='top'
      const downhill=!pushing && this.ball<this.man-3.05*R/length
      const lean={idle:.45,ascend:.68,top:.8,roll:.08,watch:.32,return:.25}[this.phase]
      this.face+=((downhill?-1:1)-this.face)*Math.min(1,dt*5)
      const reach=this.phase==='return' ? Math.max(0,1-this.man/.05) : Number(pushing)
      this.push+=(reach-this.push)*Math.min(1,dt*8)
      this.lean+=(lean-this.lean)*Math.min(1,dt*4)
      this.moving+=(Number(this.man!==previous)-this.moving)*Math.min(1,dt*10)
    }
    draw() {
      const {man,ball,face,push,lean,moving,time}=this
      const foot=man-4.05*R/length
      const [x,y]=terrain(foot), [bx,by]=terrain(ball,R)
      const walk=man*length*Math.PI/(R*1.25), step=Math.sin(walk)
      const brace=push*(1-moving)
      const hx=x+3*lean*push, hy=y-1.2*R+2.5*moving*step**2+brace*(2+2*Math.sin(time*7))
      const cx=hx+R*Math.sin(lean*face)+4*face*push, cy=hy-R*Math.cos(lean)
      const stride=(.35+.43*brace)*(1-moving)+step*.65*moving
      const leg=sign=>{
        const lift=Math.max(0,sign*Math.cos(walk))*moving
        const [a,b]=terrain(foot+R*stride*sign/length,7*lift)
        const bend=3+4*lift+3*Math.max(0,sign*face*stride)+push
        return `M${hx} ${hy}L${(hx+a)/2+face*bend} ${(hy+b)/2} ${a} ${b}`
      }
      const swing=moving*step*face
      const handX=(cx+face*(6-12*swing))*(1-push)+(bx-.66*R)*push
      const handY=(cy+18-5*Math.abs(swing))*(1-push)+(by+.36*R)*push
      const elbowX=(cx-face*(2+5*swing))*(1-push)+((cx+handX)/2+3)*push
      const elbowY=(cy+10)*(1-push)+((cy+handY)/2+4)*push
      const sigh=this.phase==='watch' ? Math.sin(Math.PI*time/1.8) : 0
      return `<g class="climb">
        <path d="${leg(-1)+leg(1)}" stroke-width="4.2"/>
        <path d="M${hx} ${hy}Q${(hx+cx)/2-3*push} ${(hy+cy)/2} ${cx} ${cy}v-4" stroke-width="5"/>
        <path d="M${cx} ${cy}L${elbowX} ${elbowY} ${handX} ${handY}" stroke-width="3.4"/>
        <path transform="translate(${cx+3*face*(1-push)-3*push-5*sigh} ${cy-10+3*sigh+2*lean*push})" d="M-7 0C-8 -10 6 -9 7 -2S3 8 -2 7Q-7 6 -7 0Z" stroke-width="2.3"/>
        <polygon class="rock" transform="translate(${bx} ${by}) rotate(${ball*length/R*180/Math.PI})" points="${outline}" stroke-width="2.3" fill="var(--paper)"/>
      </g>`
    }
  }
  return {Climb,box:'0 8 440 262',paths:landscape+new Climb().draw()}
})()
