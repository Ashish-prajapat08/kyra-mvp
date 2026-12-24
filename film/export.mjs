import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { edit } from './edit.mjs'
const stamp = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23)
const cues = edit.map(([t, n, a, b, words]) => [
  t,
  t + b - a,
  (n === 'kyra' ? 'Kyra' : 'Tara') + ' — ' + words.replace('|', ' '),
])
cues.push(
  [0, 2, '[Soft guitar music]'],
  [28.5, 30.35, '[On screen] Me encanta el azul.'],
  [49.85, 51.98, '[Music continues over lunch]'],
  [62.35, 65, '[Music fades]'],
)
writeFileSync(
  'public/video/day.vtt',
  'WEBVTT\n\n' +
    cues
      .sort(([a], [b]) => a - b)
      .map(([t, end, words]) => stamp(t) + ' --> ' + stamp(end) + ' line:12%\n' + words + '\n\n')
      .join(''),
)
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  '-i',
  'public/video/day.mp4',
  '-vf',
  'scale=896:504',
  '-c:v',
  'libx264',
  '-crf',
  '24',
  '-preset',
  'medium',
  '-c:a',
  'copy',
  '-movflags',
  '+faststart',
  'public/video/day-small.mp4',
])
