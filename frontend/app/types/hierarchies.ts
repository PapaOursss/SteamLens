export interface TreemapTag {
  id: string
  name: string
  games: number
  owners: number
  score: number
  votes?: number
}

export interface TreemapGenre {
  id: string
  name: string
  games: number
  owners: number
  score: number
  children: TreemapTag[]
}

export interface TreemapResponse {
  name: string
  children: TreemapGenre[]
}

export interface SunburstNode {
  name: string
  games: number
  owners: number
  value?: number
  children?: SunburstNode[]
}

export interface SunburstResponse {
  name: string
  children: SunburstNode[]
}

export interface TagNetworkNode {
  id: number
  name: string
  games: number
  community: number
}

export interface TagNetworkEdge {
  source: number
  target: number
  weight: number
}

export interface TagNetworkResponse {
  nodes: TagNetworkNode[]
  edges: TagNetworkEdge[]
}
