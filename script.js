const slides = [...document.querySelectorAll('.slide')]
const dots = [...document.querySelectorAll('.rail-nav__dot')]
const prevButton = document.getElementById('prevButton')
const nextButton = document.getElementById('nextButton')
const slideCounter = document.getElementById('slideCounter')
const warp = document.getElementById('warp')
const body = document.body
const factsToggle = document.getElementById('factsToggle')
const factsModal = document.getElementById('factsModal')
const factsClose = document.getElementById('factsClose')
const modalBackdrops = [...document.querySelectorAll('[data-close-modal]')]

let currentIndex = 0
let isLocked = false
let wheelLocked = false

const total = slides.length

function countText(value, max) {
  return `${String(value + 1).padStart(2, '0')} / ${String(max).padStart(2, '0')}`
}

function updateSlides() {
  slides.forEach((slide, index) => {
    slide.classList.toggle('is-active', index === currentIndex)
  })

  dots.forEach((dot, index) => {
    dot.classList.toggle('is-active', index === currentIndex)
  })

  slideCounter.textContent = countText(currentIndex, total)
  body.dataset.theme = String(currentIndex)
}

function playWarp() {
  if (!warp) return
  warp.classList.remove('is-active')
  void warp.offsetWidth
  warp.classList.add('is-active')

  window.setTimeout(() => {
    warp.classList.remove('is-active')
  }, 720)
}

function goTo(targetIndex) {
  if (isLocked) return
  if (targetIndex < 0 || targetIndex >= total) return
  if (targetIndex === currentIndex) return

  isLocked = true
  playWarp()

  window.setTimeout(() => {
    currentIndex = targetIndex
    updateSlides()
  }, 150)

  window.setTimeout(() => {
    isLocked = false
  }, 730)
}

function next() {
  if (currentIndex < total - 1) goTo(currentIndex + 1)
}

function prev() {
  if (currentIndex > 0) goTo(currentIndex - 1)
}

function openFacts() {
  factsModal.classList.add('is-open')
  factsModal.setAttribute('aria-hidden', 'false')
}

function closeFacts() {
  factsModal.classList.remove('is-open')
  factsModal.setAttribute('aria-hidden', 'true')
}

nextButton.addEventListener('click', next)
prevButton.addEventListener('click', prev)
factsToggle.addEventListener('click', openFacts)
factsClose.addEventListener('click', closeFacts)
modalBackdrops.forEach((item) => item.addEventListener('click', closeFacts))

dots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const index = Number(dot.dataset.goTo)
    if (!Number.isNaN(index)) goTo(index)
  })
})

window.addEventListener('keydown', (event) => {
  if (factsModal.classList.contains('is-open') && event.key === 'Escape') {
    closeFacts()
    return
  }

  if (factsModal.classList.contains('is-open')) return

  if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
    event.preventDefault()
    next()
  }

  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'PageUp') {
    event.preventDefault()
    prev()
  }

  if (event.key === 'Home') {
    event.preventDefault()
    goTo(0)
  }

  if (event.key === 'End') {
    event.preventDefault()
    goTo(total - 1)
  }
})

window.addEventListener('wheel', (event) => {
  if (factsModal.classList.contains('is-open')) return

  event.preventDefault()
  if (wheelLocked || isLocked) return

  wheelLocked = true
  window.setTimeout(() => {
    wheelLocked = false
  }, 720)

  if (event.deltaY > 0) next()
  if (event.deltaY < 0) prev()
}, { passive: false })

let touchStartY = 0
let touchEndY = 0

window.addEventListener('touchstart', (event) => {
  touchStartY = event.changedTouches[0].clientY
}, { passive: true })

window.addEventListener('touchend', (event) => {
  if (factsModal.classList.contains('is-open')) return

  touchEndY = event.changedTouches[0].clientY
  const delta = touchStartY - touchEndY

  if (Math.abs(delta) < 40 || isLocked) return
  if (delta > 0) next()
  if (delta < 0) prev()
}, { passive: true })

updateSlides()
