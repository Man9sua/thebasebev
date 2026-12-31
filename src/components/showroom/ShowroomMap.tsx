// Roads around the showroom from OpenStreetMap (ODbL), projected to a 1200 x 675 box with the
// showroom at the centre, 25.12442 N 55.24456 E, 1 px about 2.2 m. Drawn here instead of a Google
// embed: no neighbouring shops and garages, no third-party script, the brand's own colours.
const ROADS = {
  minor: "M354 29l116 85M182 130l-8 6l-10 0M250 145l91-124M185 152l-5-12l2-10M182 130l17-23M129 749l166-225l7-14M992 467l-28 26l-5 11l-2 12l8 49l4 19l10 18l39 54l13 34l4 29M302 510l0-5l-4-7l-199-147M205 178l5 12l0 8l-4 7M206 205l13-8l13 1M104-42l-9 17l-1 7M77 23l15-13l48-68M1039 719l-5-34l-12-30l-12-21l-24-29M1067 461l27 22M1046 448l12 4l9 9M1029 456l21-3l17 8M1043 448l0 0M1119 481l38-47M1094 483l11 15l5 2l4-4l5-15M1094 483l16 6l9-8M1182 407l35-42M1157 434l4-3l14-5l7-19M1157 434l9-16l16-11M1208 301l-16 15l-5-1l-15-10M1216 340l-14-13l-2-6l14-21l6-6M1208 274l-39-31M1030 432l3 9l-3 7l-29 10l-9 9M1116 546l1-15l6-12l119-149M1245 305l-7-5M92 361l8-3l12 3M112 361l-5-9l0-11M341 21l13 8M354 29l-10-12M1160 240l9 3M1169 243l-4-9M1164 238l0 0M270 118l-44-28l-35-24l0-2l6-10M223 88l7-10M249 95l9 7l-2 6M245 101l5-6l-1-3l-61-45M344 17l45-62M480 121l60 44l11 2M551 167l7-4l12-17M578 135l81-110M659 25l53-73M15 92l-8 2l-13 15M206 205l-38 52M164 263l-121 165M34 440l-87 118M43 428l-9 12M168 257l-4 6M570 146l8-11M470 114l10 7M341 21l3-4M1172 305l-6-6M1120 556l-4-10M1116 546l-6 9M1172 305l20 16l4-1l10-8M986 605l-13-32l-9-50l0-13l5-14l31-30M986 605l-11-16l-4-13l-9-66l5-15l24-24l9-5M1029 456l14-8M1022 655l-4 1M1040 445l-8 7l-23 5l-17 10M1000 466l29-10",
  mid: "M609 465l-20-21l-3-7l-1-15l7-17M842 53l-187 255M1159 562l-104-15l-4 3l2 3l106 15M1176 727l10-65l1-23l-4-34M830 80l97-131M573 414l-10 4l-8-1l-30-14M1176 591l3 67l-9 60M898-23l-56 76M655 308l-67 92l-15 14M592 405l81-110M673 295l157-215M925-59l-27 36M1176 571l0 20M1267 419l-68 83l-10 18l-8 22M1177 565l-1 6M1181 542l-4 23M1183 572l1-6M1183 605l0-33M1191 539l10-23l11-19l59-74M1212 569l-28-3M1184 566l-7-1M1176 571l7 1M1159 568l17 3M1184 566l7-27M1183 572l23 3M1177 565l-18-3",
  major: "M80 76l-8-12l-3-9l2-22M62 28l-18 9l-12-1l-12-6M5 31l19 23l2 15l-3 12M317 786l237-322M548 449l-8 19l-188 255M23 98l15-16l7-3l13-2l17 5M751 575l62 39M824 605l-60-35M815 616l56 33l39 26M46 50l-61-46l-27-16M9 117l14-19M49 63l5-7M23 98l26-35M-130 304l139-187M41 57l8 6M266 223l135 99M444 354l165 119M609 473l28 20M532 416l15 20l1 13M54 56l81-115M129-66l-42 60M742 569l9 6M640 486l-31-21M525 403l-83-62M431 332l-211-154M80 76l-26-20M107 95l-27-19M62 28l-16 22M87-6l-25 34M54 56l-8-6M764 570l-51-32M46 50l-5 7M15 92l-55 75M5 31l36 26M554 464l8-10l1-4l-6-5l-9 4M401 322l35 26M637 493l105 76M909 663l-81-55M164 136l-57-41M910 675l26 21l39 36M1012 751l-50-45l-53-43M554 464l10-5l11-1l34 15M359 280l-6-2l-24-16l-6 1l-11 16M713 538l-73-52M65 25l-1 7l-16 24l1 7M5 31l7 0l32 22l10 3M89 82l-12-3l-29-22l-7 0M23 98l4-12l17-24l2-12M609 465l-84-62M442 341l-11-9M220 178l-56-42M41 57l-26 35M-10 20l15 11M49 63l106 78M155 141l50 37M205 178l27 20M232 198l34 25M436 348l8 6M813 614l2 2M828 608l-4-3",
  motorway: "M684 615l9 17l13 17l29 22l21 9l24 4l31-4l32-13l15-12l14-18l11-20l4-15l0-42M887 560l2-50l2-7l6-6M675 546l9 69M907 404l-7 4l-38 42l-15 11l-17 6l-57 13l-55 22l-13 3l-24-1l-29-13l-5 0M755 722l139-22l31 4l28 13M675 546l-3 35l-17 106l-8 29M748 603l-107 132M815 616l14 16l3 17l-2 8l-7 10l-17 8l-20-5l-9-11l-3-17l7-21M817 574l18-15l17-4l16 7l7 6l3 8l1 17l-6 11l-7 6l-13 5l-25-7M756 565l-3-5l-16-13l-5-15l1-10l5-10l17-10l13 0l6 2l13 12l5 16l-9 25M748 603l-18 14l-7 3l-14 1l-9-4l-9-9l-5-13l3-18l13-13l18-2l22 7M683 725l293-363l59-78l58-86l85-151M962 706l-1-4l-35-37l-12-24l-21-105l0-23l4-16M783 557l-35 46M907 404l-124 153M1023 272l-7 3l-6 6l-103 123M1003 345l60-78l30-48M1093 219l54-93l51-96l37-80M781 621l36-47M701 729l26-42l54-66M817 574l186-229M897 497l10-21l92-120l4-11M637 493l2 7l28 29l8 17M1178 47l41-83l40-97M1211-59l-105 204l-45 71l-58 85l-374 465M699 725l15-21l5-3M1133 152l13-9l24-35l10-7l10-2l11 3l24 18M1229 117l-33-25l-6-7l-3-16l6-19l0-11",
};

