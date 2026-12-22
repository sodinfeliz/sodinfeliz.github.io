// Made-up services. The colors and numbers were worked out once with the app's own rules.
type Service = {
  // What is drawn on a 100 by 100 icon.
  art: string
  // The color picked from the icon, and the same color made fit to glow on the dark page.
  accent: string
  bloom: string
  // Which of the six patterns, and the numbers that bend it. Both come from a hash of the name.
  family?: number
  seed?: number[]
}
export const services = {
  Reelhouse: {
    art: '<radialGradient id="gR" cx=".75" cy=".85" r="1"><stop stop-color="#c8102a"/><stop offset="1" stop-color="#ff6a5a"/></radialGradient><rect width="100" height="100" fill="url(#gR)"/><rect x="20" y="29" width="60" height="42" rx="9" fill="#fff"/><path d="M44 39.5v21l17-10.5z" fill="#c81a2b"/>',
    accent: '#ca132b',
    bloom: '#ca3246',
    family: 1,
    seed: [215, 52, 163, 2, 170, 105],
  },
  Tempo: {
    art: '<linearGradient id="gT" x2="0" y2="1"><stop stop-color="#3be08a"/><stop offset="1" stop-color="#0c9a57"/></linearGradient><rect width="100" height="100" fill="url(#gT)"/><path d="M26 42v16M42 28v44M58 36v28M74 45v10" stroke="#fff" stroke-width="8.5"/>',
    accent: '#38dc87',
    bloom: '#38dc87',
  },
  Nimbus: {
    art: '<rect width="100" height="100" fill="#f7f9fc"/><linearGradient id="gN" x2="0" y2="1"><stop stop-color="#58b0ff"/><stop offset="1" stop-color="#1f6fe8"/></linearGradient><path d="M31 71a15 15 0 0 1-1-30 21 21 0 0 1 40-3 16.5 16.5 0 0 1 1 33z" fill="url(#gN)"/>',
    accent: '#2677ea',
    bloom: '#6384d3',
    family: 4,
    seed: [125, 201, 23, 184, 70, 121],
  },
  Inkwell: {
    art: '<linearGradient id="gI" x2="0" y2="1"><stop stop-color="#ffd25e"/><stop offset="1" stop-color="#f09a1a"/></linearGradient><rect width="100" height="100" fill="url(#gI)"/><path d="M50 22c12 17 19 27 19 37a19 19 0 0 1-38 0c0-10 7-20 19-37z" fill="#3a2205"/>',
    accent: '#f09c1d',
    bloom: '#f0a83c',
    family: 2,
    seed: [88, 25, 245, 29, 134, 134],
  },
  Gazette: {
    art: '<rect width="100" height="100" fill="#f3ede2"/><path d="M22 27h56" stroke="#22201d" stroke-width="9"/><path d="M58 47h20M58 60h20M22 74h56" stroke="#8b857b" stroke-width="5"/><rect x="21" y="43" width="28" height="21" rx="2" fill="#a83a2c"/>',
    accent: '#a83a2c',
    bloom: '#b33e2f',
  },
  Draftly: {
    art: '<linearGradient id="gD" x2="0" y2="1"><stop stop-color="#a98bff"/><stop offset="1" stop-color="#5b37d6"/></linearGradient><rect width="100" height="100" fill="url(#gD)"/><path d="M27 68C27 38 73 62 73 32" stroke="#fff" stroke-width="7"/><circle cx="27" cy="68" r="8" fill="#fff"/><circle cx="73" cy="32" r="8" fill="#fff"/>',
    accent: '#5e3bd8',
    bloom: '#714cc5',
    family: 0,
    seed: [247, 9, 40, 39, 47, 123],
  },
  Stride: {
    art: '<rect width="100" height="100" fill="#15171a"/><path d="M20 61l16-22 13 26 14-34 17 25" stroke="#b9ee3c" stroke-width="9.5"/>',
    accent: '#b5e93b',
    bloom: '#b5e93b',
    family: 3,
    seed: [214, 181, 144, 87, 9, 138],
  },
  Orchard: {
    art: '<rect width="100" height="100" fill="#121513"/><path d="M27 73C22 44 40 26 75 25c2 35-15 53-44 48" fill="#5fd06a"/><path d="M24 79c8-18 18-28 32-36" stroke="#121513" stroke-width="6"/>',
    accent: '#5fd06a',
    bloom: '#5fd06a',
    family: 2,
    seed: [104, 86, 109, 198, 153, 246],
  },
  Lingo: {
    art: '<linearGradient id="gL" x2="0" y2="1"><stop stop-color="#3fd6d0"/><stop offset="1" stop-color="#0c8f9e"/></linearGradient><rect width="100" height="100" fill="url(#gL)"/><path d="M32 28h36a11 11 0 0 1 11 11v16a11 11 0 0 1-11 11H50L35 78V66h-3a11 11 0 0 1-11-11V39a11 11 0 0 1 11-11z" fill="#fff"/>',
    accent: '#0e92a0',
    bloom: '#66a0a2',
    family: 5,
    seed: [28, 108, 99, 74, 100, 212],
  },
} satisfies Record<string, Service>
export type Name = keyof typeof services

export const picture = (name: Name) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round">${services[name].art}</svg>`,
  )

// The icons at 10 by 10 pixels, row by row, and which pixel the app takes.
export const pixels = {
  Reelhouse: {
    best: 87,
    colors:
      'ff6a5afe6959fc6557f96155f75d53f55a52f45951f45850f45951f55a52fe6859fb6356f75d53f45951f2554ff0524def504cef4f4cef504cf0524dfb6356f75c53f45d56f1635fef5f5ced5c5bec5a5aea4d4ee94747eb4948f75d53f35650fdebebfffffffffffffffffffffffffce9eae43e43e64144f45951f0514dffffffffffffe38991ebaab0fffefeffffffdf353ee13840f2554fed4c4affffffffffffe38991ebaab0fffefeffffffd92d39dc313bf0524deb4948fce9eafffffffffffffffffffffffffae5e8d42435d82a38ef504ce94747e54549e24951dd414dd93a49d43345cf2236d01d31d42435ef4f4ce94647e43d42de343dd92b38d32234ce192fca132cce192fd32234ef504ce94747e43e43df353ed92d39d42435d01d31ce192fd01d31d42435',
  },
  Nimbus: {
    best: 63,
    colors:
      'f7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fceff5fcb0d7fdacd6fdebf3fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fc7ab9fa4ba2fa4ba2fa6bb1fae3eefcf7f9fcf7f9fcf7f9fce7f0fb6aabf63f94f53f94f53f94f53f94f54094f5b5d4f9f7f9fcf7f9fca5c9f73385f03385f03385f03385f03385f03385f073abf4f7f9fcf7f9fcd6e5f93681ec2677eb2677eb2677eb2677eb2e7cecbad4f7f7f9fcf7f9fcf7f9fcf0f5fbe1ebfae1ebfae1ebfae1ebfaeef3fbf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fcf7f9fc',
  },
  Orchard: {
    best: 35,
    colors:
      '121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513213b243262372544291215131215131215131215131215131d30204fa9585fd06a5fd06a38723e121513121513121513121513141a1554b65e46924d3366395fd06a2e5933121513121513121513121513284a2c3f83463c7c435fd06a5cc86618241a121513121513121513121513213924366e3c5fd06a5dca672d56311215131215131215131215131215131215132a502e2c55311a271c121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513121513',
  },
}
