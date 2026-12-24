export const chapters = [
  {
    at: 0,
    title: 'Inside the frame.',
    label: 'Overview',
    copy: 'Scroll to take the glasses apart, piece by piece.',
  },
  {
    at: 0.22,
    title: 'Just the view.',
    label: 'Lenses',
    copy: 'Two clear lenses. No screen between you and the world.',
  },
  {
    at: 0.38,
    title: 'At the hinge.',
    label: 'Hinges',
    copy: 'The temples meet the frame at two folding joints.',
  },
  {
    at: 0.56,
    title: 'Voice in. Sound out.',
    label: 'Audio',
    copy: 'A microphone picks up your voice. The speakers bring the answer to your ears.',
  },
  {
    at: 0.74,
    title: 'Piece by piece.',
    label: 'Exploded view',
    copy: 'See how the lenses, controls and audio components fit around the frame.',
  },
  {
    at: 1,
    title: 'Back together.',
    label: 'Assembly',
    copy: 'The frame handles sound. The Kyra app on your iPhone does the rest.',
  },
]
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export function step(a: number, b: number, t: number) {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export function pose(t: number) {
  const close = step(0.768, 0.94, t)
  const split = (a: number, b: number, end: number) =>
    step(a, b, t) * (1 - step(end, end + (b - a) * 0.79, t))
  return {
    lenses: split(0.065, 0.226, 0.81),
    hinges: split(0.212, 0.38, 0.787),
    housing: split(0.326, 0.49, 0.767),
    audio: split(0.425, 0.57, 0.75),
    macro: step(0.36, 0.523, t) * (1 - step(0.574, 0.704, t)),
    yaw:
      -0.58 +
      0.31 * step(0, 0.175, t) -
      0.82 * step(0.165, 0.558, t) +
      0.46 * step(0.564, 0.763, t) +
      1.16 * step(0.775, 1, t),
    pitch:
      0.192 +
      0.17 * step(0.05, 0.32, t) +
      0.066 * step(0.32, 0.56, t) +
      0.054 * step(0.563, 0.75, t) -
      0.275 * close,
    roll:
      -0.046 +
      0.093 * step(0, 0.22, t) -
      0.116 * step(0.23, 0.47, t) +
      0.123 * step(0.52, 0.72, t) -
      0.03 * close,
  }
}
export function chapterAt(t: number) {
  return t < 0.12 ? 0 : t < 0.29 ? 1 : t < 0.445 ? 2 : t < 0.635 ? 3 : t < 0.855 ? 4 : 5
}
