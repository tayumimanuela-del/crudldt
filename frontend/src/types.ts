export interface Task {
  id: number
  title: string
  done: boolean
  position: number
}

export type Direction = 'up' | 'down'