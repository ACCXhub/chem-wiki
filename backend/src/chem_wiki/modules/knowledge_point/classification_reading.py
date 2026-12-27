"""Teaching notes for the first unit. These do not change KP definitions or review status."""

from pydantic import BaseModel


class ConceptReading(BaseModel):
    explanation: str
    question: str | None = None
    answer: str | None = None


# Authored examples for the textbook sequence, keyed by the existing concept identities.
# Definitions, graph edges and reaction records stay with their respective owners.
_NOTES = {
    "kp-material-classification": ConceptReading(
        explanation="面前有三杯无色液体：纯水、食盐水和糖水。只看外观很难分清它们。先问杯中有几种物质，再问每一种纯净物由几种元素组成。",
        question="一瓶气体里只有氧元素，能判断它是纯净物吗？",
        answer="还要知道有几种物质。只有 O₂ 时是纯净物，同时含有 O₂ 和 O₃ 时是混合物。只数元素种类会漏掉后一种情况。",
    ),
    "kp-pure-substance": ConceptReading(
        explanation="冰和液态水共存时，若没有其他成分，样品里只有 H₂O。固态、液态是同一种物质的两种状态，不能按看见几层来数物质。",
    ),
    "kp-mixture": ConceptReading(
        explanation="食盐水中有水和溶解的氯化钠。加水能改变浓度，蒸发一部分水又能使溶液变浓。透明、均匀的样品也可以是混合物。",
    ),
    "kp-elementary-substance": ConceptReading(
        explanation="纯氧气的一分子里有两个氧原子，但只有氧这一种元素。下标 2 表示原子个数，判断单质要看元素种类。",
    ),
    "kp-allotrope": ConceptReading(
        explanation="氧气 O₂ 和臭氧 O₃ 的分子中氧原子数不同。金刚石和石墨都由碳元素组成，碳原子的排列和连接方式不同。两组各自互为同素异形体。",
        question="冰和水能不能算另一组同素异形体？",
        answer="不能。两者都是同一种化合物 H₂O。同素异形体要求同一种元素形成不同的单质。",
    ),
    "kp-compound": ConceptReading(
        explanation="纯水只含一种物质，却含氢、氧两种元素，所以是化合物。再按组成和性质细分，常见的无机化合物有酸、碱、盐和氧化物等。",
    ),
    "kp-acid": ConceptReading(
        explanation="以氯化氢为例，它在水中电离产生的阳离子只有 H⁺。判断时要检查全部阳离子。盐酸是氯化氢的水溶液，整瓶溶液属于混合物。",
    ),
    "kp-base": ConceptReading(
        explanation="氢氧化钠在水中电离产生 Na⁺ 和 OH⁻，阴离子只有 OH⁻。乙醇的分子中也有羟基，但在水中不能这样电离，不能据此把乙醇归为碱。",
    ),
    "kp-salt": ConceptReading(
        explanation="氯化钠由 Na⁺ 和 Cl⁻ 构成。氯化铵中的阳离子是 NH₄⁺，它也属于盐。判断时先找阳离子和酸根，再看它们怎样组合。",
        question="碳酸钠溶液呈碱性，碳酸钠就属于碱吗？",
        answer="碳酸钠由钠离子和碳酸根离子构成，属于盐。溶液的酸碱性和溶质所属的类别回答的是两个问题。",
    ),
    "kp-oxide": ConceptReading(
        explanation="二氧化碳只含碳、氧两种元素，属于氧化物。碳酸钠还含有钠元素，总共三种元素，不能因为含氧就归入氧化物。",
    ),
    "kp-tree-classification": ConceptReading(
        explanation="从物质出发，先按物质种数分出纯净物和混合物。只在纯净物这一支继续按元素种数分。读树时，每走一步都要说出这一步的标准。",
    ),
    "kp-cross-classification": ConceptReading(
        explanation="以碳酸钠为例，按阳离子分类，它和氯化钠同属钠盐。按酸根分类，它和碳酸钙同属碳酸盐。换了标准，同一个对象就能同时落入两个集合。",
    ),
    "kp-dispersion-system": ConceptReading(
        explanation="以泥水为例，分散在水中的泥粒是分散质，水是分散剂。比较不同分散系时，关注分散质粒子的大小，不能只看液体的颜色。",
    ),
    "kp-solution": ConceptReading(
        explanation="食盐水里的离子很小，粒子直径通常小于 1 nm。静置后不会因重力而明显分层，用普通滤纸也无法滤出溶解的食盐。",
    ),
    "kp-colloid": ConceptReading(
        explanation="雾是小液滴分散在空气中形成的分散系。观察光束穿过雾时的光路，可以从小液滴对光的散射理解这种现象。",
    ),
    "kp-turbid-liquid": ConceptReading(
        explanation="粒子直径通常大于 100 nm。泥水中的固体颗粒会逐渐沉降，油和水振荡形成的乳浊液静置后可能分层。",
    ),
    "kp-tyndall-effect": ConceptReading(
        explanation="从光束侧面观察，胶体中容易看见一条亮的通路，真溶液中通常看不到。较大的悬浮颗粒也会散射光，单凭亮光路无法排除所有浊液。",
    ),
    "kp-material-transformation": ConceptReading(
        explanation="先确定起点和目标的类别，再寻找能引入或移去所需成分的反应。例如，从金属氧化物制取盐，可以考虑它能否与合适的酸反应。选好路线后还要核实反应条件和产物。",
        question="从食盐水中蒸发结晶得到食盐，与用盐酸和氢氧化钠溶液制取氯化钠有什么不同？",
        answer="结晶分离出原来就存在的溶质，属于物理变化。后一过程发生中和反应，生成盐和水，属于化学变化。判断依据是有没有新物质生成。",
    ),
    "kp-reaction-type": ConceptReading(
        explanation="先数反应物和生成物各有几种，再看有无单质参加和生成。化学计量数不改变物质的种数。四种基本类型只能概括一部分反应。",
    ),
    "kp-combination-reaction": ConceptReading(
        explanation="镁在氧气中燃烧生成氧化镁。两种反应物只生成一种物质。",
    ),
    "kp-decomposition-reaction": ConceptReading(
        explanation="碳酸钙高温分解生成氧化钙和二氧化碳。由一种反应物得到两种生成物，读反应时要保留高温这一条件。",
    ),
    "kp-displacement-reaction": ConceptReading(
        explanation="锌与稀盐酸反应生成氯化锌和氢气。比较反应前后，参加反应的单质是锌，生成的另一种单质是氢气。",
    ),
    "kp-metathesis-reaction": ConceptReading(
        explanation="氯化钡溶液和硫酸钠溶液混合时，钡离子和硫酸根离子结合生成硫酸钡沉淀。判断水溶液中能否发生这类反应，常看有无沉淀、气体或水等生成。",
    ),
}


def concept_reading(kp_id: str, node_type: str, status: str) -> ConceptReading | None:
    if node_type != "concept" or status not in {"draft", "reviewed", "locked"}:
        return None
    return _NOTES.get(kp_id)
