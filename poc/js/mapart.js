const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520">
<defs><filter id="r"><feTurbulence baseFrequency=".02" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter></defs>
<rect width="800" height="520" fill="#dcc9a6"/>
<g filter="url(#r)">
<path d="M120 180 C150 90 300 70 380 110 C470 60 600 90 650 180 C700 260 640 360 560 400 C500 450 380 460 300 420 C200 400 90 300 120 180Z" fill="#c9b07e" stroke="#7a5a36" stroke-width="4"/>
<path d="M60 430 C90 390 150 400 170 440 C150 480 90 490 60 430Z" fill="#c9b07e" stroke="#7a5a36" stroke-width="3"/>
</g>
<g fill="#6f8a55" opacity=".75"><circle cx="300" cy="250" r="36"/><circle cx="335" cy="270" r="30"/><circle cx="270" cy="285" r="28"/><circle cx="310" cy="305" r="26"/></g>
<g fill="#8b7a63" stroke="#5a4632" stroke-width="2"><path d="M480 120l28-52 28 52z"/><path d="M520 130l24-44 24 44z"/><path d="M455 132l22-38 22 38z"/></g>
<path d="M220 340 C260 360 300 350 330 372" fill="none" stroke="#4a6f8f" stroke-width="5" stroke-linecap="round"/>
<g font-family="Georgia" font-size="22" fill="#5a4632" font-style="italic"><text x="60" y="60">Mer d'Opale</text><text x="590" y="470">Mer d'Opale</text></g>
</svg>`;

export const defaultMapImage = () => `data:image/svg+xml;utf8,${encodeURIComponent(SVG)}`;
