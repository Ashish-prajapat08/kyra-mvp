import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { edit, length } from './edit.mjs'
const takes = ['tara', 'lead', 'kyra', 'bed']
const wav = (name) => 'film/source/' + name + '.wav'
const inputs = takes.flatMap((name) => ['-i', wav(name)])
const timeline = edit.map(([time, name, a, b], i) =>
  `[${takes.indexOf(name)}:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=in:d=.05,afade=out:st=${b - a - 0.085}:d=.08,highpass=f=75,loudnorm=I=-17:LRA=9:TP=-2,aresample=48000,adelay=${Math.round(time * 1000)}:all=1[t${i}]`.replaceAll(
    'd=.',
    'd=0.',
  ),
)
const voices = edit.map((_, i) => '[t' + i + ']').join('')
const stems =
  timeline.join(';') +
  ';' +
  voices +
  'amix=inputs=' +
  edit.length +
  ':normalize=0,apad=whole_dur=' +
  length
const run = (chain, target) =>
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    ...inputs,
    '-filter_complex',
    chain,
    '-t',
    String(length),
    target,
  ])
run(stems, wav('speech'))
// Drive the mouth and waveform from 24 fps RMS windows of the actual dialogue.
const pcm = execFileSync(
  'ffmpeg',
  ['-v', 'error', '-i', wav('speech'), '-ac', '1', '-ar', '12000', '-f', 's16le', '-'],
  { maxBuffer: 4e6 },
)
const levels = Array.from({ length: length * 24 }, (_, f) => {
  let power = 0
  for (let j = 0; j < 500; j++) power += pcm.readInt16LE(1000 * f + j * 2) ** 2
  return Math.min(1, Math.round(Math.sqrt(power / 500) / 42) / 100)
})
writeFileSync('film/source/levels.json', JSON.stringify(levels))
run(
  stems +
    '[v];[3:a]atrim=end=65,volume=-6dB,afade=out:st=62:d=3[m];[v][m]amix=inputs=2:normalize=0,alimiter=limit=0.93:level=0:latency=1',
  wav('mix'),
)
