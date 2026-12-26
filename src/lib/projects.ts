export type Status = 'Fikir' | 'Geliştiriliyor' | 'Yayında' | 'Beklemede' | 'Bitti'
export const STATUS: Status[] = ['Fikir', 'Geliştiriliyor', 'Yayında', 'Beklemede', 'Bitti']
export type Project = { id: string; name: string; repo: string; logo: string; status: Status; role: string; lead: string; due: string | null; links: { t: string; u: string }[] }
/** todo, gap (missing piece), goal or note. Each is its own record, so two devices can add to one project at once. */
export type PItem = { id: string; project: string; kind: 'todo' | 'gap' | 'goal' | 'note'; t: string; done: boolean; at?: string; prio: number; body: string; made: string }

/** Starts empty: projects are added in the app. */
export const SEED: Project[] = []
