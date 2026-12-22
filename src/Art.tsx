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
            <g transform="rotate(-6 100 85)">
              <rect x="18" y="56" width="164" height="94" rx="37" fill="#6adc7f"/>
              <rect x="27" y="71" width="146" height="66" rx="29" fill="#802546"/>
              <ellipse cx="100" cy="118" rx="36" ry="14" fill="#ff828a" stroke="none"/>
              {[58,142].map(x=><g key={x}>
                <circle cx={x} cy="53" r="31" fill="#87e56f"/><circle cx={x} cy="51" r="22" fill={white}/>
                <circle cx={x+3} cy="54" r="10" fill="#16354a"/><circle cx={x} cy="49" r="3" fill="white" stroke="none"/>
              </g>)}
              {[45,72,100,128,155].map(x=><path key={x} d={'M'+(x-11)+' 79h22l-11 25Z'} fill={white}/>)}
              <rect x="14" y="65" width="172" height="23" rx="11" fill="#9dea70"/>
              <path d="M85 76h3m24 0h3" strokeWidth="6"/>
              {[57,86,114,143].map(x=><rect key={x} x={x-10} y="116" width="20" height="22" rx="8" fill={white}/>)}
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
              <rect x="33" y="11" width="134" height="147" rx="20" fill={red}/>
              <rect x="42" y="30" width="116" height="98" rx="10" fill="#b9f0ff"/>
              <path d="M100 30V50M100 45L69 68L74 91M100 45L131 68L126 91" stroke="#413965" strokeWidth="7" fill="none"/>
              <circle cx="100" cy="45" r="11" fill={gold}/>
              {[75,125].map(x=><circle key={x} cx={x} cy="78" r="12" fill={gold}/>)}
              <ellipse cx="100" cy="100" rx="35" ry="28" fill={gold}/>
              <path d="M84 94v4m32-4v4" strokeWidth="6"/>
              <ellipse cx="100" cy="109" rx="13" ry="10" fill="#fff6de" stroke="none"/>
              <path d="M97 106h6l-3 3Z"/>
              <rect x="84" y="137" width="34" height="11" rx="4" fill="#543250"/>
              <circle cx="58" cy="142" r="7" fill={gold}/>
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
            <g transform="rotate(-6 100 85)">
              <rect x="33" y="12" width="134" height="146" rx="20" fill={blue}/>
              <rect x="42" y="22" width="116" height="126" rx="14" fill="#343266"/>
              {[0,1,2,3].map(j=><g key={j}>{[0,1,2,3].map(k=><circle key={k} cx={55+k*25+j%2*12} cy={49+j*23} r="5" fill={white} stroke="none"/>)}</g>)}
              <path d="M102 19L80 44L117 65L86 91" fill="none" stroke="#ffe471" strokeDasharray="4 6"/>
              <circle cx="86" cy="91" r="15" fill={red}/><circle cx="81" cy="85" r="4" fill="white" stroke="none"/>
              {[0,1,2].map(k=><rect key={k} x={47+k*36} y="128" width="34" height="19" rx="5" fill={[red,gold,fill(5)][k]}/>)}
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
