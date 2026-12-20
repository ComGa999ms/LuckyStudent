import { memo } from 'react'

function Lights() {
  return (
    <svg className="garland" viewBox="0 0 520 135" aria-hidden>
      <path d="M-10 30 Q100 151 252 30 Q375 116 524 -20" fill="none" stroke="#34546c" strokeWidth="3" />
      {[
        [-1, 42],
        [39, 68],
        [77, 81],
        [117, 85],
        [157, 78],
        [197, 65],
        [235, 43],
        [276, 46],
        [313, 58],
        [351, 63],
        [389, 59],
        [431, 44],
        [469, 24],
        [505, -3],
      ].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + [18, 8, -6, -12][i % 4] + ')'}>
          <path d="M-5 -2h10v12H-5Z" fill="#34546c" />
          <ellipse
            cy="18"
            rx="7"
            ry="11"
            fill={['#fa6558', '#fed468', '#58dfb7', '#78b8ff'][i % 4]}
            style={{ animationDelay: i * 0.39 + 's' }}
          />
          <path d="M-3 14v4" stroke="white" strokeLinecap="round" strokeWidth="2" />
        </g>
      ))}
    </svg>
  )
}

function Grove() {
  return (
    <svg className="grove" viewBox="0 0 280 330" aria-hidden>
      {[
        [143, 169, 0.6],
        [74, 90, 0.78],
        [6, 0, 1.22],
      ].map(([x, y, s], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
          <path fill="#8c5450" d="M-5 194h14v68H-5z" />
          {[2, 1, 0].map((k) => (
            <g key={k} transform={'translate(0 ' + k * 50 + ') scale(' + (1 + 0.28 * k) + ')'}>
              <path
                fill={['#30978e', '#187274', '#135766'][k]}
                d="M0 0Q-11 42 -52 84Q-20 96 0 89Q19 97 52 84Q12 41 0 0Z"
              />
              <path fill="#e4f6ff" d="M0 0Q-7 23 -29 53Q-28 67 -8 52Q1 68 15 52Q39 63 26 47Z" />
            </g>
          ))}
          <path
            d="M-46 106Q2 142 46 103M-59 153Q-10 194 58 149"
            fill="none"
            stroke="#efc468"
            strokeWidth="2"
          />
          {[
            [-26, 117],
            [5, 123],
            [31, 113],
            [-39, 165],
            [-5, 173],
            [34, 163],
          ].map(([cx, cy], j) => (
            <circle key={j} cx={cx} cy={cy} r={5} fill={j % 2 ? '#ffe094' : '#ff7476'} />
          ))}
        </g>
      ))}
      <path d="M0 257Q46 226 118 273T280 333H0Z" fill="#cceaff" />
      <path d="M0 279Q67 258 125 297T280 333H0Z" fill="#f6fcff" />
    </svg>
  )
}

export const Winter = memo(function Winter() {
  return (
    <div className="winter" aria-hidden="true">
      <Lights />
      <Lights />
      <Grove />
      <Grove />
      {Array.from({ length: 80 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 73.3) % 100) + '%',
            width: 2 + (i % 5) + 'px',
            opacity: 0.28 + (i % 6) * 0.11,
            animationDuration: 10 + ((i * 7) % 15) + 's',
            animationDelay: -((i * 1.79) % 25) + 's',
          }}
        />
      ))}
    </div>
  )
})
