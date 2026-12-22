const positions = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]
// Opposite faces add up to seven. Each pair stores a quarter-turn about X and Y.
const faces = [
  [0, 0],
  [0, 90],
  [90, 0],
  [-90, 0],
  [0, -90],
  [0, 180],
]
const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const contacts = [0.3, 0.45, 0.535, 0.58, 0.61]
export const landed = 0.64

function Die({ side, t, roll }: { side: number; t: number; roll: number }) {
  const [rx, ry] = faces[roll]
  const wind = clamp(t / 0.09)
  const spin = 1 - (1 - clamp((t - 0.09) / (0.61 - 0.09))) ** 1.55
  const settle = clamp((t - 0.535) / (0.61 - 0.535))
  let h = 0
  let drift = 0
  let from = 0.09
  // Each impact dissipates energy. Height scales with flight time squared.
  contacts.forEach((end, i) => {
    const phase = clamp((t - from) / (end - from))
    h += 4 * phase * (1 - phase) * ((end - from) / 0.21) ** 2
    drift += [1, -0.4, 0.16, -0.07, 0.028][i] * phase
    from = end
  })
  const shake = Math.sin(214 * t) * Math.sin(wind * Math.PI)
  const x = side * (0.84 - 0.1 * wind + 0.83 * drift + 0.075 * shake - 0.25 * settle)
  const z = side * (12 + 14 * spin) * (1 - settle) + shake * 7
  const y = (side * 0.16 * spin - 0.1 * drift + 0.14 * wind) * (1 - settle)
  const rotateX = -22 * (1 - settle) + (side * 1080 - rx) * spin + shake * 25
  const rotateY = side * 20 * (1 - settle) + (side * 720 - ry) * spin + shake * 18
  return (
    <>
      <div
        className="castShadow"
        style={{
          transform:
            'translate(' + x + 'em,' + (y + 0.49 - settle * 0.27) + 'em) scale(' + (1 + h * 0.46) + ')',
          opacity: 0.52 - 0.4 * h,
        }}
      />
      <div
        className="solid"
        data-face={t >= landed ? roll + 1 : undefined}
        style={{
          transform:
            'translate3d(' +
            x +
            'em,' +
            (y - h * 0.83) +
            'em,' +
            h * 0.77 +
            'em) rotateZ(' +
            z +
            'deg) rotateX(' +
            rotateX +
            'deg) rotateY(' +
            rotateY +
            'deg)',
        }}
      >
        {faces.map(([a, b], i) => {
          const rad = Math.PI / 180
          const nx = Math.sin(b * rad),
            ny = -Math.sin(a * rad),
            nz = Math.cos(a * rad) * Math.cos(b * rad)
          const fx = nx * Math.cos(rotateY * rad) + nz * Math.sin(rotateY * rad)
          const fz = nz * Math.cos(rotateY * rad) - nx * Math.sin(rotateY * rad)
          const fy = ny * Math.cos(rotateX * rad) - fz * Math.sin(rotateX * rad)
          const illumination = 0.89 - fx * 0.19 - fy * 0.25
          return (
            <div
              key={i}
              className="pipFace"
              style={{
                transform: 'rotateX(' + a + 'deg) rotateY(' + b + 'deg) translateZ(.496em)',
                filter: 'brightness(' + illumination + ')',
              }}
            >
              {positions[i].map((dot) => (
                <i
                  key={dot}
                  style={{
                    left: (dot % 3) * 29 + 21 + '%',
                    top: Math.floor(dot / 3) * 29 + 21 + '%',
                  }}
                />
              ))}
            </div>
          )
        })}
        {faces.map(([a, b], i) => (
          <div
            className="coreFace"
            key={i}
            style={{
              transform: 'rotateX(' + a + 'deg) rotateY(' + b + 'deg) translateZ(.455em)',
            }}
          />
        ))}
      </div>
    </>
  )
}

export function Dice({ t:clock, rolls,path,extra }: { extra:string; t: number; rolls: number[];path:number[] }) {
 const t=Math.min(1,clock*1.55)
 const end=path.length-1-(extra?1:0)
 const step=extra&&clock>.91?end+1:Math.floor(Math.min(1,Math.max(0,(clock-.51)/(extra?.30:.41)))*end)
  const still = t >= landed
  return (
    <div className={'diceTable' + (still ? ' resting' : '')}>
      <div className="felt">
        <div className="diceBoard">
          <Die side={-1} t={t} roll={rolls[0]} />
          <Die side={1} t={t} roll={rolls[1]} />
        </div>
        <div className="diceRule">{extra&&clock>.81?"✦ "+extra:path.length?'Xuất phát ở STT '+path[0]+' · Đếm vòng qua các bạn còn lượt':'Chọn điểm xuất phát ngẫu nhiên, rồi đi theo tổng số chấm'}</div>
        {still && (
          <div className="readout landing">
            <span>{rolls[0]+1} + {rolls[1]+1} = {rolls[0]+rolls[1]+2} bước</span>
            <strong>
              STT {path[step]??'–'}
            </strong>
          </div>
        )}
        {still&&<div className="routeChips">{path.map((v,i)=><b key={i} className={i===step?'here':i>step?'future':''}>{i>step?(extra&&i===end+1?'✦':'·'):v}</b>)}</div>}
      </div>
    </div>
  )
}

