function onSelect(selector, update) {
  const buttons = document.querySelectorAll(selector)
  buttons.forEach(button => {
    button.onclick = () => {
      if (button.matches('[aria-pressed=true]')) return
      buttons.forEach(item => item.setAttribute('aria-pressed', item === button))
      update(button)
    }
  })
}

onSelect('[data-filter]', button => {
  const filter = button.dataset.filter
  for (const project of document.querySelectorAll('[data-category]')) {
    project.hidden = filter !== 'all' && project.dataset.category !== filter
  }
})

const chart = document.querySelector('.chart')
const labels = chart.querySelectorAll('strong, p, span, b')
const inference = Array.from(labels, label => label.textContent)
const circuits = ['89.3%', 'Fewer matrix multiplications', 'Glynn + Gray', '100%', 'Synthesized circuit', '10.7%']
onSelect('.switch button', button => {
  const matrix = button === button.parentElement.lastElementChild
  chart.querySelector('a').href = matrix ? '#matrix' : '#decoding'
  labels.forEach((label, i) => label.textContent = (matrix ? circuits : inference)[i])
  chart.querySelectorAll('.bar').forEach((bar, i) => {
    bar.style.setProperty('--size', (matrix ? ['100%', '10.7%'] : ['32.82%', '100%'])[i])
    if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      bar.animate({clipPath: ['inset(0 100% 0 0)', 'inset(0)']}, {duration: 440, easing: 'ease-out'})
    }
  })
})
