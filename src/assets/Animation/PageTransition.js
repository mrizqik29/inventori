// src/animations/PageTransition.js
import gsap from 'gsap'

/**
 * Fungsi fleksibel untuk page transition
 * @param {HTMLElement} el - Element halaman
 * @param {Function} done - Callback selesai animasi
 * @param {'enter'|'leave'} type - Tipe animasi
 */
export function pageTransition(el, done, type = 'enter') {
  if (type === 'enter') {
    gsap.fromTo(
      el,
      { opacity: 0, y: 30, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        ease: "power3.out",
        onComplete: done
      }
    )
  } else {
    gsap.to(el, {
      opacity: 0,
      y: -20,
      scale: 0.97,
      duration: 0.4,
      ease: "power3.in",
      onComplete: done
    })
  }
}

/**
 * Fungsi khusus untuk enter animation
 */
export function pageEnter(el, done) {
  gsap.fromTo(
    el,
    { opacity: 0, y: 20, scale: 0.97 }, // lebih kecil jarak y
    { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power2.out", onComplete: done }
  )
}

export function pageLeave(el, done) {
  gsap.to(el, {
    opacity: 0,
    y: -10,
    scale: 0.97,
    duration: 0.3,
    ease: "power2.in",
    onComplete: done
  })
}
