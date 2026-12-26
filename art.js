/* One illustration style: flat fills, a single brown outline. Mascot, house, stone, icons. */
(function () {
  const INK = '#493A2A';

  /* Trạng Quỳnh. mood: hello | think | surprise | cheer */
  function mascot(mood = 'hello', width = 140, stoneNumber) {
    const talking = mood === 'talk';
    if (talking) mood = 'hello';
    const eyes = {
      hello: `<circle cx="63" cy="73" r="3.6" fill="${INK}"/><circle cx="97" cy="73" r="3.6" fill="${INK}"/><path d="M54 65q9-5 17-1M89 60q9-5 17 0" fill="none"/>`,
      think: `<circle cx="66" cy="71" r="3.6" fill="${INK}"/><circle cx="100" cy="71" r="3.6" fill="${INK}"/><path d="M55 62q8-2 16 1M89 59q9-6 17-3" fill="none"/>`,
      surprise: `<circle cx="63" cy="73" r="4.6" fill="${INK}"/><circle cx="97" cy="73" r="4.6" fill="${INK}"/><path d="M54 61q9-7 17-2M89 59q9-5 17 2" fill="none"/>`,
      cheer: `<path d="M57 75q6-8 13 0M90 75q6-8 13 0" fill="none"/><path d="M55 63q8-5 16-2M89 61q8-3 16 2" fill="none"/>`
    }[mood];
    const mouth = {
      hello: `<path d="M68 92q13 9 27-4" fill="none"/>`,
      think: `<path d="M71 93q10-3 20-1" fill="none"/>`,
      surprise: `<ellipse cx="80" cy="94" rx="6" ry="7" fill="#8A3F33"/>`,
      cheer: `<path d="M66 88q14 20 29 0z" fill="#8A3F33"/>`
    }[mood];
    const lips = talking ? `<g class="talk-rest">${mouth}</g><ellipse class="talk-open" cx="81" cy="94" rx="9" ry="8" fill="#8A3F33"/>` : mouth;
    const held = stoneNumber ? `<path d="M96 152c-3-16 12-28 30-27 18 1 30 13 27 30-3 15-15 23-31 22s-23-11-26-25z" fill="#E5AC2F" stroke="#B77B12" stroke-width="3.5"/>
      <text x="124" y="159" text-anchor="middle" stroke="none" fill="#493A2A" font-size="22" font-weight="700">${stoneNumber}</text>
      <circle cx="101" cy="165" r="9" fill="#F8D5A8"/>` : '';
    return `<svg width="${width}" viewBox="0 0 160 190" role="img" aria-label="Trạng Quỳnh" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 188c2-42 18-62 40-68h36c22 6 38 26 40 68z" fill="#7A5A32"/>
      <path d="M66 119l14 14 14-14" fill="#FFF8E8"/>
      <path d="M62 120q18 26 36 0M94 128q10 16 8 60" fill="none" stroke="#E5AC2F" stroke-width="3.5"/>
      <circle cx="101" cy="148" r="3" fill="#E5AC2F" stroke="none"/>
      <ellipse cx="42" cy="79" rx="7" ry="10" fill="#F3C99B"/><ellipse cx="118" cy="79" rx="7" ry="10" fill="#F3C99B"/>
      <path d="M44 62c0 36 14 56 36 56s36-20 36-56S100 34 80 34 44 40 44 62z" fill="#F8D5A8"/>
      <path d="M35 58C32 28 52 10 80 10s48 18 45 48c-12-9-27-13-45-13s-33 4-45 13z" fill="#4A3426"/>
      <path d="M40 41q40-24 80 0M48 27q32-18 64 0" fill="none" stroke="#8A6B48"/>
      <path d="M72 46l8-9 8 9" fill="#E5AC2F"/>
      <g stroke-width="2.8">${eyes}${lips}</g>
      <path d="M80 77q-4 8 2 9" fill="none"/>
      <circle cx="56" cy="87" r="5" fill="#E99C7E" stroke="none" opacity=".55"/><circle cx="104" cy="87" r="5" fill="#E99C7E" stroke="none" opacity=".55"/>
      <g transform="${mood === 'cheer' ? 'rotate(-20 40 160)' : ''}">
        <path d="M40 166L8 130q22-22 52-8z" fill="#FFF0C7"/>
        <path d="M40 166L19 122M40 166L34 116M40 166L48 116" fill="none" stroke="#B77B12" stroke-width="1.8"/>
        <circle cx="41" cy="166" r="9" fill="#F8D5A8"/>
      </g>
      ${held}
    </svg>`;
  }

  /* A tile-roofed house. built: 0..10 stones in the foundation. */
  function house(built = 10, width = 96) {
    const done = built >= 10;
    const stones = Array.from({ length: 10 }, (_, i) => {
      const x = 14 + (i % 5) * 18.4, y = i < 5 ? 75 : 66;
      return `<rect x="${x}" y="${y}" width="17" height="8" rx="3.5" fill="${i < built ? '#E5AC2F' : 'none'}" stroke="${i < built ? '#B77B12' : '#CFC4A8'}" ${i < built ? '' : 'stroke-dasharray="2 2"'}/>`;
    }).join('');
    const line = done ? INK : '#CFC4A8';
    return `<svg width="${width}" viewBox="0 0 120 88" aria-hidden="true" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <g stroke="${line}" ${done ? '' : 'stroke-dasharray="4 4"'}>
        <path d="M24 38h72v27H24z" fill="${done ? '#FFFFFF' : 'none'}"/>
        <path d="M6 38q10-2 14-10L40 10h40l20 18q4 8 14 10z" fill="${done ? '#A8573F' : 'none'}"/>
        <path d="M51 65V47h18v18" fill="${done ? '#7A5A32' : 'none'}"/>
        <path d="M32 46h11v9H32zM77 46h11v9H77z" fill="${done ? '#FFF0C7' : 'none'}"/>
      </g>
      ${done ? '<path d="M36 22h48M30 30h60" stroke="#8A3F2C" fill="none"/>' : ''}
      ${stones}
    </svg>`;
  }

  const stonePaths = [
    'M9 30C5 18 14 8 25 8c11-1 19 7 17 19-2 11-9 15-19 15S12 39 9 30z',
    'M6 27C7 15 18 9 29 11c10 2 15 9 13 19-2 9-12 12-22 11C11 40 5 36 6 27z',
    'M10 16C18 6 34 7 40 17c6 10 3 22-9 25-11 3-23 0-25-10-1-7 0-11 4-16z'
  ];
  const stone = (i) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${stonePaths[i % 3]}"/></svg>`;

  const paths = {
    home: 'M4 11l8-7 8 7M6 10v10h12V10',
    stones: 'M4 19h7v-6H4zM13 19h7v-6h-7zM8.500 11h7V5h-7z',
    mic: 'M12 4a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V7a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
    chart: 'M4 4v16h16M8 15l4-5 3 3 5-6',
    video: 'M4 7h11v10H4zM15 11l5-3v8l-5-3',
    bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4'
  };
  const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;

  const logo = `<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#E5AC2F"/><path d="M6 18C5 9 11 6 16 6s11 3 10 12c-6-4-14-4-20 0z" fill="#493A2A"/><path d="M11 22q5 4 10-1" fill="none" stroke="#493A2A" stroke-width="2.2" stroke-linecap="round"/></svg>`;

  CQ.art = { mascot, house, stone, icon, logo };
})();
