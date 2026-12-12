export type Item = Readonly<{ id: string; title: string }>
export interface CatalogRepository {
  list(): Promise<readonly Item[]>
}

type Scenario = 'ok' | 'empty' | 'offline' | 'forbidden' | 'conflict'
const codes = { offline: 'OFFLINE', forbidden: 'FORBIDDEN', conflict: 'CONFLICT' }

export function createMock(scenario: Scenario): CatalogRepository {
  return {
    async list() {
      if (scenario === 'empty') return []
      if (scenario !== 'ok') throw Object.assign(new Error(scenario), {code: codes[scenario]})
      return [{ id: '35de1dbe-b89f-4148-8d03-6a74ad91bc00', title: 'Bàn học mẫu' }]
    }
  }
}

export function selectRepository(env: 'dev' | 'test' | 'staging' | 'production',
  source: 'http' | 'mock', http: CatalogRepository, scenario: Scenario): CatalogRepository {
  if (source === 'http') return http
  if (env !== 'dev' && env !== 'test') throw new Error('Mock disabled')
  return createMock(scenario)
}
