import { uid } from './date'
export type Muscle = 'Göğüs' | 'Sırt' | 'Omuz' | 'Ön kol' | 'Arka kol' | 'Bacak' | 'Kalça' | 'Karın' | 'Kardiyo'
export type Equip = 'Salon' | 'Dambıl' | 'Vücut ağırlığı'
export type Exercise = { n: string; m: Muscle; e: Equip[]; big?: boolean; time?: boolean }
export type ProgEx = { id: string; name: string; muscle: string; sets: number; reps: string; kg: number; rest: number }
export type ProgDay = { id: string; name: string; dow: number | null; ex: ProgEx[] }

const S: Equip = 'Salon', D: Equip = 'Dambıl', B: Equip = 'Vücut ağırlığı'
export const EXERCISES: Exercise[] = [
  { n: 'Bench press', m: 'Göğüs', e: [S], big: true }, { n: 'Incline dumbbell press', m: 'Göğüs', e: [S, D], big: true }, { n: 'Dumbbell floor press', m: 'Göğüs', e: [D], big: true },
  { n: 'Cable fly', m: 'Göğüs', e: [S] }, { n: 'Dumbbell fly', m: 'Göğüs', e: [S, D] }, { n: 'Chest press makinesi', m: 'Göğüs', e: [S] }, { n: 'Şınav', m: 'Göğüs', e: [S, D, B], big: true }, { n: 'Decline şınav', m: 'Göğüs', e: [B] }, { n: 'Geniş şınav', m: 'Göğüs', e: [B] },
  { n: 'Lat pulldown', m: 'Sırt', e: [S], big: true }, { n: 'Barbell row', m: 'Sırt', e: [S], big: true }, { n: 'Seated cable row', m: 'Sırt', e: [S] }, { n: 'Barfiks', m: 'Sırt', e: [S, B], big: true }, { n: 'Tek kol dumbbell row', m: 'Sırt', e: [S, D], big: true }, { n: 'Dumbbell pullover', m: 'Sırt', e: [S, D] }, { n: 'Chest supported row', m: 'Sırt', e: [S, D] }, { n: 'Ters şınav (masa altı row)', m: 'Sırt', e: [B], big: true }, { n: 'Superman', m: 'Sırt', e: [B] },
  { n: 'Overhead press', m: 'Omuz', e: [S], big: true }, { n: 'Dumbbell shoulder press', m: 'Omuz', e: [S, D], big: true }, { n: 'Lateral raise', m: 'Omuz', e: [S, D] }, { n: 'Rear delt fly', m: 'Omuz', e: [S, D] }, { n: 'Face pull', m: 'Omuz', e: [S] }, { n: 'Pike şınav', m: 'Omuz', e: [B], big: true }, { n: 'Omuz dokunuşlu plank', m: 'Omuz', e: [B] },
  { n: 'Barbell curl', m: 'Ön kol', e: [S] }, { n: 'Hammer curl', m: 'Ön kol', e: [S, D] }, { n: 'Incline curl', m: 'Ön kol', e: [S, D] }, { n: 'Chin-up', m: 'Ön kol', e: [B] },
  { n: 'Triceps pushdown', m: 'Arka kol', e: [S] }, { n: 'Overhead triceps extension', m: 'Arka kol', e: [S, D] }, { n: 'Skull crusher', m: 'Arka kol', e: [S, D] }, { n: 'Sandalyede dips', m: 'Arka kol', e: [B] }, { n: 'Elmas şınav', m: 'Arka kol', e: [B] },
  { n: 'Squat', m: 'Bacak', e: [S], big: true }, { n: 'Leg press', m: 'Bacak', e: [S], big: true }, { n: 'Goblet squat', m: 'Bacak', e: [S, D], big: true }, { n: 'Bulgarian split squat', m: 'Bacak', e: [S, D, B], big: true }, { n: 'Leg extension', m: 'Bacak', e: [S] }, { n: 'Leg curl', m: 'Bacak', e: [S] }, { n: 'Yürüyen lunge', m: 'Bacak', e: [S, D, B] }, { n: 'Vücut ağırlığı squat', m: 'Bacak', e: [B], big: true }, { n: 'Calf raise', m: 'Bacak', e: [S, D, B] },
  { n: 'Romanian deadlift', m: 'Kalça', e: [S, D], big: true }, { n: 'Hip thrust', m: 'Kalça', e: [S, D], big: true }, { n: 'Glute bridge', m: 'Kalça', e: [B], big: true }, { n: 'Tek bacak glute bridge', m: 'Kalça', e: [B] },
  { n: 'Plank', m: 'Karın', e: [S, D, B], time: true }, { n: 'Hanging leg raise', m: 'Karın', e: [S] }, { n: 'Cable crunch', m: 'Karın', e: [S] }, { n: 'Dead bug', m: 'Karın', e: [S, D, B] }, { n: 'Mountain climber', m: 'Karın', e: [B, D], time: true },
  { n: 'Koşu bandı (tempolu)', m: 'Kardiyo', e: [S], time: true }, { n: 'Eğimli yürüyüş', m: 'Kardiyo', e: [S], time: true }, { n: 'Kürek makinesi', m: 'Kardiyo', e: [S], time: true }, { n: 'İp atlama', m: 'Kardiyo', e: [D, B], time: true }, { n: 'Burpee', m: 'Kardiyo', e: [D, B], time: true }, { n: 'Koşu', m: 'Kardiyo', e: [S, D, B], time: true },
]
export const MUSCLES: Muscle[] = ['Göğüs', 'Sırt', 'Omuz', 'Ön kol', 'Arka kol', 'Bacak', 'Kalça', 'Karın', 'Kardiyo']
export type Goal = 'Kas kazan' | 'Güçlen' | 'Yağ yak' | 'Kondisyon'
export type Cfg = { goal: Goal; level: 'Yeni' | 'Orta' | 'İleri'; equip: Equip; days: number[]; mins: number }

