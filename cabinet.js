// Each drawing keeps its own paper coordinates, even when it changes shelves.
const cabinetArt = {
  map: {
    box: '460 164 192 170',
    paths: `
    <path fill="var(--ink)" d="M478 300l55 19 54 -40 33 29 24 7 -48 -18 -48 29Z" stroke="none"/>
    <path d="M475 301L496 195 543 221 603 178 639 215 619 310 587 279 532 319Z" fill="var(--paper)" stroke-width="2.7"/>
    <path d="M543 221L532 318M603 178L587 279M476 293l5 -31M540 215l-16 -9M594 188l-32 22M631 236l-7 46" stroke-width="1.4"/>
    <path d="M491 224Q502 219 505 231T535 249L556 232Q577 217 579 235T593 236Q606 227 620 258L629 262M489 231Q499 228 501 238T534 255L556 238Q571 227 574 238T594 244Q606 237 614 256L627 269M486 242Q492 236 499 247T537 260M594 251Q606 245 612 262L626 276M485 249Q497 246 496 254T526 269" stroke-width="1.2"/>
    <path d="M481 301l19 -24 5 10 13 -19 11 32 -9 -12 -2 8 -8 -5 -7 8 -4 -7 -9 9ZM556 285l14 -30 5 7 9 -11 -2 22 -5 -6 -4 7 -4 -8ZM602 204l7 -8 15 23 -10 -8 -2 5Z" fill="var(--ink)" stroke-width="1"/>
    <path d="M519 274l3 12 -5 -4 -4 3M498 284l-4 7M570 259l-4 9M608 201l6 8" stroke="var(--paper)" stroke-width="1.2"/>
    <path d="M497 303l26 10M540 308l22 -16M551 295l12 -8M591 277l21 20M598 278l10 9M545 229l12 -9" stroke-width="1"/>
    <path class="itinerary" d="M511 222C501 259 550 274 562 241S586 218 611 233" stroke-dasharray="2 5" stroke-width="2.8"/>
    <circle cx="511" cy="222" r="3.3" fill="var(--ink)"/>
    <path class="destination" d="M606 228l11 10m-1 -11l-11 12" stroke-width="3.2"/>`
  },
  wheel: {
    box: '0 0 160 150',
    paths: `
    <path d="M79 9C167 7 170 140 81 141S-10 12 79 9Z" stroke-width="3"/>
    <path d="M19 48Q34 11 77 11M101 13Q135 24 143 56M139 103Q125 135 87 139"/>
    <path d="M80 20C153 20 155 129 80 130S6 21 80 20Z" stroke-width="2.6"/>
    <path d="M16 81Q25 137 84 139Q145 134 145 69Q140 126 83 131Q29 132 16 81Z" fill="var(--ink)"/>
    <path d="M25 62L64 66Q79 53 96 65L135 60 135 78Q93 79 89 129L72 130Q69 86 26 80Z" fill="var(--ink)"/>
    <path d="M31 69L56 73M102 72L129 67M80 102L81 123" stroke="var(--paper)" stroke-width="3"/>
    <circle cx="80" cy="79" r="17" fill="var(--paper)"/>
    <circle cx="80" cy="79" r="12"/>
    <path class="destination" d="M80 11v7" stroke-width="5"/>`
  },
  boulder: hill,
  clock: {
    box: '774 125 130 130',
    paths: `
    <path d="M839 140C910 137 904 241 838 240S773 142 839 140Z" stroke-width="3"/>
    <path d="M789 201Q779 154 830 140M864 145Q885 153 890 183M808 232Q825 245 854 240"/>
    <path d="M803 154A52 52 0 0 0 861 238Q795 246 792 184Z" fill="var(--ink)"/>
    <circle cx="839" cy="190" r="46" stroke-width=".95"/>
    <circle cx="839" cy="190" r="42" stroke-dasharray="0.8 3.6" stroke-width="1.8"/>
    <circle cx="839" cy="212" r="10" stroke-width="1"/>
    <path d="M839 211l5 -6M841 211l-3 1M796 168l8 -12m76 7l5 11M807 233l13 7" stroke-width="1.2"/>
    <path d="M839 143V151M886 190H877M840 235V227M793 189H800" stroke-width="3"/>
    <path d="M815 150l3 5M798 167l5 3M798 212l5 -2M815 230l3 -5M862 230l-3 -5M879 213l-5 -3M879 166l-5 3M862 150l-3 5"/>
    <path class="short-hand" d="M843 193L836 186 814 175 830 188Z" fill="var(--ink)" stroke-width="1.7"/>
    <path class="long-hand" d="M834 199L857 157" stroke-width="3"/>
    <circle cx="839" cy="190" r="4" fill="var(--ink)"/>`
  },
  radio: {
    box: '453 411 194 148',
    paths: `
    <path d="M485 548L483 474 608 470 620 478 618 548Z M605 471L605 546M486 479L605 478M496 485H594V500H496ZM512 471V457H579V470M525 473L627 423" stroke-width="2.8"/>
    <path d="M607 471l13 7 -2 70 -12 -1Z" fill="var(--ink)"/>
    <path d="M497 509H552M497 515L552 514M497 521H552M497 527L552 526M497 533H552M497 539L552 538M484 484L483 536M503 551L553 549"/>
    <path stroke-width="1.4" d="M505 485v6m8 -6v4m8 -4v6m8 -6v4m8 -4v6m8 -6v4m8 -4v6m8 -6v4m8 -4v6m8 -6v4m8 -4v6"/>
    <path class="tuner" stroke-width="4" d="M536 486V500"/>
    <circle cx="627" cy="423" r="3" fill="var(--ink)"/>
    <path d="M482 549l150 -2 12 4 -140 2ZM485 474l11 -5 113 -1 -5 3Z" fill="var(--ink)" stroke-width=".8"/>
    <path d="M610 478l6 6m-6 1l6 6m-6 3l6 6m-6 3l6 6m-6 3l6 6m-6 3l6 6m-6 3l6 6m-6 3l5 5" stroke="var(--paper)" stroke-width="1"/>
    <path d="M502 504v38m6 -38v38m7 -38v38m7 -38v38m7 -38v38m7 -38v38m7 -38v38m6 -38v38" stroke-width=".72"/>
    <path d="M579 503a20 20 0 1 1 -19 16" stroke-dasharray="1 4" stroke-width="2"/>
    <circle cx="579" cy="523" r="14" fill="var(--ink)"/>
    <path d="M579 511l-4 7" stroke="var(--paper)"/>
    <path class="signal" d="M484 446q-13 6 -6 19M477 437q-20 8 -9 29M470 427q-26 13 -15 41" stroke-width="3"/>`
  },
  tree: {
    box: '718 325 240 236',
    paths: `
    <g class="boughs">
      <path fill="var(--ink)" d="M786 541Q819 535 821 508L826 466 805 430 774 412 751 414 775 409 801 422 784 387 798 409 800 379 803 412 825 444 818 401 807 369 823 388 839 350 825 396 837 449 857 409 851 378 863 399 873 374 867 410 855 434 887 413 906 384 896 410 929 402 900 416 882 422 855 447 842 469Q828 511 842 529L868 542 831 536 813 542 818 534Z" stroke-width="1.4"/>
      <path stroke-width="1.6" d="M806 429l-5 -1 -14 5 -27 -1M785 431l-14 13M782 404l-18 -15 -3 -14M772 397l-23 -7M785 389l-8 -22M792 398l-1 -28M823 405l-4 -32 -14 -16M818 370l4 -26M836 417l7 -24 -8 -22 16 -25M837 372l-2 -17M864 409l24 -33 -1 -26M886 376l19 -14M858 437l12 3 23 -10 22 4M891 430l-2 13M873 441l-8 15M902 400l23 -19M913 407l23 10M917 389l-3 -13"/>
      <path stroke="var(--paper)" stroke-width="1.3" d="M827 532Q821 516 831 462L810 426M829 532l4 -11M835 463l13 -21M832 450l-9 -39M794 411l10 14M867 432l19 -13M858 420l5 -15M825 534l-18 4"/>
      <g fill="var(--ink)" stroke="none">
        ${[[760,404,22],[779,381,27],[810,363,31],[838,351,28],[866,364,32],[895,373,27],[919,396,25],[794,400,17],[842,386,21],[879,409,17],[771,432,17],[814,392,10],[913,429,12],[859,445,10]].map(([x,y,r],i)=>`
          <g transform="translate(${x} ${y}) rotate(${i%2?11:-14}) scale(${r/22})">
            <path d="M-22 -1q5 -4 9 -2l-6 -7 8 4 -2 -10 6 7 2 -8 2 9 9 -11 -4 12 12 -7 -5 8 13 -2 -9 6 10 3 -10 2 5 5 -12 -4 -2 9 -5 -8 -9 7 2 -8 -11 3 9 -6Z"/>
            <path d="M-24 -7l5 2 -5 1ZM-13 -20l5 5 -4 -1ZM13 -18l-5 5 2 -5ZM22 -14l-3 5 -3 -1ZM24 6l-3 3 6 1ZM-18 11l-6 4 2 -5ZM-5 16l6 -4 -3 6Z"/>
          </g>`).join('')}
      </g>
    </g>
    <path d="M736 547l74 -7 115 2 -41 3 70 1M791 550l94 -2M806 535l-27 -3m92 4l19 -4m-8 5l5 -9M776 541l-5 -8 -2 7 -11 -3" stroke-width="1.5"/>
    <path class="fruit" d="M890 440c-10 -5 -13 15 -1 15s13 -20 1 -15l6 -8" fill="var(--ink)"/>`
  },
  door: {
    box: '0 0 190 150',
    paths: `<path d="M8 115L181 119M64 115L67 22 124 18 126 117Z"/>
    <path d="M70 25L117 38 119 109 66 115Z M65 116L125 118 172 141Z" fill="var(--ink)"/>
    <circle cx="109" cy="74" r="3" fill="var(--paper)"/>`
  }
}

