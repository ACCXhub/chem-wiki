import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { loadKnowledgePoint, type KnowledgeNetwork } from './api'
import type { KpNodeCourseView, KpNodeDetail } from './types'
import { classificationGroups, classificationId, useClassificationNetwork } from './classification'
import './classification-reading.css'

type Open = (id: string) => void
type Point = Pick<KpNodeCourseView, 'kpId' | 'nameZh' | 'description' | 'reading'>
type CoursePoint = { id: string; name: string; description?: string | null }
// The preview is text only. Neither a preview nor an embedded point mounts another Wiki.
export function PointTerm({ point, open, anchor }: { point: Point; open: Open; anchor?: boolean }) {
  const uid = useId()
  const [box, setBox] = useState<DOMRect>()
  const [loaded, setLoaded] = useState<KpNodeDetail>()
  const definition = point.description || point.reading?.explanation ||
    (loaded?.kpId === point.kpId ? loaded.description || loaded.reading?.explanation : undefined)
  useEffect(() => {
    if (!box || definition) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      loadKnowledgePoint(point.kpId, controller.signal).then(node => {
        if (!controller.signal.aborted) setLoaded(node)
      }).catch(() => { /* Keep the direct link available. */ })
    }, 150)
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [box, definition, point.kpId])
  useEffect(() => {
    if (!box) return
    const hide = () => setBox(undefined)
    const dismiss = (event: KeyboardEvent) => { if (event.key === 'Escape') hide() }
    window.addEventListener('scroll', hide, true)
    window.addEventListener('resize', hide)
    window.addEventListener('keydown', dismiss)
    return () => {
      window.removeEventListener('scroll', hide, true)
      window.removeEventListener('resize', hide)
      window.removeEventListener('keydown', dismiss)
    }
  }, [box])
  return <>
    <button type="button" className="reading-term" id={anchor ? 'lesson-point-' + point.kpId : undefined}
      aria-describedby={box && definition ? uid : undefined}
      onPointerEnter={event => { if (event.pointerType !== 'touch') setBox(event.currentTarget.getBoundingClientRect()) }}
      onPointerLeave={() => setBox(undefined)}
      onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setBox(event.currentTarget.getBoundingClientRect()) }}
      onBlur={() => setBox(undefined)}
      onClick={() => { setBox(undefined); open(point.kpId) }}>{point.nameZh}</button>
    {box && definition && createPortal(
      <span role="tooltip" id={uid} className="reading-preview" style={{
        left: Math.max(12, Math.min(box.left, window.innerWidth - 336)),
        ...(box.bottom < window.innerHeight / 2 ? { top: box.bottom + 7 } : { bottom: window.innerHeight - box.top + 7 }),
      }}><strong>{point.nameZh}</strong>{definition}</span>, document.body)}
  </>
}

// Only link unambiguous multi-character terms from this reading. In particular,
// never split the characters for acid, base or salt out of a compound name.
function linkedExample(text: string, point: Point, terms: Point[], open: Open) {
  const links = terms.filter(term => term.kpId !== point.kpId && term.nameZh.length > 1
    && text.includes(term.nameZh)).sort((a, b) => b.nameZh.length - a.nameZh.length)
  const pieces = []
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const match = links.find(term => text.startsWith(term.nameZh, i))
    if (!match) continue
    pieces.push(text.slice(start, i), <PointTerm key={i} point={match} open={open} />)
    i += match.nameZh.length - 1
    start = i + 1
  }
  return [...pieces, text.slice(start)]
}

export function ConceptText({ point, terms, open }: { point: Point; terms?: Point[]; open?: Open }) {
  const note = point.reading
  return <div className="reading-text">
    {point.description && <p>{point.description}</p>}
    {note && <p>{terms && open ? linkedExample(note.explanation, point, terms, open) : note.explanation}</p>}
    {note?.question && note.answer && <details>
      <summary><span>想一想</span>{note.question}</summary>
      <p>{note.answer}</p>
    </details>}
  </div>
}

