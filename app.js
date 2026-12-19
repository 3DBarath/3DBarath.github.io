import { initBloom } from "./src/bloom.js"
const $ = selector => document.querySelector(selector)
const lightweight = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4 || navigator.connection?.saveData
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
function choices(selector, select) {
  const buttons = [...document.querySelectorAll(selector + ' button')]
  buttons.forEach((button, index) => button.onclick = () => {
    buttons.forEach(item => item.setAttribute('aria-pressed', item === button))
    select(index, button)
  })
}
async function screen(image, path, label) {
  const src = 'assets/previews/' + path + '.webp'
  image.src = src
  image.alt = label
  if (!motion.matches) return
  try {
    await image.decode()
  } catch {
    return // A newer selection can interrupt decoding.
  }
  if (image.getAttribute('src') === src) image.animate([{opacity:.3,transform:'translateY(12px)'},{}],350)
}
const showcase = $('.showcase')
choices('.dock', (index, button) => {
  screen($('#preview'), ['hostel_1','connectlnx_send','expense_1'][index], button.getAttribute('aria-label'))
  previewRole(index)
})
showcase.onpointermove = event => {
  if (!motion.matches || event.pointerType !== 'mouse') return
  const box = showcase.getBoundingClientRect()
  const x = (event.clientX-box.left)/box.width-.5
  const y = (event.clientY-box.top)/box.height-.5
  showcase.style.setProperty('--tilt-preview', 'perspective(900px) rotateY('+x*20+'deg) rotateX('+(-y*16)+'deg)')
}
showcase.onpointerleave = () => showcase.style.removeProperty('--tilt-preview')
choices('.tabs', (index, button) => screen($('#hostel'),'hostel_'+[1,4,3][index],'GCES Hostel '+button.textContent))
choices('.filters', index => {
  document.querySelectorAll('.links a').forEach((link,i) => link.hidden = index !== 0 && index !== (i===2 ? 2 : 1))
})
function replay(element) {
  element.classList.remove('play')
  if (!motion.matches) return
  void element.offsetWidth
  element.classList.add('play')
}
const progress = $('.desktop progress')
const percentLabel = $('.desktop .percent')
const transferStatus = $('.desktop span')
let transferTimer
function transfer() {
  clearTimeout(transferTimer)
  replay($('.devices'))
  const start = performance.now()
  function update() {
    const percent = motion.matches ? Math.min(100, Math.floor((performance.now()-start)/32)) : 100
    progress.value = percent
    percentLabel.textContent = percent+'%'
    if (percent < 100) transferTimer = setTimeout(update, lightweight ? 64 : 32)
    else transferStatus.textContent = 'File received'
  }
  transferStatus.textContent = 'Receiving file'
  update()
}
$('#replay').onclick = transfer
$('#run').onclick = () => replay($('.terminal'))
// Ignore quick scrolls and let a manual replay take precedence.
const pending = new Map()
function stopAutoplay(button) {
  clearTimeout(pending.get(button))
  pending.delete(button)
  observer.unobserve(button)
}
const observer = new IntersectionObserver(entries => {
  for (const {target, intersectionRatio} of entries) {
    clearTimeout(pending.get(target))
    pending.delete(target)
    if (intersectionRatio >= .75) {
      pending.set(target, setTimeout(() => target.click(), 400))
    }
  }
}, {threshold: .75})
for (const button of [$('#replay'), $('#run')]) {
  button.addEventListener('click', () => stopAutoplay(button), {once:true})
  observer.observe(button)
}

const budget = $('.budget')
const colors = ['#9970ee','#ff957a','#48c6a3']
let amounts, category
function render() {
  const total = amounts.reduce((a,b)=>a+b)
  let angle = 0
  const slices = amounts.map((amount,i)=>{
    const start = angle
    angle += amount/total*360
    return colors[i]+' '+start+'deg '+angle+'deg'
  })
  $('.ring').style.background = 'conic-gradient('+slices.join(',')+')'
  $('.ring output').value = '₹'+amounts[category]
  $('.budget progress').value = total
  $('.budget p').textContent = '₹'+total+' of ₹5000 spent'
  $('#add').disabled = total>=5000
  $('#add').textContent = total>=5000 ? 'Limit reached' : 'Add ₹100'
}
document.querySelectorAll(".categories button").forEach((button,i) => button.style.setProperty("--slice", colors[i]))
choices('.categories', index => { category=index; render() })
$('#add').onclick = () => { amounts[category]+=100; render() }
$('#reset').onclick = () => { amounts=[1500,900,600]; $('.categories button').click() }
$('#theme').onclick = () => $('#theme').setAttribute('aria-pressed',budget.classList.toggle('dark'))
$('#reset').click()

