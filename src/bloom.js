import { initPreviews } from "./previews.js"

// All artwork uses the same 100-unit face, including the smaller About flower.
const outfits = {
  android: ['Android Developer', 'happy', `
    <g fill="#a0ef77" stroke-width="4">
      <g class="antenna" style="transform-origin:31px 18px">
        <path d="M31 18Q27 6 19 0" fill="none"/><circle cx="18" cy="-1" r="6"/>
      </g>
      <g class="antenna" style="transform-origin:69px 18px">
        <path d="M69 18Q73 6 81 0" fill="none"/><circle cx="82" cy="-1" r="6"/>
      </g>
    </g>`],
  research: ['ML Researcher', 'thinking', `
    <g fill="#fff" fill-opacity=".25" stroke-width="4">
    <circle cx="32" cy="42" r="14"/><circle cx="68" cy="42" r="14"/></g>
    <path d="M46 41q4-4 8 0M18 40l-8-3m72 3 8-3"/>
    <path stroke="#fff" stroke-width="3" d="m22 39 6-6m30 6 6-6"/>`],
  optimization: ['ML Optimization Engineer', 'focused', `
    <path fill="#ff9956" fill-opacity=".25" d="M11 28h78l-6 26H57l-7-7-7 7H17Z"/>
    <path stroke-width="4" d="m28 15 19-17 20 13M28 15l39-4"/>
    <g fill="#ff9956"><circle cx="28" cy="15" r="5"/><circle cx="47" cy="-2" r="5"/><circle cx="67" cy="11" r="5"/></g>`],
  systems: ['Systems Engineer', 'focused', `
    <g stroke-linejoin="round">
      <path fill="#ffb536" d="M10 16C12-26 88-26 90 16Z"/>
      <path fill="#ffda69" d="M42 10 40-14Q50-19 60-14L58 10"/>
      <path stroke="#fff2b0" d="M22 7Q24 0 30-3"/>
      <path fill="#ffcd4b" d="M8 13Q50 8 92 13Q99 15 96 23Q50 19 4 23Q1 15 8 13Z"/>
    </g>`],
  agents: ['Agentic Workflow Developer', 'curious', `
    <path d="M8 43C-2 -17 99 -17 91 43M92 52q0 19-19 19"/>
    <g fill="#bd9afa"><rect x="1" y="31" width="15" height="26" rx="7"/><rect x="84" y="31" width="15" height="26" rx="7"/><circle cx="72" cy="70" r="4"/></g>
    ${[24,50,76].map((x,i)=>`<g class="agent" transform="translate(${x} ${i===1?-17:-6})" stroke-width="3"><rect x="-10" y="-8" width="20" height="16" rx="6" fill="#e0ceff"/><path d="M-3 -1v2m6-2v2"/></g>`).join('')}`],
  backend: ['Backend Developer', 'content', `
    ${[0,15].map(y=>`<g transform="translate(17 ${y-6})" stroke-width="4"><rect width="65" height="15" rx="4" fill="#8be0ce"/><path d="M9 7h14m25 0h1m7 0h1"/></g>`).join('')}`],
  tools: ['Developer Tools Engineer', 'smug', `
    <rect x="17" y="-9" width="65" height="33" rx="8" fill="#24342b"/>
    <path stroke="#b5ef81" d="m32 1 8 7-8 7m19 0h13"/>`]
}
const roles = Object.keys(outfits)

const open = 'M33 37v9M67 37v9'
const joy = 'M26 43q7-12 14 0M60 43q7-12 14 0'
const closed = 'M26 42q7 6 14 0M60 42q7 6 14 0'
const smile = 'M33 61Q50 81 67 61'
// Eyes, mouth, petal spread, tilt, optional eyebrows and cheeks.
const moods = {
  happy: [open, smile, 1, 0],
  content: [closed, smile, 1, 4],
  proud: [joy, 'M32 60Q50 87 68 60Z', 1.04, 8],
  curious: [open, 'M42 64q10 5 18-2', 1.01, 14, 'M22 29q7-8 17-6'],
  thinking: ['M33 34v7M67 34v7','M43 66l14-3',1,-6,'M58 22l15 4'],
  focused: ['M33 40v6M67 40v6','M41 64h18',.98,6,'M24 29l15 5m22 0 15-5'],
  smug: ['M26 40h14M67 39v7','M38 63q18 10 27-4',1.02,-5],
  surprised: ['M33 35v13M67 35v13','M44 66a6 7 0 1 0 12 0a6 7 0 1 0-12 0',1.055,10],
  shy: [closed,'M42 65q8 6 16 0',.96,-9,'','M18 55h9m46 0h9'],
  sleepy: [closed,'M44 65h12',.96,20],
  asleep: [closed,'M47 66h6',.94,28],
  dizzy: ['M26 36l13 12m0-12L26 48m34-12 13 12m0-12L60 48','M34 65q8-9 16 0t16 0',.97,17],
  wink: ['M26 43q7-12 14 0M67 37v9',smile,1.02,-4]
}

