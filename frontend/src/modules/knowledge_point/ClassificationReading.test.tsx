import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import type { KnowledgeNetwork } from './api'
import { ClassificationReading, ConceptText } from './ClassificationReading'
import { classificationId } from './classification'

test('composes shared entries once, follows visible contains edges and stops at the example', () => {
  const labels = {
    'material-classification': '物质的分类', 'pure-substance': '纯净物', mixture: '混合物',
    'elementary-substance': '单质', compound: '化合物', acid: '酸', base: '碱', salt: '盐',
    'cross-classification': '交叉分类法', allotrope: '同素异形体',
  }
  const nodes: KnowledgeNetwork['nodes'] = Object.entries(labels).map(([name, nameZh]) => ({
    kpId: 'kp-' + name, nameZh, nodeType: 'concept', status: name === 'salt' ? 'retracted' : 'draft',
    positions: [], domain: 'foundations', difficulty: null, importance: null,
    description: '定义 ' + nameZh, reading: { explanation: '词条讲解 ' + nameZh },
  }))
  const edge = (src: string, dst: string) => ({ src, dst, relType: 'contains' as const })
  const edges = [
    ...nodes.slice(1).map(n => edge(classificationId, n.kpId)),
    edge('kp-compound', 'kp-acid'), edge('kp-compound', 'kp-acid'),
    edge('kp-acid', 'kp-compound'), edge('kp-compound', 'kp-salt'), edge('kp-compound', classificationId),
  ]
  const open = vi.fn()
  const view = render(<ClassificationReading network={{ nodes, edges }} open={open} />)
  const tree = within(screen.getByRole('figure'))
  expect(tree.queryByText('交叉分类法')).toBeNull()
  expect(tree.getByText('化合物').closest('li')).toContainElement(tree.getByText('酸'))
  expect(screen.queryByText('碱')).toBeNull()
  expect(screen.queryByText('盐')).toBeNull()
  expect(screen.getByText('词条讲解 酸')).toBeVisible()
  fireEvent.click(tree.getByText('酸'))
  expect(open).toHaveBeenCalledExactlyOnceWith('kp-acid')
  view.rerender(<ConceptText point={nodes.find(n => n.kpId === 'kp-acid')!} />)
  expect(screen.getByText('词条讲解 酸')).toBeVisible()
  expect(screen.queryByRole('figure')).toBeNull()
})
