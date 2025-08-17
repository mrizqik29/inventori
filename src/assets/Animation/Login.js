import gsap from 'gsap'

export function playLoginAnimation({ logo, title, subtitle, container }) {
  if (!container.value) return

  // Ambil semua input, checkbox, tombol
  const inputs = container.value.querySelectorAll('.input-group, .remember-me, button')
  const allElements = [title.value, subtitle.value, ...inputs]

  const tl = gsap.timeline({ defaults: { duration: 0.5, ease: 'power2.out' } })

  // 1️⃣ Logo: bounce ringan dari atas
  tl.from(logo.value, { y: -80, opacity: 0, scale: 0.6, ease: 'back.out(1.5)' })

  // 2️⃣ Container: muncul dari atas ke tengah dengan bounce ringan
  tl.from(container.value, {
    y: -150,
    opacity: 0,
    scale: 0.95,
    ease: 'back.out(1.2)',
    duration: 0.7
  }, "-=0.3") // sedikit overlap dengan logo

  // 3️⃣ Semua elemen container muncul bersamaan tapi stagger halus
  tl.from(allElements, {
    y: 10,
    opacity: 0,
    scale: 0.95,
    stagger: 0.1,
    ease: 'power1.out'
  }, "-=0.4")
}