function character(button, motion, onReturn) {
  const svg = button.querySelector('svg')
  // Repeat the first lobe of the original outline around an overlapping core.
  const petals = Array.from({length:12}, (_,i)=>`
    <g transform="rotate(${30*i} 50 50)">
      <g class="petal" style="--lag:${Math.abs(i-9)*12}ms"><path d="M50 50L49.9 6C53.202 -.899 72.676 4.319 72.1 11.9Z"/>
      ${i===9 || i===10 ? '<path class="tip" fill="url(#android-tip)" d="M50 50L49.9 6C53.202 -.899 72.676 4.319 72.1 11.9Z"/>' : ''}</g>
    </g>`).join('')
  svg.innerHTML = `<g class="body"><circle class="core" cx="50" cy="50" r="41"/>${petals}</g>
    <g class="peek"><g class="face" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">
      <g class="pose"><g class="gaze"><path class="eyes" stroke-width="7"/><path class="brows" stroke-width="4"/></g>
      <path class="mouth"/><path class="cheeks" stroke="#f47c68" stroke-width="7"/>
      <g class="gear" stroke-width="4"/></g>
    </g></g>`
  const find = name => svg.querySelector('.'+name)
  const gear = find('gear')
  let base = 'happy', recovery, taps = 0, lastTap = 0
  function express(name) {
    const android = button.dataset.outfit==='android'
    const [eyes,mouth,spread,tilt,brows='',cheeks=android?'M19 55h6m50 0h6':''] = moods[name]
    find('eyes').setAttribute('stroke-width',android && name==='happy' ? '10' : '7')
    for (const [part,d] of Object.entries({eyes,mouth,brows,cheeks})) find(part).setAttribute('d',d)
    button.style.setProperty('--spread',spread)
    button.style.setProperty('--tilt',tilt+'deg')
    button.dataset.emotion = name
  }
  function animate(node, frames, duration) {
    if (!motion.matches || !button.classList.contains('awake')) return
    node.getAnimations().forEach(a=>a.cancel())
    node.animate(frames,{duration,easing:'ease-in-out'})
  }
  function react(name, ms=1100) {
    clearTimeout(recovery)
    express(name)
    recovery = setTimeout(()=>express(base),ms)
  }
  function wiggle() {
    gear.querySelectorAll('.antenna').forEach((stem,i)=>{
      const sign = i ? 1 : -1
      animate(stem,[{}, {rotate:sign*24+'deg'}, {rotate:sign*-13+'deg'}, {rotate:sign*6+'deg'},{}],480+i*170)
    })
  }
  function dress(role) {
    button.dataset.outfit = role
    clearTimeout(recovery)
    const [,mood,art] = outfits[role]
    base = mood
    gear.innerHTML = art
    express(base)
    animate(gear,[{translate:'0 -18px',opacity:0},{translate:'0 4px',rotate:'4deg'},{}],510)
    // Each outfit has its own brief bit of business after landing.
    const detail = gear.lastElementChild
    if (role==='android') wiggle()
    if (role==='research') animate(gear,[{translate:'0 -16px'}, {translate:'0 5px',rotate:'5deg'}, {translate:'0 5px'},{}],980)
    if (role==='optimization') animate(detail,[{translate:'0 -14px'},{}],710)
    if (role==='systems') animate(gear,[{}, {translate:'0 5px'}, {rotate:'-4deg'},{}],880)
    if (role==='backend') animate(detail,[{translate:'25px 0',opacity:0},{}],840)
    if (role==='tools') animate(detail,[{strokeDasharray:'0 60'},{strokeDasharray:'60 0'}],980)
    gear.querySelectorAll('.agent').forEach((agent,i)=>animate(agent,[{}, {translate:'0 -12px'},{}],650+i*240))
  }
  function look(x=0,y=0) {
    find('gaze').style.translate = x*4+'px '+y*4+'px'
  }
  let burstingUntil = 0, returnTimer
  function burst() {
    const duration = 1450
    burstingUntil = performance.now()+duration
    // Change outfits while the face is hidden.
    returnTimer = setTimeout(()=>{
      const previous = button.dataset.outfit
      const choices = roles.filter(key=>key!==previous && outfits[key][1]!==outfits[previous]?.[1])
      const next = choices[Math.floor(Math.random()*choices.length)]
      if (onReturn) onReturn(next)
      else dress(next)
      react(['wink','proud','curious'][Math.floor(Math.random()*3)],1800)
    },duration*.5)
    find('body').getAnimations().forEach(a=>a.cancel())
    // Each lobe has a rotated local frame, so moving up scatters it radially.
    svg.querySelectorAll('.petal').forEach((petal,i)=>{
      const distance = 39 + (i*7)%13
      animate(petal,[
        {}, {scale:'.83',offset:.12},
        {translate:`${distance*.27}px -${distance}px`,rotate:'18deg',scale:'.51',offset:.32},
        {translate:`${distance*.36}px -${distance+6}px`,rotate:'36deg',scale:'.25',opacity:0,offset:.55},
        {scale:'.3',opacity:0,offset:.64},
        {scale:'1.08',opacity:1,offset:.88},{}
      ],duration)
    })
    for (const part of ['core','pose']) animate(find(part),[
      {},{scale:'.82',offset:.12},{scale:'1.12',offset:.18},
      {scale:'0',opacity:0,offset:.29},{scale:'0',opacity:0,offset:.63},
      {scale:'1.12',opacity:1,offset:.85},{}
    ],duration)
  }
  if (button.matches('button')) button.onclick = () => {
    const now = performance.now()
    if (now<burstingUntil) return
    taps = now-lastTap<750 ? taps+1 : 1
    lastTap = now
    wiggle()
    // Keep the softer expression after the tap reaction fades, until the next outfit.
    if (base === 'focused') base = 'happy'
    const soothe = ['focused','dizzy','surprised'].includes(button.dataset.emotion)
    const reaction = ['proud','surprised','wink','dizzy','happy'][taps-1]
    react(soothe ? 'happy' : reaction,1450)
    if (taps===5) {
      taps = 0
      if (motion.matches && button.classList.contains('awake')) burst()
      return
    }
    animate(find('body'),[{}, {scale:'1.06 .87'}, {scale:'.96 1.06',rotate:taps===3?'180deg':'-5deg'}, {rotate:taps===3?'360deg':'0deg'}],taps===3?790:510)
  }
  express(base)
  function suspend() {
    clearTimeout(returnTimer)
    taps = burstingUntil = 0
    clearTimeout(recovery)
    express(base)
    svg.getAnimations({subtree:true}).forEach(a=>a.cancel())
    look()
  }
  return {button,svg,express,react,dress,look,animate,find,suspend}
}

