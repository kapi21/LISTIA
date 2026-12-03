import { describe, expect, it } from 'vitest'
import { isRemoteNewer, sanitizeListsForCloud } from './notebookSync'
import type { NotebookList } from '../domain/notebookTypes'

function sampleLists(photo: string | null): NotebookList[] {
  return [
    {
      id: 1,
      name: 'Mi Lista',
      color: 'yellow',
      items: [
        {
          id: 'a',
          name: 'Leche',
          quantity: '1',
          category: 'Lácteos',
          checked: false,
          photo,
        },
      ],
    },
  ]
}

describe('sanitizeListsForCloud', () => {
  it('quita fotos data: y conserva URLs', () => {
    const withData = sanitizeListsForCloud(sampleLists('data:image/jpeg;base64,abc'))
    expect(withData[0].items[0].photo).toBeNull()

    const withUrl = sanitizeListsForCloud(
      sampleLists('https://tienda.mercadona.es/product/1.jpg'),
    )
    expect(withUrl[0].items[0].photo).toBe('https://tienda.mercadona.es/product/1.jpg')
  })

  it('no muta el array original', () => {
    const original = sampleLists('data:image/jpeg;base64,abc')
    sanitizeListsForCloud(original)
    expect(original[0].items[0].photo).toBe('data:image/jpeg;base64,abc')
  })
})

describe('isRemoteNewer', () => {
  it('compara updatedAt correctamente', () => {
    expect(isRemoteNewer(200, 100)).toBe(true)
    expect(isRemoteNewer(100, 200)).toBe(false)
    expect(isRemoteNewer(100, 100)).toBe(false)
  })
})
