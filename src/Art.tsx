import { useId, memo } from 'react'
const colors = ['#ff6469', '#ffbc36', '#5ec897', '#619afc', '#ac80fc', '#ff8bb9']
export function Star({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden>
      <g transform="rotate(-10 30 30)">
        <path
          fill="#ffcb37"
          stroke="#ad6517"
          strokeWidth="2.4"
          d="M25 8Q30 -1 35 8L41 19 53 21Q61 23 55 30L46 39 47 50Q48 59 39 55L30 50 18 55Q10 58 12 48L14 38 5 29Q0 22 8 21L20 19Z"
        />
        <path d="M8 25L22 23 29 9" fill="none" stroke="#ffef8a" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M22 28v4m15-4v4m-11 4q4 6 8 0"
          stroke="#472d39"
          fill="none"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
function Illustration({ i }: { i: number }) {
  const id = useId().replaceAll(':', ''),
    fill = (j: number) => 'url(#' + id + j + ')'
  const gold = fill(0),
    red = fill(1),
    blue = fill(2),
    wood = fill(3),
    white = fill(4)
  return (
    <svg viewBox="0 0 200 170" className="art" aria-hidden>
      <defs>
        {[
          ['#fff391', '#ffc428', '#ff9316'],
          ['#ffb6a0', '#ff5566', '#d92851'],
          ['#97deff', '#5899ff', '#315bd7'],
          ['#f9b267', '#cb683d', '#974737'],
          ['#fff', '#fff9ed', '#cfdcfb'],
          ['#bafff4', '#43dbcb', '#0b9ba4'],
        ].map((cs, k) => (
          <linearGradient key={k} id={id + k} x2=".25" y2="1">
            {cs.map((c, j) => (
              <stop key={j} offset={j / 2} stopColor={c} />
            ))}
          </linearGradient>
        ))}
      </defs>
      <g stroke="#553453" strokeWidth="3.3" strokeLinejoin="round" strokeLinecap="round">
        {
          [
            <g transform="rotate(9 100 88)">
              <path fill={blue} d="M75 113h49l9 33H65Z" />
              <rect x="50" y="143" width="99" height="13" rx="6" fill={blue} />
              <circle cx="100" cy="81" r="67" fill={gold} />
              <circle cx="100" cy="81" r="57" fill="white" />
              {Array.from({ length: 12 }, (_, n) => (
                <g key={n} transform={'rotate(' + n * 30 + ' 100 81)'}>
                  <path d="M100 81V25A56 56 0 0 1 128 32.5Z" fill={colors[n % 6]} strokeWidth="1.5" />
                  <circle cx="100" cy="19" r="3" fill="white" stroke="none" />
                </g>
              ))}
              <circle cx="100" cy="81" r="15" fill={gold} />
              <circle cx="96" cy="76" r="5" fill="white" stroke="none" />
              <path d="M86 17Q99 -5 114 17L101 42Z" fill={red} />
            </g>,
            <g transform="rotate(-9 100 90)">
              <rect x="44" y="71" width="113" height="80" rx="10" fill={red} />
              <path d="M46 91h109" stroke="#cc2448" strokeWidth="9" />
              <path d="M88 78h24v73H88Z" fill={gold} />
              <g className="lid">
                <path
                  fill={gold}
                  fillRule="evenodd"
                  d="M98 64C9 57 46 -28 101 48C157 -27 184 62 98 64ZM85 51Q55 20 61 43Q65 50 85 51M116 51Q150 20 141 44Q137 51 116 51"
                />
                <circle cx="100" cy="52" r="13" fill={gold} />
                <rect x="34" y="57" width="132" height="32" rx="7" fill={red} />
                <path d="M86 57h28v32H86Z" fill={gold} />
                <path d="M44 69v-4h29m-17 38v26" stroke="#ffc3ac" strokeWidth="5" />
              </g>
            </g>,
            <g>
              <path
                d="M21 138Q36 125 51 136T83 136T117 136T153 136T181 136"
                fill="none"
                stroke="#4abdeb"
                strokeWidth="9"
              />
              <path
                fill={gold}
                d="M58 87C16 2 159 2 130 87Q150 100 169 76C185 123 148 143 99 141Q30 137 58 87"
              />
              <path fill="#ff8832" d="M72 73Q58 57 38 64Q22 66 30 78Q49 101 72 81Z" />
              <ellipse cx="85" cy="56" rx="7" ry="9" fill="#402739" />
              <circle cx="83" cy="53" r="3" stroke="none" fill="white" />
              <ellipse cx="101" cy="73" rx="11" ry="6" stroke="none" fill="#ff9865" />
              <path fill={gold} d="M92 107Q100 91 124 100Q137 104 146 97C141 130 91 133 92 107" />
              <path
                d="M63 44Q70 33 87 33M55 143h47m20 5h21"
                stroke="white"
                strokeWidth="6"
                fill="none"
              />
            </g>,
            <g>
              {[
                [-26, 58, 64, 2],
                [21, 142, 66, 0],
                [4, 102, 49, 1],
              ].map(([a, x, y, c]) => (
                <g key={x} transform={'translate(' + x + ' ' + y + ') rotate(' + a + ')'}>
                  <path d="M0 42Q-16 62 0 79T0 109" fill="none" strokeWidth="2" />
                  <path d="M0 40C-39 31 -51 -36 0 -36S38 31 0 40L6 47H-6Z" fill={fill(c)} />
                  <path
                    d="M-21 -10Q-19 -22 -9 -24"
                    stroke="#fff"
                    opacity=".85"
                    strokeWidth="7"
                    fill="none"
                  />
                </g>
              ))}
            </g>,
            <g>
              <path d="M34 131Q48 84 72 51T149 21" fill="none" stroke="#744339" strokeWidth="10" />
              <path d="M149 21V68Q136 81 131 62" fill="none" />
              <circle cx="51" cy="109" r="13" fill={gold} />
              <g className="fish">
                <g transform="rotate(-18 110 110)">
                  <path d="M83 96Q99 55 128 83L124 100 128 146 90 137Z" fill={red} />
                  <path
                    d="M84 107Q34 47 54 103Q31 163 84 120C136 188 209 87 142 83Q110 78 84 107"
                    fill={gold}
                  />
                  <path d="M123 87Q100 109 127 137M144 116q9 10 17 0" fill="none" />
                  <circle cx="143" cy="100" r="5" fill="#39283d" />
                  <path d="M108 103Q73 100 98 120Q111 120 108 103" fill={red} />
                </g>
              </g>
            </g>,
            <g transform="rotate(-9 100 85)">
              <path fill="#643541" d="M66 46Q98 8 133 41Q181 53 174 116L158 103 163 138 128 119Z" />
              <path
                fill={wood}
                d="M51 83L65 43Q51 -2 87 29L101 34Q123 3 119 43Q149 55 143 102L155 141Q119 162 76 145L84 113Q18 135 27 95Z"
              />
              <path d="M66 44Q51 19 106 37Q117 62 78 72L82 53Z" fill="#673041" />
              <path d="M53 80C9 61 10 135 63 121Q89 87 53 80" fill="#ffdbac" />
              <circle cx="41" cy="96" r="4" />
              <ellipse cx="91" cy="79" rx="6" ry="8" />
              <circle cx="89" cy="76" r="2.5" fill="white" stroke="none" />
              <path
                d="M68 117L125 50M78 134Q105 136 140 98"
                stroke="#e43e52"
                strokeWidth="11"
                fill="none"
              />
              <circle cx="100" cy="78" r="8" fill={gold} />
            </g>,
            <g transform="rotate(6 100 90)">
              <path d="M161 104L181 69" strokeWidth="10" />
              <circle cx="181" cy="65" r="13" fill={red} />
              <rect x="28" y="45" width="134" height="94" rx="14" fill={red} />
              <path d="M53 45Q97 -10 138 45Z" fill={gold} />
              <rect x="40" y="61" width="110" height="56" rx="8" fill={white} />
              <path d="M77 62v53m37-53v53" />
              {[59, 96, 132].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="82" r="9" fill={gold} />
                  <path d={'M' + (x - 12) + ' 103q11 -18 24 0Z'} fill={blue} />
                </g>
              ))}
              <rect x="21" y="132" width="148" height="15" rx="6" fill={gold} />
            </g>,
            <g transform="rotate(-7 100 88)">
              <g className="lid">
                <path d="M39 90L29 53Q20 16 66 17H128Q155 17 160 44L161 88" fill={gold} />
                <path d="M45 72L40 46Q39 30 62 30H129Q145 30 148 70Z" fill="#743946" />
                {[63, 105, 135, 84, 117, 73, 147, 47].map((x, j) => (
                  <circle key={j} cx={x} cy={76 - (j % 3) * 9} r="14" fill={gold} />
                ))}
                <path d="M88 71L65 49 74 38H102L111 49Z" fill={fill(5)} />
                <path d="M69 49h38M78 50l10 18 9-18" fill="none" stroke="white" strokeWidth="2" />
              </g>
              <rect x="31" y="78" width="139" height="70" rx="8" fill={wood} />
              <path d="M32 108H168M32 130H168" />
              <path d="M32 78H169V148H154V93H47V148H32Z" fill={gold} />
              <rect x="85" y="84" width="31" height="35" rx="5" fill={gold} />
              <path d="M100 98v10" strokeWidth="7" />
            </g>,
            <g transform="rotate(-13 100 80)">
              <path d="M36 49L98 19Q104 15 113 21L166 53V122L102 155 36 119Z" fill={white} />
              <path d="M37 49L101 82 165 53 165 122 101 154V82Z" fill="#c0cffb" />
              <path d="M37 49L101 82 101 154 36 119Z" fill="#fffaf6" />
              <ellipse cx="102" cy="49" rx="19" ry="10" fill={red} stroke="none" />
              {[
                [53, 79],
                [83, 94],
                [53, 108],
                [83, 123],
                [119, 91],
                [148, 107],
                [133, 99],
              ].map(([x, y]) => (
                <ellipse key={x + y} cx={x} cy={y} rx="6" ry="8" fill="#384476" stroke="none" />
              ))}
            </g>,
          ][i]
        }
      </g>
    </svg>
  )
}

export const Art = memo(Illustration)