function Entry({ point, open, terms }: { point: Point; open: Open; terms?: Point[] }) {
  return <div className="reading-entry">
    <h4><PointTerm point={point} open={open} anchor /></h4>
    <ConceptText point={point} terms={terms} open={open} />
  </div>
}

type Groups = ReturnType<typeof classificationGroups>

function ClassificationTree({ groups, open }: { groups: Groups; open: Open }) {
  const { pure, mixture, simple, compound, families } = groups
  if (!pure || !mixture || !simple || !compound) return null
  return <figure className="reading-tree">
    <figcaption>物质 <span>按所含物质的种数分</span></figcaption>
    <ul>
      <li><PointTerm point={mixture} open={open} /><small>两种或更多</small></li>
      <li><PointTerm point={pure} open={open} /><small>一种，再看元素种数</small>
        <ul>
          <li><PointTerm point={simple} open={open} /><small>一种元素</small></li>
          <li><PointTerm point={compound} open={open} /><small>两种或更多元素</small>
            {!!families.length && <ul><li><span>按组成和性质看常见类别</span>
              <div>{families.map(p => <PointTerm key={p.kpId} point={p} open={open} />)}</div>
            </li></ul>}
          </li>
        </ul>
      </li>
    </ul>
  </figure>
}

export function ClassificationReading({ network, open, lessonPoints }: {
  network: KnowledgeNetwork; open: Open; lessonPoints?: CoursePoint[]
}) {
  const groups = classificationGroups(network)
  const { root, pure, mixture, simple, compound, allotrope, methods, families, dispersion,
    dispersions, light, transformation, types, reactions } = groups
  const showTransformation = lessonPoints?.some(p => p.id === transformation?.kpId)
  const terms = [pure, mixture, simple, compound, allotrope, ...methods, ...families,
    dispersion, ...dispersions, light, ...(showTransformation ? [transformation, types, ...reactions] : [])]
    .filter((point): point is KpNodeCourseView => !!point)
  const written = new Set<string>()
  function entries(...items: (Point | undefined)[]) {
    return items.map(point => {
      if (!point || written.has(point.kpId)) return null
      written.add(point.kpId)
      return <Entry key={point.kpId} point={point} open={open} terms={terms} />
    })
  }
  return <div className="classification-reading">
    {lessonPoints && entries(root)}
    <ClassificationTree groups={groups} open={open} />
    {methods.length > 0 && <div className="reading-part">
      <h3>怎样选择分类方法？</h3>{entries(...methods)}
    </div>}
    {(pure || mixture) && <div className="reading-part">
      <h3>样品中有几种物质？</h3>{entries(pure, mixture)}
    </div>}
    {(simple || compound) && <div className="reading-part">
      <h3>纯净物由几种元素组成？</h3>{entries(simple, allotrope, compound)}
    </div>}
    {families.length > 0 && <div className="reading-part">
      <h3>常见的无机化合物怎样区分？</h3>{entries(...families)}
    </div>}
    {dispersion && dispersions.length > 0 && <div className="reading-part">
      <h3>回到混合物，分散的粒子有多大？</h3>{entries(dispersion, ...dispersions, light)}
    </div>}
    {showTransformation && <div className="reading-part">
      <h3>怎样从一种物质得到另一种？</h3>{entries(transformation, types, ...reactions)}
    </div>}
    {lessonPoints && entries(...lessonPoints.map(p => ({ kpId: p.id, nameZh: p.name, description: p.description })))}
  </div>
}

export function LessonReading({ points, open }: { points: CoursePoint[]; open: Open }) {
  const network = useClassificationNetwork(points.some(point => point.id === classificationId))
  if (network?.nodes.some(node => node.kpId === classificationId)) {
    return <ClassificationReading network={network} open={open} lessonPoints={points} />
  }
  return <div className="classification-reading">{points.map(point =>
    <Entry key={point.id} point={{ kpId: point.id, nameZh: point.name, description: point.description }} open={open} />
  )}</div>
}