export function initBloom(motion) {
  const select = selector=>document.querySelector(selector)
  const hero = character(select('.flower'), motion, showRole)
  const friend = character(select('.friend'), motion)
  const stage = select('.showcase')
  const renderPreview = initPreviews(stage,motion)
  const title = select('.roles h2 span')
  const dock = stage.querySelector('.dock')
  let pinned = false
  let role = 'android', active = false, rotation, idle, swap
  let lastActivity = Date.now(), lastIdle = -1
  function fit() {
    const available = select('.roles').clientWidth - 2
    title.style.fontSize = ''
    if (title.offsetWidth > available) title.style.fontSize = available/title.offsetWidth+'em'
  }
  new ResizeObserver(fit).observe(select('.roles'))
  document.fonts.ready.then(fit)
  document.fonts.addEventListener("loadingdone",fit)

  function showRole(next,app) {
    clearTimeout(swap)
    renderPreview(next,app)
    role = next
    title.textContent = outfits[role][0]
    fit()
    hero.look()
    hero.dress(role)
    hero.animate(title,[{opacity:.2,translate:'0 5px'},{}],310)
    schedule()
  }
  function schedule() {
    clearTimeout(rotation)
    if (!active) return
    if (pinned) return
    rotation = setTimeout(()=>{
      hero.look(0,-1)
      hero.react('content',400)
      hero.animate(hero.find('peek'),[{}, {translate:'13px 2px'},{}],720)
      swap = setTimeout(()=>showRole(roles[(roles.indexOf(role)+1)%roles.length]),350)
    },3150)
  }

  function rest() {
    clearTimeout(idle)
    if (!active) return
    const elapsed = Date.now()-lastActivity
    if (elapsed>=90000) {
      hero.express('asleep')
      return
    }
    if (elapsed>=70000) {
      hero.express('sleepy')
    } else {
      const choice = (lastIdle+1+Math.floor(Math.random()*3))%4
      lastIdle = choice
      if (choice===0) hero.animate(hero.find('peek'),[{}, {translate:'18px 0'}, {translate:'18px 0'},{}],1900)
      if (choice===1 && role==='android') hero.animate(hero.find('antenna'),[{}, {rotate:'-48deg'}, {rotate:'12deg'},{}],950)
      else if (choice===1) hero.animate(hero.find('gear'),[{}, {translate:'0 5px',rotate:'6deg'},{}],650)
      if (choice===2) hero.react('wink')
      if (choice===3) hero.react('thinking')
    }
    idle = setTimeout(rest,10000)
  }
  function activity() {
    if (!active) return
    if (Date.now()-lastActivity>=70000) hero.react('surprised',700)
    lastActivity = Date.now()
    clearTimeout(idle)
    idle = setTimeout(rest,10000)
  }

  const visible = new Set()
  const projects = new Set()
  function addProject(selector,role,duration) {
    const control = select(selector)
    const mark = document.createElement('span')
    mark.className = 'project-bloom'
    mark.setAttribute('aria-hidden','true')
    mark.innerHTML = '<svg viewBox="0 0 100 100"></svg>'
    control.append(mark)
    const actor = character(mark,motion)
    actor.dress(role)
    projects.add(actor)
    let finish
    actor.cancelFinish = ()=>clearTimeout(finish)
    control.addEventListener('click',()=>{
      clearTimeout(finish)
      const delay = motion.matches ? duration : 0
      actor.react('focused',delay)
      finish = setTimeout(()=>{
        actor.react('proud',1800)
        actor.animate(actor.find('body'),[{}, {scale:'1.12'},{}],400)
      },delay)
    })
  }
  addProject('#run','tools',1800)
  addProject('#replay','systems',3200)
  addProject('.filters button:last-child','research',280)

  function refresh() {
    const previous = active
    const enabled = motion.matches && !document.hidden
    active = enabled && visible.has(hero.button)
    for (const actor of [hero,friend,...projects]) {
      const awake = enabled && visible.has(actor.button)
      if (!awake && actor.button.classList.contains('awake')) {
        actor.cancelFinish?.()
        actor.suspend()
      }
      actor.button.classList.toggle('awake',awake)
    }
    if (!active) title.getAnimations().forEach(a=>a.cancel())
    if (!visible.has(hero.button)) pinned = false
    if (previous===active) return
    clearTimeout(idle)
    clearTimeout(swap)
    hero.dress(role)
    lastActivity = Date.now()
    schedule()
    if (active) idle = setTimeout(rest,10000)
  }
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target)
      else visible.delete(entry.target)
    }
    refresh()
  })
  for (const actor of projects) observer.observe(actor.button)
  for (const actor of [hero,friend]) {
    const button = actor.button
    observer.observe(button)
    button.setAttribute('aria-label',actor===hero ? 'Play with Bloom the flower' : 'Play with Bloom in About')
    button.addEventListener('pointerenter',()=>{
      if (button.classList.contains('awake')) actor.react('curious')
    })
    button.addEventListener('focus',()=>{
      if (button.matches(':focus-visible')) actor.react('shy')
    })
    const section = button.closest('section')
    section.addEventListener('pointermove',event=>{
      if (event.pointerType!=='mouse' || !button.classList.contains('awake')) return
      const box = button.getBoundingClientRect()
      const x = event.clientX-box.left-box.width*(actor===hero ? .18 : .5)
      const y = event.clientY-box.top-box.height*.45
      const distance = Math.max(60,Math.hypot(x,y))
      actor.look(x/distance,y/distance)
    })
    section.addEventListener('pointerleave',()=>actor.look())
  }
  function resumeRotation() {
    if (!pinned) return
    pinned = false
    schedule()
  }
  dock.addEventListener('focusin',()=>{
    pinned = true
    clearTimeout(rotation)
    clearTimeout(swap)
  })
  dock.addEventListener('focusout',event=>{
    if (!dock.contains(event.relatedTarget)) resumeRotation()
  })
  stage.addEventListener('pointerleave',event=>{
    if (event.pointerType === 'mouse' && !dock.matches(':has(:focus-visible)')) resumeRotation()
  })
  document.addEventListener('pointerdown',event=>{
    if (!stage.contains(event.target)) resumeRotation()
  })
  hero.button.addEventListener('click',()=>{
    pinned = false
    activity()
    clearTimeout(swap)
    hero.look()
    schedule()
  })
  for (const event of ['pointerenter','pointerleave','pointerdown','focusin','focusout']) stage.addEventListener(event,activity)
  stage.addEventListener('pointermove',()=>{
    if (Date.now()-lastActivity>1000) activity()
  })
  hero.dress(role)
  document.addEventListener('visibilitychange',refresh)
  motion.addEventListener('change',refresh)
  refresh()
  // Meet Bloom again in About, remembering the last project explored.
  const remember = role=>{friend.dress(role);friend.react('proud')}
  select('#run').addEventListener('click',e=>{if(e.isTrusted) remember('tools')})
  select('#replay').addEventListener('click',e=>{if(e.isTrusted) remember('systems')})
  select('#add').addEventListener('click',()=>remember('android'))
  select('.filters button:last-child').addEventListener('click',()=>remember('research'))
  select('footer').addEventListener('pointerenter',()=>friend.react('wink'))
  return index=>{
    pinned = true
    showRole('android',index)
    const selected = index===1 ? 'systems' : 'android'
    hero.react('proud',950)
    remember(selected)
  }
}