function drawMotif(motif) {
  const {box, paths} = Object.hasOwn(cabinetArt, motif) ? cabinetArt[motif] : cabinetArt.door
  return `<svg class="project-motif" viewBox="${box}" aria-hidden="true" fill="none"
    stroke="var(--ink)" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">${paths}</svg>`
}

function drawCabinet(projects) {
  const wide = projects.length === 3
  const shelves = wide ? `<path d="M420 119L994 98 999 623 415 599Z M417 350L996 349M700 350L703 109" stroke-width="3"/>
    <path d="M420 118L440 141 436 333 417 350Z M703 109L723 129 720 332 700 350Z M417 350L437 368 432 582 415 599Z" fill="var(--ink)"/>
    <path d="M441 141L702 131M436 333L698 333M723 129L992 117M720 332L995 331M437 368L996 366M434 583L996 611"/>
    <path stroke-width="1.35" d="M425 116L623 111M440 144L548 136M415 347L544 349M704 208L707 127M831 352L994 351M996 477L1002 610M596 605L693 613M441 580L553 585M414 421L413 589"/>`
    : `<path d="M420 119L994 98 999 623 415 599Z M417 394L680 394 684 109M681 393L677 610M684 301L995 297" stroke-width="3"/>
    <path d="M420 118L440 141 436 379 417 394Z M684 109L704 129 700 288 683 301Z M417 394L437 409 432 582 415 599Z M681 302L699 319 697 600 677 610Z" fill="var(--ink)"/>
    <path d="M441 141L682 131M437 380L678 380M705 130L992 117M700 287L995 283M437 409L678 409M434 583L675 591M697 319L996 315M697 599L996 611"/>
    <path stroke-width="1.35" d="M425 116L623 111M440 144L548 136M415 390L544 394M683 208L687 127M831 306L994 299M697 300L777 297M996 477L1002 610M596 605L693 613M441 580L553 585M414 421L413 589"/>`
  const slots = wide ? [
    [420,119,280,231,146,316], [703,110,291,239,152,316], [417,350,579,249,182,571]
  ] : [
    // Hit area, drawing height and title baseline
    [420,119,260,275,190,361], [684,110,310,187,126,271],
    [417,394,260,205,145,576], [681,301,314,308,234,582]
  ]
  return shelves + projects.slice(0, 4).map(({slug, title, motif}, i) => {
    const [x,y,w,h,size,baseline] = slots[i]
    const center = x + w / 2 + 5
    const chars = Array.from(title)
    const label = chars.length > 16 ? chars.slice(0, 15).join('') + '…' : title
    const units = Array.from(label).reduce((n,c) => n + (/[^\x00-\x7f]|[WM]/.test(c) ? 1 : .58), 0)
    const fit = units * 31 > w - 52 ? `textLength="${w - 52}" lengthAdjust="spacingAndGlyphs"` : ''
    return `<a class="exhibit" href="/projects/${encodeURIComponent(slug)}/" data-slug="${escapeHTML(slug)}" aria-label="${escapeHTML(title)}">
      <rect class="shelf-hit" x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" stroke="none"/>
      <svg x="${center - w/2 + 20}" y="${baseline - size - 21}" width="${w - 40}" height="${size}">${drawMotif(motif)}</svg>
      <text x="${center}" y="${baseline}" ${fit} text-anchor="middle" stroke="none">${escapeHTML(label)}</text>
    </a>`
  }).join('')
}