// Carry the dashboard into its case study when both previews match.
$('.intro .pill').onclick = event => {
  if (!document.startViewTransition || !motion.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const from = $('.showcase .phone')
  const to = $('.hostel .phone')
  if (from.hidden || $('#preview').src !== $('#hostel').src || from.getBoundingClientRect().bottom > innerHeight) return
  event.preventDefault()
  from.style.viewTransitionName = 'device'
  document.startViewTransition(() => {
    from.style.viewTransitionName = ''
    to.style.viewTransitionName = 'device'
    history.pushState(null,'','#apps')
    $('#apps').scrollIntoView({behavior:'instant'})
    $('#apps').tabIndex = -1
    $('#apps').focus({preventScroll:true})
  }).finished.finally(() => { to.style.viewTransitionName = '' })
}

// Keep native disclosure semantics while animating both directions.
for (const disclosure of document.querySelectorAll('details')) {
  const summary = disclosure.querySelector('summary')
  const content = summary.nextElementSibling
  let animation

  summary.addEventListener('click', event => {
    if (!motion.matches) return
    event.preventDefault()
    disclosure.classList.toggle('closing', animation
      ? animation.playbackRate > 0
      : disclosure.open)

    if (animation) {
      animation.reverse()
      return
    }

    const opening = !disclosure.open
    disclosure.open = true
    const height = content.getBoundingClientRect().height
    animation = content.animate([
      { height: '0px', opacity: 0 },
      { height: height + 'px', opacity: 1 }
    ], {
      duration: 420,
      easing: 'cubic-bezier(.4,0,.2,1)',
      fill: 'both'
    })
    if (!opening) {
      animation.currentTime = 420
      animation.reverse()
    }
    animation.onfinish = () => {
      disclosure.open = animation.playbackRate > 0
      disclosure.classList.remove('closing')
      animation.cancel()
      animation = null
    }
  })
}

const previewRole = initBloom(motion)

// ponytail: free no-signup counter; swap to own backend if abacus disappears.
const visits = $('.visits')
if (visits) {
  const show = value => visits.textContent = 'visits: ' + Number(value).toLocaleString('en-US')
  const cached = localStorage.getItem('visits')
  if (cached) show(cached)
  fetch('https://abacus.jasoncameron.dev/hit/3dbarath/portfolio')
    .then(response => response.json())
    .then(({value}) => {
      localStorage.setItem('visits', value)
      show(value)
    })
    .catch(() => { if (!cached) visits.remove() })
}

// ponytail: Flag Counter has no API/CORS, so its public countries page is read via r.jina.ai.
const countriesEl = $('.countries')
if (countriesEl) {
  const endpoint = 'https://r.jina.ai/https://s05.flagcounter.com/countries/Zehn/'
  const renderCountries = list => {
    countriesEl.replaceChildren()
    const label = document.createElement('span')
    label.textContent = 'visitors:'
    countriesEl.append(label)
    for (const {code, name, count} of list.slice(0, 5)) {
      const item = document.createElement('span')
      const flag = document.createElement('img')
      flag.src = 'https://flagcdn.com/20x15/' + code + '.png'
      flag.alt = ''
      flag.width = 16
      flag.height = 12
      flag.onerror = () => flag.remove()
      item.append(flag, name + ' ' + count)
      countriesEl.append(item)
    }
    if (list.length > 5) {
      const more = document.createElement('span')
      more.textContent = '+' + (list.length - 5) + ' more'
      countriesEl.append(more)
    }
    countriesEl.hidden = false
  }
  const parseCountries = html => {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const list = []
    for (const link of doc.querySelectorAll('a[href*="expand_country"]')) {
      const code = /expand_country\("([a-z]{2})"/i.exec(link.getAttribute('href') || '')?.[1]?.toLowerCase()
      const row = link.closest('tr')
      const nameLink = row?.querySelector('u')
      const name = nameLink?.textContent.trim()
      if (!code || !name || list.some(item => item.code === code)) continue
      let cell = nameLink.closest('td')?.nextElementSibling
      while (cell && !/^\d+$/.test(cell.textContent.trim())) cell = cell.nextElementSibling
      list.push({code, name, count: cell ? Number(cell.textContent.trim()) : 0})
    }
    return list.sort((a, b) => b.count - a.count)
  }
  const cached = JSON.parse(localStorage.getItem('flagcounter') || 'null')
  if (cached?.list?.length) renderCountries(cached.list)
  if (!cached || Date.now() - cached.at > 10 * 60 * 1000) {
    fetch(endpoint, {headers: {'X-Return-Format': 'html'}})
      .then(response => response.ok ? response.text() : Promise.reject())
      .then(html => {
        const list = parseCountries(html)
        if (!list.length) return
        localStorage.setItem('flagcounter', JSON.stringify({at: Date.now(), list}))
        renderCountries(list)
      })
      .catch(() => { if (!cached?.list?.length) countriesEl.remove() })
  }
}
