// רקע ימי לכותרת העליונה (וקטורי, משותף לשתי הגרסאות)
window.MAST_SVG = `
<svg class="scene" viewBox="0 0 800 210" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#081428"/>
      <stop offset="1" stop-color="#1F4670"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#16395E"/>
      <stop offset=".5" stop-color="#0D2645"/>
      <stop offset="1" stop-color="#061427"/>
    </linearGradient>
    <radialGradient id="moon" cx="130" cy="44" r="190" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFF6DA" stop-opacity=".35"/>
      <stop offset=".25" stop-color="#C9D8EA" stop-opacity=".12"/>
      <stop offset="1" stop-color="#C9D8EA" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hullG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6E8298"/>
      <stop offset="1" stop-color="#3A4B60"/>
    </linearGradient>
    <linearGradient id="supG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#A9BACB"/>
      <stop offset=".55" stop-color="#7E91A6"/>
      <stop offset="1" stop-color="#55677D"/>
    </linearGradient>
    <linearGradient id="subG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2E5880"/>
      <stop offset="1" stop-color="#0B223D"/>
    </linearGradient>
    <linearGradient id="readable" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="#081428" stop-opacity=".55"/>
      <stop offset=".45" stop-color="#081428" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="under"><rect x="0" y="141" width="800" height="80"/></clipPath>
    <g id="ship">
      <!-- hull -->
      <path d="M26,121 L44,125 L328,127 L323,141 L72,141 Z" fill="url(#hullG)"/>
      <path d="M26,121 L44,125 L328,127 L327.4,129 L45,127.4 Z" fill="#B9C8D7" opacity=".7"/>
      <path d="M68,138 L324,138 L323,141 L72,141 Z" fill="#1A2636"/>
      <!-- foredeck gun -->
      <path d="M90,125.6 Q94,115 106,115 Q117,115 119,125.8 Z" fill="url(#supG)"/>
      <rect x="66" y="117.6" width="30" height="2.4" rx="1" fill="#8FA2B6"/>
      <!-- VLS cells -->
      <rect x="124" y="122.5" width="12" height="3.5" fill="#56687E"/>
      <!-- superstructure -->
      <path d="M140,126 L153,97 L251,97 L264,127 Z" fill="url(#supG)"/>
      <path d="M153,97 L251,97 L252.5,100.5 L151.5,100.5 Z" fill="#D3DEE9" opacity=".7"/>
      <path d="M157,104 L203,104 L203,108.5 L155,108.5 Z" fill="#14202E"/>
      <!-- integrated mast -->
      <path d="M177,97 L186,60 L216,60 L225,97 Z" fill="url(#supG)"/>
      <path d="M184,68 L218,68 L219.5,74 L182.5,74 Z" fill="#46596F"/>
      <path d="M190,60 L194,47 L208,47 L212,60 Z" fill="#9FB1C3"/>
      <line x1="201" y1="47" x2="201" y2="30" stroke="#9FB1C3" stroke-width="1.6"/>
      <circle cx="201" cy="40" r="3.2" fill="#9FB1C3"/>
      <!-- hangar / aft block -->
      <path d="M264,127 L270,108 L302,108 L307,127 Z" fill="url(#supG)"/>
      <rect x="282" y="99" width="9" height="9" fill="#6F8399"/>
      <!-- helideck rail -->
      <line x1="307" y1="126.6" x2="327" y2="127" stroke="#C7D3E0" stroke-width=".8"/>
    </g>
  </defs>

  <!-- sky & sea -->
  <rect width="800" height="141" fill="url(#sky)"/>
  <rect width="800" height="141" fill="url(#moon)"/>
  <circle cx="130" cy="44" r="13" fill="#FFF3D1" opacity=".9"/>
  <g fill="#fff" opacity=".55">
    <circle cx="330" cy="22" r=".9"/><circle cx="410" cy="48" r=".7"/><circle cx="470" cy="18" r="1"/>
    <circle cx="560" cy="40" r=".7"/><circle cx="640" cy="14" r=".9"/><circle cx="720" cy="34" r=".7"/>
    <circle cx="270" cy="58" r=".6"/><circle cx="760" cy="70" r=".6"/><circle cx="60" cy="90" r=".6"/>
  </g>
  <rect y="141" width="800" height="70" fill="url(#sea)"/>
  <!-- moon path on water -->
  <g stroke="#FFF3D1" stroke-linecap="round" opacity=".35">
    <line x1="112" y1="146" x2="150" y2="146" stroke-width="1.4"/>
    <line x1="104" y1="151" x2="158" y2="151" stroke-width="1.1"/>
    <line x1="118" y1="157" x2="146" y2="157" stroke-width="1"/>
    <line x1="96" y1="163" x2="164" y2="163" stroke-width=".8"/>
  </g>

  <!-- submarine, under water -->
  <g opacity=".75">
    <g fill="none" stroke="#5E8FBF" stroke-width=".8" opacity=".35">
      <path d="M455,160 A40,40 0 0 0 455,200"/>
      <path d="M440,152 A58,58 0 0 0 440,208"/>
      <path d="M425,146 A76,76 0 0 0 425,214"/>
    </g>
    <path d="M478,182 Q478,171 504,171 L690,171 Q716,172 730,181 Q716,190 690,191 L504,191 Q478,191 478,182 Z" fill="url(#subG)"/>
    <path d="M552,171 L559,152 L590,152 L595,171 Z" fill="url(#subG)"/>
    <path d="M553,160 L540,160 L541,163 L554,163 Z" fill="#244A70"/>
    <path d="M716,174 L742,166 L741,196 L716,188 Z" fill="#183A5E"/>
    <path d="M504,171.6 L690,171.6" stroke="#6E9CC7" stroke-width=".8" opacity=".6"/>
  </g>

  <!-- ship + reflection -->
  <g clip-path="url(#under)" opacity=".16"><use href="#ship" transform="translate(0,282) scale(1,-1)"/></g>
  <use href="#ship"/>

  <!-- bow wave & wake -->
  <g fill="none" stroke="#E6EEF7" stroke-linecap="round">
    <path d="M62,141 Q50,143 34,141" stroke-width="1.6" opacity=".8"/>
    <path d="M70,144 Q52,147 22,145" stroke-width="1" opacity=".5"/>
    <path d="M323,141 Q360,143 420,141 T520,142" stroke-width="1.3" opacity=".45"/>
    <path d="M323,144 Q370,147 450,146" stroke-width=".9" opacity=".3"/>
  </g>
  <!-- waves -->
  <g fill="none" stroke="#8DB3D9" stroke-linecap="round" opacity=".22">
    <path d="M0,150 q20,-3 40,0 t40,0 t40,0" />
    <path d="M360,153 q20,-3 40,0 t40,0 t40,0 t40,0" />
    <path d="M600,148 q20,-3 40,0 t40,0 t40,0 t40,0 t40,0" />
    <path d="M180,166 q20,-3 40,0 t40,0 t40,0 t40,0" />
    <path d="M10,178 q20,-3 40,0 t40,0 t40,0" />
    <path d="M300,196 q20,-3 40,0 t40,0 t40,0" />
  </g>
  <line x1="0" y1="141" x2="800" y2="141" stroke="#7FA6CC" stroke-width=".6" opacity=".5"/>

  <!-- darken right side for text legibility -->
  <rect width="800" height="210" fill="url(#readable)"/>
</svg>`;
