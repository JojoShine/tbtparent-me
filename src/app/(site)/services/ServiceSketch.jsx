const accent = 'var(--accent)'
const paper = 'var(--bg)'

export default function ServiceSketch({ type }) {
  const ink = 'url(#hatch-' + type + ')'
  return <svg viewBox="0 0 240 124" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <pattern id={'hatch-' + type} patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(35)">
        <path d="M1 0V4" strokeWidth="1" />
      </pattern>
    </defs>
    <path d="M16 108Q111 105 226 108M49 112L173 111M183 111H207" strokeWidth="1" />
    {type === 'software' && <>
      <path d="M51 90L60 23Q61 18 66 18L175 14Q182 14 180 22L170 85Z" fill={ink} />
      <path d="M57 85L66 24L174 20L165 80Z" fill={paper} />
      <path d="M65 35L172 31M72 29h1m6 0h1m6 0h1" />
      <path d="M98 48L84 58L95 67M124 47L136 55L121 65M116 41L103 72" stroke={accent} strokeWidth="3.6" />
      <path d="M51 90L170 85L199 98L76 104Z" fill={paper} />
      <path d="M51 90V95L76 108L199 102V98L76 104Z" fill={ink} />
      <path d="M73 93L164 89M83 96L171 92M119 101L115 98L137 97L143 100" strokeWidth="1.2" />
      <g transform="rotate(7 182 76)">
        <rect x="166" y="42" width="34" height="64" rx="5" fill={paper} />
        <path d="M171 51H195V95H171ZM180 46H186M180 100H186" />
        <path d="M176 59H190V73H176Z" stroke={accent} fill={accent} />
        <path d="M176 80H190M176 85H186" />
      </g>
      <path d="M43 51L29 46M46 42L37 30M193 29L201 19M198 35L212 32" stroke={accent} />
    </>}
    {type === 'network' && <>
      <path d="M68 77L56 18Q58 12 61 17L76 76M164 74L180 17Q183 13 185 19L171 76" fill={ink} />
      <path d="M40 79L76 56L170 56L200 79V97L191 103H49L40 97Z" fill={ink} />
      <path d="M40 79L76 56H170L200 79Z" fill={paper} />
      <rect x="49" y="82" width="142" height="17" rx="4" fill={paper} />
      <path d="M61 90H94" stroke={accent} strokeWidth="4" strokeDasharray="1 9" />
      <path d="M123 90H180M94 69H147" strokeWidth="3" strokeDasharray="1 5" />
      <path d="M88 29Q120 0 152 29M98 39Q120 19 142 39M109 48Q120 38 131 48" stroke={accent} strokeWidth="4" />
    </>}
    {type === 'design' && <>
      <path d="M40 25L145 15L153 91L48 101Z" fill={ink} />
      <path d="M45 21L149 12L157 87L53 97Z" fill={paper} />
      <g transform="rotate(-5 97 55)">
        <path d="M58 25H141V80H58ZM58 36H141M64 30H65M70 30H71M76 30H77" />
        <path d="M66 44H88V63H66ZM96 45H130M96 52H119M96 59H126M66 70H125" />
        <path d="M67 60L73 53L77 56L82 50L88 60Z" fill={accent} stroke={accent} />
      </g>
      <path d="M27 105L52 36L102 105ZM45 93L56 62L78 93Z" fill={paper} fillRule="evenodd" />
      <path d="M38 100H93" strokeDasharray="1 5" strokeWidth="5" />
      <rect x="118" y="59" width="84" height="46" rx="3" fill={paper} />
      <path d="M118 59V47H202V59ZM118 47L194 22L190 11L114 36Z" fill={ink} />
      <path d="M130 47L141 59M154 47L165 59M178 47L189 59M129 30L123 45M152 23L146 37M175 16L169 30" strokeWidth="4" />
      <path d="M153 70L172 81L153 93Z" stroke={accent} fill={accent} />
      <path d="M204 31L216 22M208 39L221 37" stroke={accent} />
    </>}
    {type === 'security' && <>
      <path d="M118 9Q93 28 59 28Q58 84 118 106Q178 84 177 28Q143 28 118 9Z" fill={ink} />
      <path d="M118 17Q93 34 67 34Q69 79 118 98Q167 79 169 34Q143 34 118 17Z" fill={paper} />
      <path d="M104 56V47A14 14 0 0 1 132 47V56M109 55V47A9 9 0 0 1 127 47V55" />
      <rect x="97" y="54" width="42" height="27" rx="4" fill={accent} stroke={accent} />
      <path d="M118 65V73" stroke={paper} strokeWidth="4" />
      <circle cx="118" cy="64" r="4" fill={paper} stroke="none" />
      <path d="M38 39L47 45M35 56L50 57M188 42L199 33M189 53L203 52" stroke={accent} />
    </>}
    {type === 'data' && <>
      {[0, 1, 2].map(row => <g key={row} transform={'translate(0 ' + (2 - row) * 23 + ')'}>
        <path d="M49 28V50A46 10 0 0 0 141 50V28" fill={paper} />
        <ellipse cx="95" cy="28" rx="46" ry="10" fill={ink} />
        <path d="M61 47L74 50M60 43L68 45" strokeWidth="1.2" />
      </g>)}
      <path d="M179 78L207 99L202 106L173 86Z" fill={ink} />
      <circle cx="157" cy="61" r="32" fill={paper} />
      <circle cx="157" cy="61" r="27" />
      <path d="M143 62L153 72L172 51" stroke={accent} strokeWidth="4" />
    </>}
    {type === 'agent' && <>
      <path d="M120 38V18M80 75L64 99H176L158 75" fill={ink} />
      <circle cx="120" cy="15" r="6" fill={accent} stroke={accent} />
      <rect x="49" y="46" width="142" height="28" rx="10" fill={ink} />
      <rect x="61" y="30" width="118" height="58" rx="20" fill={paper} />
      <rect x="71" y="40" width="98" height="37" rx="15" fill={ink} />
      <rect x="75" y="43" width="90" height="31" rx="12" fill={paper} />
      <path d="M98 54V62M142 54V62" strokeWidth="6" stroke={accent} />
      <path d="M114 62Q120 69 126 62M93 94H148" />
      <path d="M196 13Q196 28 183 29Q196 29 196 45Q197 29 211 29Q197 27 196 13Z" stroke={accent} fill={accent} />
    </>}
    {type === 'embedded' && <>
      <path d="M39 39L146 20L195 72L191 78L81 104L39 48Z" fill={ink} />
      <path d="M39 39L147 18L195 71L81 97Z" fill={paper} />
      <path d="M55 42L142 25M85 89L180 68" strokeWidth="5" strokeDasharray="1 6" />
      <path d="M87 50L124 42L142 63L104 72Z" fill={ink} />
      <path d="M94 54L121 48L133 61L106 67Z" fill="currentColor" />
      <path d="M66 50L80 47L89 58L74 61ZM84 72L92 70L98 78L89 80ZM134 38L144 36L154 47L143 50Z" />
      <path d="M103 47L99 42L112 39L108 35M137 55L156 51L165 61L174 59M113 71L118 76L108 78M121 70L129 78" strokeWidth="1.2" />
      <path d="M55 69L78 64L90 80L67 86Z" fill={paper} />
      <path d="M55 69L67 86V95L55 78ZM67 86L90 80V89L67 95Z" fill={ink} />
      <circle cx="155" cy="63" r="3" stroke={accent} fill={accent} />
      <path d="M170 17Q196 9 209 31M175 25Q192 21 201 36M181 34Q189 32 194 41" stroke={accent} strokeWidth="3" />
    </>}
    {type === 'solution' && <>
      <path d="M57 25L170 13L192 92L73 106L51 38Z" fill={ink} />
      <path d="M52 25L170 12L185 87L69 102Z" fill={paper} />
      <path d="M52 25Q40 27 43 42L57 98Q60 110 72 101L60 39Q59 29 50 34L49 41" fill={ink} />
      <g transform="rotate(-7 119 60)">
        <path d="M75 32H114M75 37H99M88 64V73H138V64M113 73V82" />
        <path d="M75 49H101V64H75ZM126 49H151V64H126ZM101 81H125V90H101Z" fill={ink} />
        <path d="M103 56H123M117 51L123 56L117 61" stroke={accent} strokeWidth="2.6" />
      </g>
      <path d="M138 98L148 80L193 24Q198 20 204 29L157 86Z" fill={paper} />
      <path d="M148 80L193 24L204 29L157 86ZM138 98L142 90L145 93Z" fill={accent} />
      <path d="M155 81L196 30" stroke={paper} strokeWidth="1.1" />
      <path d="M25 47L30 56M20 61L30 64M199 72L210 65M200 80L218 82" stroke={accent} />
    </>}
  </svg>
}
