// Illustrations, not live measurements. All share a 300 × 340 drawing area.
const ink = '#182d26'
const mint = '#b7ef87'
const sky = '#9ad8ff'
const lilac = '#c6afff'
const paper = '#fffdf4'
const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const box = (x,y,w,h,r,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const line = (d,color=ink,width=4,cls='') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" class="${cls}"/>`
const label = (x,y,text,color=ink,size=16) => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" stroke="none">${text}</text>`
const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('')

function research() {
  return `
    ${box(39,34,231,284,14,'#8972c5')}
    ${box(30,25,230,284,14,paper)}
    ${repeat(8,i=>box(18,49+i*32,27,10,5,lilac))}
    ${label(62,67,'XSum',ink,25)}
    ${label(62,89,'Model depth','#5d5480',15)}
    ${repeat(5,i=>line('M66 '+(118+i*28)+'h168','#ddd6ec',2))}
    ${line('M66 111V230H236')}
    ${line('M76 210L106 184 136 194 166 147 196 155 227 121','#8153c7',5,'trace')}
    ${[210,184,194,147,155,121].map((y,i)=>dot(76+i*30,y,5,lilac)).join('')}
    ${line('M67 259h62m-62 14h98','#a497c0',5)}
    <g transform="rotate(16 224 243)">
      ${box(215,179,18,98,4,'#ffd16f')}
      <path d="M215 277h18l-9 20Z" fill="#ffdcb2"/>
      ${line('M215 195h18M224 293v4')}
    </g>`
}

function optimization() {
  const columns = [[64,3],[121,5],[179,4],[236,2]]
  const points = columns.map(([x,n])=>Array.from({length:n},(_,i)=>[x,175+(i-(n-1)/2)*33]))
  const edges = points.slice(1).map((col,i)=>col.map(p=>points[i].map(q=>
    line('M'+q+'L'+p,'#758d86',1.5)).join('')).join('')).join('')
  return `
    ${repeat(8,i=>line(`M${64+24*i} 42v252M17 ${88+24*i}h266`,ink,9))}
    ${box(26,56,248,228,26,'#f99c52')}
    ${box(35,65,230,209,20,ink)}
    ${edges}
    ${line('M64 175L121 142 179 158.5 236 191.5','#ffb668',5,'trace')}
    ${points.map((col,i)=>col.map(([x,y])=>dot(x,y,9,i===1?'#ffb668':paper)).join('')).join('')}`
}

function systems() {
  return `
    ${box(121,229,58,64,9,'#839caa')}
    ${box(81,284,138,15,7,sky)}
    ${box(12,56,276,202,19,'#91bdd8')}
    ${box(12,49,276,202,19,sky)}
    ${box(23,60,254,156,12,ink)}
    ${label(40,91,'CPU',sky)}${label(40,166,'RAM',mint)}
    ${line('M40 130h24l15-18 16 9 18-34 13 52 18-31 16 11 15-6 15 10 23-40 14 41h30',sky,4,'trace')}
    ${repeat(17,i=>box(39+13*i,180,12,19,3,i<11?mint:'#546962'))}
    ${dot(149,233,5,paper)}`
}

function agents() {
  function bot(x,y,fill,scale=1) {
    return `<g transform="translate(${x} ${y}) scale(${scale})"><g class="worker">
      ${line('M0 -27v-12')}${dot(0,-40,6,fill)}
      ${box(-42,-26,84,61,21,fill)}
      ${box(-32,-16,64,36,14,ink)}
      ${line('M-12 -2v8M12 -2v8',paper,6)}
      ${line('M-13 27h26',ink,3)}
    </g></g>`
  }
  return `
    ${line('M150 125V180H52V239M150 180V239M150 180H248V239',ink,9)}
    ${line('M150 125V180H52V239M150 180V239M150 180H248V239',paper,3,'trace')}
    ${dot(150,180,8,lilac)}
    ${bot(150,95,lilac,1.42)}
    ${bot(52,249,sky)}${bot(150,249,mint)}${bot(248,249,'#ffa97e')}`
}

function backend() {
  return repeat(3,i=>`<g transform="translate(0 ${i*79})">
    <path d="M28 68L52 42H250L273 68V122H28Z" fill="#63ad9d"/>
    ${box(23,65,254,66,13,'#a2e8d8')}
    ${box(36,80,150,35,8,ink)}
    ${repeat(9,j=>line('M'+(50+15*j)+' 89v17','#658a80',5))}
    ${dot(217,98,8,paper)}
    <g class="signal">${dot(247,98,8,mint)}</g>
  </g>`)
}

function tools() {
  return `
    ${box(19,67,268,219,16,'#66a576')}
    ${box(12,57,268,219,16,ink)}
    <path d="M12 95V73Q12 57 28 57H264Q280 57 280 73V95Z" fill="#eaf3db"/>
    ${['#ff9887','#ffda75',mint].map((c,i)=>dot(33+i*19,76,5,c)).join('')}
    ${label(106,82,'Aztrox',ink,17)}
    ${label(31,132,'$ aztrox release',paper,19)}
    ${['Build','Sign','Publish'].map((name,i)=>`<g class="step" style="--delay:${i*300}ms">
      ${line(`M33 ${159+31*i}l5 5 10-12`,mint,3)}
      ${label(61,165+i*31,name,mint,18)}
    </g>`).join('')}
    ${line('M33 246l6 5-6 5',paper,3)}${box(50,250,12,5,1,mint)}`
}

const drawings = {research,optimization,systems,agents,backend,tools}

export function initPreviews(stage,motion) {
  const phone = stage.querySelector('.phone')
  const art = stage.querySelector('.role-art')
  const dock = stage.querySelector('.dock')
  const apps = dock.querySelectorAll('button')
  let selected = 0
  stage.dataset.role = 'android'
  return (role,app=selected)=>{
    selected = app
    const android = role==='android'
    stage.dataset.role = role
    apps.forEach((button,i)=>button.setAttribute('aria-pressed',android && i===selected))
    dock.hidden = !android
    phone.hidden = !android
    art.toggleAttribute('hidden',android)
    art.innerHTML = android ? '' : drawings[role]()
    const target = android ? phone : art
    if (motion.matches) {
      target.getAnimations().forEach(a=>a.cancel())
      target.animate([{opacity:0,scale:'.72',rotate:'-7deg'},{opacity:1,scale:'1.035',offset:.75},{}],
        {duration:440,easing:'cubic-bezier(.22,.7,.25,1)'})
    }
  }
}