export function ShowroomMap({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener" aria-label="The Base showroom on the map, Al Quoz Industrial Area 2, Dubai. Opens Google Maps.">
      <svg viewBox="0 0 1200 675" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <rect width="1200" height="675" fill="#f2f2f2" />
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={ROADS.minor} stroke="#fff" strokeWidth="5" />
          <path d={ROADS.mid} stroke="#fff" strokeWidth="8" />
          <path d={ROADS.major} stroke="#dcdcdc" strokeWidth="13" />
          <path d={ROADS.major} stroke="#fff" strokeWidth="10" />
          <path d={ROADS.motorway} stroke="#c9c9c9" strokeWidth="15" />
          <path d={ROADS.motorway} stroke="#e4e4e4" strokeWidth="11" />
        </g>
        <g fill="#6b6b6b" fontSize="15" fontWeight="600" textAnchor="middle">
          <text transform="translate(1007 295) rotate(-56)" dy="-14">Al Khail Road, E44</text>
          <text transform="translate(379 295) rotate(36)" dy="-10">Al Marabea Street</text>
          <text transform="translate(749 181) rotate(-54)" dy="-9">26 Street</text>
        </g>
        <g transform="translate(600 337)">
          <circle r="26" fill="#e3141b" opacity="0.15" />
          <circle r="11" fill="#e3141b" stroke="#fff" strokeWidth="4" />
          <g transform="translate(22 -58)">
            <rect width="196" height="44" rx="22" fill="#0e0e0e" />
            <text x="98" y="28" fill="#fff" fontSize="16" fontWeight="700" textAnchor="middle">The Base showroom</text>
          </g>
        </g>
        <text x="1188" y="664" fill="#8a8a8a" fontSize="11" textAnchor="end">© OpenStreetMap contributors</text>
      </svg>
    </a>
  );
}
