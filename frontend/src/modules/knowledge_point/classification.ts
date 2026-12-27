import { useEffect, useState } from 'react'
import { loadKnowledgeNetwork, type KnowledgeNetwork } from './api'
import type { KpNodeCourseView } from './types'

export const classificationId = 'kp-material-classification'

export function useClassificationNetwork(enabled: boolean) {
  const [network, setNetwork] = useState<KnowledgeNetwork>()
  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    loadKnowledgeNetwork(controller.signal).then(value => {
      if (!controller.signal.aborted && value.nodes && value.edges) setNetwork(value)
    }).catch(() => { /* The curriculum and the independent article still work. */ })
    return () => controller.abort()
  }, [enabled])
  return enabled ? network : undefined
}

// The textbook gives the order of the questions. Membership comes from active
// directed edges, not from a recursive walk or the order of the API response.
export function classificationGroups(network: KnowledgeNetwork) {
  const nodes = new Map(network.nodes.filter(n => n.nodeType === 'concept' &&
    n.status !== 'candidate' && n.status !== 'retracted').map(n => [n.kpId, n]))
  const get = (name: string) => nodes.get('kp-' + name)
  function children(parent: KpNodeCourseView | undefined, order: string[], relation = 'contains') {
    if (!parent) return []
    const ids = new Set(network.edges.filter(e => e.src === parent.kpId && e.relType === relation).map(e => e.dst))
    return order.map(get).filter((item): item is KpNodeCourseView => !!item && ids.has(item.kpId))
  }
  const root = nodes.get(classificationId)
  const [pure] = children(root, ['pure-substance'])
  const [mixture] = children(root, ['mixture'])
  const [simple] = children(root, ['elementary-substance'])
  const [compound] = children(root, ['compound'])
  const [allotrope] = children(root, ['allotrope'])
  const methods = children(root, ['tree-classification', 'cross-classification'])
  const families = children(compound, ['acid', 'base', 'salt', 'oxide'])
  // The first two lectures also cover dispersed systems and reaction types.
  // These are separate topics, not children of the classification node.
  const dispersion = get('dispersion-system')
  const dispersions = children(dispersion, ['solution', 'colloid', 'turbid-liquid'])
  const [light] = children(dispersions.find(p => p.kpId === 'kp-colloid'), ['tyndall-effect'], 'prerequisite')
  const transformation = get('material-transformation')
  const types = get('reaction-type')
  const reactions = children(types, ['combination-reaction', 'decomposition-reaction', 'displacement-reaction', 'metathesis-reaction'])
  return { root, pure, mixture, simple, compound, allotrope, methods, families, dispersion, dispersions,
    light, transformation, types, reactions }
}
