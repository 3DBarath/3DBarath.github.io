const $ = selector => document.querySelector(selector)
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
function choices(selector, select) {
  const buttons = [...document.querySelectorAll(selector + ' button')]
  buttons.forEach((button, index) => button.onclick = () => {
    buttons.forEach(item => item.setAttribute('aria-pressed', item === button))
    select(index, button)
  })
}
function screen(image, path, label) {
  image.src = 'assets/' + path + '.jpg'
  image.alt = label
  if (motion.matches) image.animate([{opacity:.3,transform:'translateY(12px)'},{}],350)
}
const showcase = $('.showcase')
choices('.dock', (index, button) => {
  screen($('#preview'), ['hostelapp/hostel_1','connectlnx/connectlnx_send','smartexpense/expense_1'][index], button.getAttribute('aria-label'))
  showcase.style.setProperty('--accent',['#ffdc73','#aed4ff','#d4bcff'][index])
  if (motion.matches) document.querySelector('.flower use').animate([{transform:'scale(1)'},{transform:'scale(.91,1.04) rotate(15deg)'},{transform:'scale(1) rotate(30deg)'}],{duration:560,easing:'ease-in-out'})
})
showcase.onpointermove = event => {
  if (!motion.matches || event.pointerType !== 'mouse') return
  const box = showcase.getBoundingClientRect()
  const x = (event.clientX-box.left)/box.width-.5
  const y = (event.clientY-box.top)/box.height-.5
  $('.showcase .phone').style.transform = 'perspective(900px) rotateY('+x*20+'deg) rotateX('+(-y*16)+'deg)'
}
showcase.onpointerleave = () => $('.showcase .phone').style.transform = ''
choices('.tabs', (index, button) => screen($('#hostel'),'hostelapp/hostel_'+[1,4,3][index],button.textContent))
choices('.filters', index => {
  document.querySelectorAll('.links a').forEach((link,i) => link.hidden = index !== 0 && index !== (i===2 ? 2 : 1))
})
function replay(element) {
  element.classList.remove('play')
  void element.offsetWidth
  element.classList.add('play')
}
let frame
function transfer() {
  replay($('.devices'))
  cancelAnimationFrame(frame)
  const start = performance.now()
  function update(now) {
    const percent = motion.matches ? Math.min(100,Math.floor((now-start)/32)) : 100
    $('.desktop progress').value = percent
    $('.desktop output').value = percent+'%'
    if (percent<100) frame=requestAnimationFrame(update)
  }
  update(start)
}
$('#replay').onclick = transfer
$('#run').onclick = () => replay($('.terminal'))
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.click()
    observer.unobserve(entry.target)
  }
})
observer.observe($('#replay'))
observer.observe($('#run'))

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
  if ($('#preview').src !== $('#hostel').src || from.getBoundingClientRect().bottom > innerHeight) return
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

document.querySelectorAll('.buddy').forEach(buddy => {
  const svg = buddy.querySelector('svg')
  const gaze = buddy.querySelector('.gaze')
  const area = buddy.closest('section')
  area.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType !== 'mouse') return
    const box = buddy.getBoundingClientRect()
    const center = buddy.classList.contains('flower') ? .21 : .5
    const dx = event.clientX - box.left - box.width * center
    const dy = event.clientY - box.top - box.height * .42
    const distance = Math.max(45, Math.hypot(dx, dy))
    gaze.style.translate = 4*dx/distance+'px '+3*dy/distance+'px'
  })
  area.addEventListener('pointerleave', () => gaze.style.translate = '')
  buddy.onclick = () => {
    if (!motion.matches) return
    svg.animate([
      {transform:'none'},
      {transform:'translateY(4%) scale(1.08,.86)',offset:.18},
      {transform:'translateY(-7%) rotate(180deg)',offset:.53},
      {transform:'translateY(2%) rotate(360deg) scale(1.04,.94)',offset:.89},
      {transform:'rotate(360deg)'}
    ], {duration:850,easing:'ease-in-out'})
  }
})

// Move between the phone and petals without interrupting the same peek.
const flower = $('.flower')
let peekTimer
function schedulePeek(delay = 9000) {
  clearTimeout(peekTimer)
  flower.classList.remove('resting')
  if (!motion.matches || showcase.querySelector('.phone:hover, .flower:hover, .flower:focus-visible')) return
  peekTimer = setTimeout(() => {
    flower.classList.add('resting')
    peekTimer = setTimeout(() => schedulePeek(), 2350)
  }, delay)
}
for (const element of [flower, $('.showcase .phone')]) {
  element.addEventListener('pointerenter', () => schedulePeek())
  element.addEventListener('pointerleave', () => schedulePeek(650))
}
flower.addEventListener('focus', () => schedulePeek())
flower.addEventListener('blur', () => schedulePeek(650))
motion.addEventListener('change', () => schedulePeek())
schedulePeek()

// Keep native disclosure semantics while animating both directions.
for (const disclosure of document.querySelectorAll('details')) {
  const summary = disclosure.querySelector('summary')
  const content = summary.nextElementSibling
  content.style.height = '0px'
  content.style.overflow = 'hidden'

  summary.addEventListener('click', event => {
    event.preventDefault()
    if (disclosure.dataset.animating) return
    const opening = !disclosure.open
    const start = content.getBoundingClientRect().height
    disclosure.dataset.animating = 'true'
    if (opening) {
      disclosure.open = true
      content.style.height = start + 'px'
      content.style.overflow = 'hidden'
    }
    if (!motion.matches) {
      disclosure.open = opening
      content.style.height = opening ? 'auto' : '0px'
      content.style.overflow = opening ? 'visible' : 'hidden'
      delete disclosure.dataset.animating
      return
    }
    const end = opening ? content.scrollHeight : 0
    const animation = content.animate(
      [{height: start + 'px', opacity: opening ? .65 : 1},
       {height: end + 'px', opacity: opening ? 1 : .65}],
      {duration: 520, easing: 'cubic-bezier(.22,.8,.25,1)'}
    )
    animation.onfinish = () => {
      if (!opening) disclosure.open = false
      content.style.height = opening ? 'auto' : '0px'
      content.style.overflow = opening ? 'visible' : 'hidden'
      delete disclosure.dataset.animating
    }
    animation.oncancel = () => {
      content.style.height = disclosure.open ? 'auto' : '0px'
      content.style.overflow = disclosure.open ? 'visible' : 'hidden'
      delete disclosure.dataset.animating
    }
  })
}
