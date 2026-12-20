import { contacts } from './Dice'
import { travel } from './Effects'

// Drive short transients from the same clock as the animation. No timers survive cancellation.
export function soundtrack(
  ctx: AudioContext | null,
  volume: number,
  game: number,
  n: number,
  index: number, misses=0, seed=0,mode=1,pass=false,
) {
  if(mode===0)volume*=.42
  function note(
    from: number,
    to: number,
    length: number,
    strength: number,
    delay = 0,
    type: OscillatorType = 'sine',
  ) {
    if (!ctx || !volume) return
    const start = ctx.currentTime + delay
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(from, start)
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume * strength, start + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + length + 0.01)
  }
  let nextClick = 0
  let last = -1
  let tick = 0
  return {
    play(t: number) {
      if (!ctx || !volume) return
      const cross = (at: number) => last < at && t >= at
      if(mode===2&&[.26,.63].some(cross)){
        note(190,790,.18,.17,0,'triangle')
        note(680,130,.29,.18,.14,'triangle')
      }
      if(pass){
        const stop=.76+seed%14/100
        const beat=Math.floor(t*44)
        if(t<stop&&beat!==tick){
          tick=beat
          const f=[392,494,587,784,659,587,494,440][beat%8]
          note(f,f,.19,.15,0,'triangle')
        }
        if(cross(stop))note(350,40,.36,.45,0,'triangle')
      } else if (game === 8) {
        const hitCount = contacts.filter((c) => c/1.55 <= t).length
        if (t < 0.09 && Math.floor(t * 55) !== tick) {
          tick = Math.floor(t * 55)
          note(720, 260, 0.046, 0.13, 0, 'triangle')
        }
        if (contacts.some(c=>cross(c/1.55))) {
          note(810, 112, 0.09, 0.36 / hitCount, 0, 'triangle')
          note(1120, 270, 0.06, 0.22 / hitCount, 0.035, 'triangle')
        }
      } else if (game === 0 || game === 6) {
        const steps = game === 0 ? n * 6 - index : n * Math.ceil(32 / n) + index
        const pos = Math.round(travel(t,game===0?seed:0) * steps)
        if (tick !== pos && t - last > 0 && ctx.currentTime >= nextClick) {
          note(game === 0 ? 1360 : 940, 380, 0.046, 0.13, 0, 'triangle')
          nextClick = ctx.currentTime + 0.036
          tick = pos
        }
      } else if (game === 5 || game === 2) {
        if (cross(0.08)) note(660, 880, 0.28, 0.16)
        if (t > 0.11 && Math.floor((t - 0.11) * 105) !== tick) {
          tick = Math.floor((t - 0.11) * 105)
          if (game === 5) {
            note(195, 60, 0.094, 0.32, 0, 'triangle')
            note(270, 80, 0.065, 0.19, 0.086, 'triangle')
            note(380, 110, 0.05, 0.13, 0.152, 'triangle')
          } else note(310 + tick % 12 * 12, 720, 0.097, 0.12)
        }
      } else if (game === 4) {
        const total=7+misses*4.8
        for(let i=0;i<=misses;i++){
          const cue=(p:number)=>cross((4.8*i+p*(i===misses?7:4.8))/total)
          if(cue(.17)||cue(.6)) note(1050,235,.45,.11)
          if(cue(.4)) note(310,965,.24,.13)
          if(cue(.67)) i===misses?note(400,1260,.76,.15):note(640,110,.42,.17)
        }
      } else if (game === 3) {
        if ([0.13, 0.34, 0.55].some(cross)) note(1350, 230, 0.41, 0.19)
        if (cross(0.655)) {
          note(1420, 38, 0.16, 0.5, 0, 'triangle')
          note(170, 50, 0.18, 0.24)
        }
        if (cross(0.79)) note(780, 530, 0.25, 0.14)
      } else if (game === 7) {
        if ([0.04, 0.14, 0.24, 0.34, 0.44].some(cross)) note(220, 470, 0.28, 0.12)
        if ([0.59, 0.65, 0.7, 0.75].some(cross)) note(160, 60, 0.13, 0.24, 0, 'triangle')
        if (cross(0.96)) [640, 800, 960, 1280].forEach((f, i) => note(f, f, 0.33, 0.11, i * 0.09))
      } else {
        if ([0.16, 0.327, 0.43, 0.49, 0.53, 0.58, 0.617, 0.65].some(cross))
          note(240 + t * 365, 110, 0.17, 0.2, 0, 'triangle')
        if (cross(0.942)) note(330, 1520, 0.5, 0.2)
      }
      last = t
    },
    win() {
      ;[523, 659, 784, 1047].forEach((f, i) => note(f, f, 0.38, 0.14, i * 0.092))
    },
  }
}