const PUSH: Muscle[] = ['Göğüs', 'Omuz', 'Göğüs', 'Arka kol', 'Omuz', 'Arka kol', 'Karın']
const PULL: Muscle[] = ['Sırt', 'Sırt', 'Ön kol', 'Sırt', 'Ön kol', 'Karın', 'Sırt']
const LEGS: Muscle[] = ['Bacak', 'Kalça', 'Bacak', 'Karın', 'Bacak', 'Kalça', 'Karın']
const UPPER: Muscle[] = ['Göğüs', 'Sırt', 'Omuz', 'Sırt', 'Ön kol', 'Arka kol', 'Göğüs']
const FULLA: Muscle[] = ['Bacak', 'Göğüs', 'Sırt', 'Omuz', 'Kalça', 'Karın', 'Ön kol']
const FULLB: Muscle[] = ['Kalça', 'Sırt', 'Göğüs', 'Bacak', 'Omuz', 'Arka kol', 'Karın']
const SPLIT: Record<number, [string, Muscle[]][]> = {
  1: [['Tüm vücut', FULLA]],
  2: [['Tüm vücut A', FULLA], ['Tüm vücut B', FULLB]],
  3: [['İtiş', PUSH], ['Çekiş', PULL], ['Bacak', LEGS]],
  4: [['Üst vücut A', UPPER], ['Alt vücut A', LEGS], ['Üst vücut B', UPPER], ['Alt vücut B', LEGS]],
  5: [['İtiş', PUSH], ['Çekiş', PULL], ['Bacak', LEGS], ['Üst vücut', UPPER], ['Alt vücut', LEGS]],
  6: [['İtiş A', PUSH], ['Çekiş A', PULL], ['Bacak A', LEGS], ['İtiş B', PUSH], ['Çekiş B', PULL], ['Bacak B', LEGS]],
}
SPLIT[7] = [...SPLIT[6], ['Aktif dinlenme', ['Kardiyo', 'Karın', 'Karın']]]
const NEW3: [string, Muscle[]][] = [['Tüm vücut A', FULLA], ['Tüm vücut B', FULLB], ['Tüm vücut C', FULLA]]

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
export const pool = (m: string, e: Equip) => EXERCISES.filter(x => x.m === m && x.e.includes(e))

export function scheme(x: Exercise, goal: Goal, level: Cfg['level']): Pick<ProgEx, 'sets' | 'reps' | 'rest'> {
  if (x.m === 'Kardiyo') return { sets: goal === 'Kondisyon' ? 3 : 1, reps: goal === 'Kondisyon' ? '6 dk' : '12 dk', rest: 60 }
  if (x.time) return { sets: 3, reps: '40 sn', rest: 45 }
  const s = (x.big ? 4 : 3) - (level === 'Yeni' ? 1 : 0)
  if (goal === 'Güçlen') return { sets: s + (x.big && level === 'İleri' ? 1 : 0), reps: x.big ? '5' : '8', rest: x.big ? 180 : 90 }
  if (goal === 'Kas kazan') return { sets: s, reps: x.big ? '8-10' : '10-12', rest: x.big ? 120 : 75 }
  if (goal === 'Yağ yak') return { sets: s, reps: x.big ? '10-12' : '12-15', rest: 60 }
  return { sets: s, reps: '15', rest: 40 }
}
export const toProg = (x: Exercise, goal: Goal = 'Kas kazan', level: Cfg['level'] = 'Orta'): ProgEx => ({ id: uid(), name: x.n, muscle: x.m, kg: 0, ...scheme(x, goal, level) })

export function generate(c: Cfg): ProgDay[] {
  const days = [...c.days].sort((a, b) => a - b)
  const split = c.level === 'Yeni' && days.length === 3 ? NEW3 : SPLIT[days.length]
  const count = c.mins <= 30 ? 4 : c.mins <= 45 ? 5 : c.mins <= 60 ? 6 : 7
  const cardio = c.goal === 'Yağ yak' || c.goal === 'Kondisyon'
  const recent = new Map<string, number>()
  return split.map(([name, slots], di) => {
    const chosen: Exercise[] = []
    for (const m of slots.slice(0, count - (cardio && !slots.includes('Kardiyo') ? 1 : 0))) {
      const free = pool(m, c.equip).filter(x => !chosen.includes(x))
      if (!free.length) continue
      const firstOfMuscle = !chosen.some(x => x.m === m)
      const pref = free.filter(x => !!x.big === firstOfMuscle)
      const loaded = pref.filter(x => c.equip === 'Vücut ağırlığı' || !x.e.includes('Vücut ağırlığı'))
      const base = loaded.length ? loaded : pref.length ? pref : free
      const least = Math.min(...base.map(x => recent.get(x.n) ?? 0))
      const x = pick(base.filter(y => (recent.get(y.n) ?? 0) === least))
      recent.set(x.n, (recent.get(x.n) ?? 0) + 1)
      chosen.push(x)
    }
    if (cardio && !slots.includes('Kardiyo')) chosen.push(pick(pool('Kardiyo', c.equip)))
    return { id: uid(), name, dow: days[di], ex: chosen.map(x => toProg(x, c.goal, c.level)) }
  })
}
/** Rough session length: 45 s of work per set plus rest. */
export const dayMins = (d: ProgDay) => Math.round(d.ex.reduce((a, x) => {
  const m = x.reps.match(/(\d+)\s*dk/)
  return a + x.sets * ((m ? +m[1] * 60 : 45) + x.rest)
}, 0) / 60)
