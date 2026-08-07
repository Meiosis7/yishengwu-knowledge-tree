const chapterSeeds = [
  {
    id: 'c1', number: '01', title: '走近细胞', question: '为什么细胞是理解生命的起点？',
    thesis: '从生命活动的层次出发，看见所有细胞既多样又统一。', color: '#b8f45d',
    modules: [
      { id: 'c1-level', title: '生命系统', cue: '活动有层次' },
      { id: 'c1-theory', title: '细胞学说', cue: '证据成体系' },
      { id: 'c1-unity', title: '多样与统一', cue: '差异有底座' },
    ],
    sections: [
      { id: 'c1s1', title: '细胞是生命活动的基本单位', moduleId: 'c1-level', concepts: [
        ['生命活动离不开细胞', '单细胞独立完成生命活动，多细胞依靠细胞协作完成。', '结论', '先找生命活动的承担者', ['细胞', '生命活动']],
        ['生命系统层次', '细胞、组织、器官、系统、个体、种群与群落、生态系统层层组织。', '层次', '从小到大逐级涌现', ['层次', '系统']],
        ['细胞学说', '细胞学说揭示动物和植物在结构基础上的统一性。', '理论', '施莱登与施旺建立框架', ['细胞学说', '统一性']],
        ['新细胞来自老细胞', '细胞通过分裂产生新细胞，补充了细胞学说的发展观点。', '证据', '魏尔肖：分裂而来', ['分裂', '科学史']],
      ]},
      { id: 'c1s2', title: '细胞的多样性和统一性', moduleId: 'c1-unity', concepts: [
        ['显微观察', '规范制片、调光和换镜，才能把细胞差异变成可靠证据。', '方法', '先低倍定位再高倍观察', ['显微镜', '观察']],
        ['原核细胞', '没有以核膜为界限的细胞核，但有细胞膜、细胞质和核糖体。', '概念', '无核膜，不等于无DNA', ['原核', '结构']],
        ['真核细胞', '具有由核膜包围的细胞核，细胞内部结构分区更为明显。', '概念', '真核的真是核膜', ['真核', '结构']],
        ['细胞统一性', '不同细胞都具有相似的基本结构和共同的物质与能量基础。', '结论', '多样外形，共同底座', ['统一性', '比较']],
      ]},
    ],
  },
  {
    id: 'c2', number: '02', title: '组成细胞的分子', question: '少数元素怎样组织成有生命的物质系统？',
    thesis: '水和无机盐维持环境，有机物以结构和功能共同支撑生命。', color: '#52e0c4',
    modules: [
      { id: 'c2-material', title: '物质底座', cue: '元素组成化合物' },
      { id: 'c2-energy', title: '能源与储备', cue: '糖脂各有分工' },
      { id: 'c2-information', title: '结构与信息', cue: '蛋白质执行，核酸记录' },
    ],
    sections: [
      { id: 'c2s1', title: '细胞中的元素和化合物', moduleId: 'c2-material', concepts: [
        ['组成细胞的元素', '细胞常见元素来自无机自然界，但相对含量体现生命选择性。', '组成', '同源不同量', ['元素', '组成']],
        ['大量与微量元素', '元素按含量分为大量元素和微量元素，二者都可能具有重要功能。', '分类', '含量不等于重要性', ['分类', '元素']],
        ['化合物组成', '细胞鲜重中水最多，干重中蛋白质含量通常最多。', '比较', '鲜重看水，干重看蛋白', ['化合物', '含量']],
        ['检测生物组织', '还原糖、脂肪和蛋白质可用特定试剂产生颜色反应进行检测。', '方法', '材料与试剂要匹配', ['实验', '检测']],
      ]},
      { id: 'c2s2', title: '细胞中的无机物', moduleId: 'c2-material', concepts: [
        ['自由水', '自由水参与运输和化学反应，含量变化常与代谢强弱相关。', '概念', '能流动，参与多', ['水', '代谢']],
        ['结合水', '结合水与细胞内其他物质结合，是细胞结构的重要组成部分。', '概念', '被结构束缚的水', ['水', '结构']],
        ['无机盐离子', '多数无机盐以离子形式存在，参与结构组成并维持生命活动。', '概念', '少而关键，多为离子', ['无机盐', '稳态']],
        ['水盐功能关联', '自由水与结合水可相互转化，无机盐浓度影响细胞内环境。', '关系', '状态变化对应功能变化', ['水盐', '关联']],
      ]},
      { id: 'c2s3', title: '细胞中的糖类和脂质', moduleId: 'c2-energy', concepts: [
        ['糖类分类', '糖类按水解情况分为单糖、二糖和多糖，基本单位与功能相关。', '分类', '单糖不可再水解', ['糖类', '分类']],
        ['糖类供能', '葡萄糖是重要能源，淀粉和糖原分别是植物和动物的储能物质。', '功能', '直接供能与储存分开', ['糖类', '能源']],
        ['脂质分类', '常见脂质包括脂肪、磷脂和固醇，结构差异对应不同作用。', '分类', '脂肪磷脂固醇', ['脂质', '分类']],
        ['脂质功能', '脂肪适合长期储能，磷脂构成膜，固醇参与结构或调节。', '功能', '储能、建膜、调节', ['脂质', '功能']],
      ]},
      { id: 'c2s4', title: '蛋白质是生命活动的主要承担者', moduleId: 'c2-information', concepts: [
        ['氨基酸结构', '氨基酸至少含一个氨基和一个羧基，并连接在同一中心碳原子上。', '结构', '一碳四连，R基有别', ['氨基酸', '结构']],
        ['脱水缩合', '氨基酸通过脱水缩合形成肽键，并进一步构成具有空间结构的蛋白质。', '过程', '脱水成键连成长链', ['肽键', '过程']],
        ['结构多样性', '氨基酸种类、数量、排列顺序及肽链空间结构共同造成蛋白质多样。', '原因', '种数序构四层变化', ['蛋白质', '多样性']],
        ['蛋白质功能', '结构、催化、运输、信息传递和防御等功能由特定结构实现。', '功能', '结构决定功能', ['蛋白质', '功能']],
      ]},
      { id: 'c2s5', title: '核酸是遗传信息的携带者', moduleId: 'c2-information', concepts: [
        ['核苷酸', '核苷酸由含氮碱基、五碳糖和磷酸组成，是核酸的基本单位。', '结构', '一碱基一糖一磷酸', ['核苷酸', '结构']],
        ['DNA与RNA', 'DNA与RNA在五碳糖、部分碱基、链结构和分布上存在差异。', '比较', '糖、碱基、链、分布', ['DNA', 'RNA']],
        ['核酸功能', '核酸储存和传递遗传信息，并在生物合成中发挥重要作用。', '功能', '记录并传递信息', ['核酸', '遗传信息']],
        ['生物大分子', '多糖、蛋白质和核酸由单体连接成多聚体，碳链构成基本骨架。', '整合', '单体成链，碳作骨架', ['大分子', '碳骨架']],
      ]},
    ],
  },
  {
    id: 'c3', number: '03', title: '细胞的基本结构', question: '细胞如何通过结构分区实现高效协作？',
    thesis: '膜划出边界，细胞器分工合作，细胞核保存并调度遗传信息。', color: '#66a7ff',
    modules: [
      { id: 'c3-boundary', title: '系统边界', cue: '膜控制内外' },
      { id: 'c3-workshop', title: '分工车间', cue: '细胞器协同' },
      { id: 'c3-control', title: '信息中枢', cue: '细胞核调控' },
    ],
    sections: [
      { id: 'c3s1', title: '细胞膜的结构和功能', moduleId: 'c3-boundary', concepts: [
        ['细胞膜功能', '细胞膜保障内部环境相对稳定，并控制物质进出和细胞间信息交流。', '功能', '边界、控制、交流', ['细胞膜', '功能']],
        ['流动镶嵌模型', '磷脂双分子层构成基本支架，蛋白质以不同方式分布其中。', '模型', '脂双层作支架', ['膜结构', '模型']],
        ['结构特点', '膜的结构成分大多可以运动，因此细胞膜具有一定流动性。', '性质', '结构流动', ['流动性', '结构']],
        ['功能特性', '膜对物质进出具有选择性，选择透过性依赖膜的结构。', '性质', '功能选择', ['选择透过性', '功能']],
      ]},
      { id: 'c3s2', title: '细胞器之间的分工合作', moduleId: 'c3-workshop', concepts: [
        ['细胞器分工', '线粒体、叶绿体、内质网、高尔基体等具有与功能相适应的结构。', '结构', '认结构，也认场景', ['细胞器', '分工']],
        ['分泌蛋白合成运输', '核糖体合成的肽链依次经内质网和高尔基体加工，再由囊泡运输。', '过程', '核糖体到内质网再到高尔基体', ['分泌蛋白', '运输']],
        ['生物膜系统', '细胞膜、核膜和细胞器膜共同构成生物膜系统，保证有序分区。', '系统', '膜连成系统', ['生物膜', '系统']],
        ['结构功能统一', '细胞器的形态、膜结构和数量会随细胞承担的功能而变化。', '规律', '功能需求塑造结构', ['结构', '功能']],
      ]},
      { id: 'c3s3', title: '细胞核的结构和功能', moduleId: 'c3-control', concepts: [
        ['细胞核功能证据', '移植、分割等实验表明细胞核控制代谢和遗传。', '证据', '结论要回到实验对照', ['细胞核', '实验']],
        ['核膜与核孔', '双层核膜把核内外分开，核孔实现选择性的物质交换和信息交流。', '结构', '膜分隔，孔交流', ['核膜', '核孔']],
        ['染色质', '染色质主要由DNA和蛋白质组成，与染色体是同一物质不同状态。', '概念', '染色质与染色体会变形', ['染色质', 'DNA']],
        ['遗传信息库', '细胞核储存遗传信息，并通过控制蛋白质合成调控细胞活动。', '功能', '存信息并发指令', ['遗传信息', '调控']],
      ]},
    ],
  },
  {
    id: 'c4', number: '04', title: '细胞的物质输入和输出', question: '细胞怎样有选择地与环境交换物质？',
    thesis: '顺势运输节省能量，逆势运输需要动力，大分子通过膜形变进出。', color: '#ffcf5a',
    modules: [
      { id: 'c4-gradient', title: '顺势跨膜', cue: '沿梯度，不耗ATP' },
      { id: 'c4-pump', title: '逆势跨膜', cue: '载体与能量' },
      { id: 'c4-vesicle', title: '囊泡运输', cue: '膜形变运大物质' },
    ],
    sections: [
      { id: 'c4s1', title: '被动运输', moduleId: 'c4-gradient', concepts: [
        ['渗透作用', '水分子通过半透膜从相对含水量高的一侧向低的一侧扩散。', '过程', '方向看水的相对含量', ['渗透', '水']],
        ['植物细胞吸失水', '细胞液与外界溶液的浓度关系决定原生质层内外水分运动。', '应用', '比较细胞液与外界', ['质壁分离', '浓度']],
        ['自由扩散', '物质沿浓度梯度直接穿过磷脂双分子层，不需要载体和能量。', '方式', '顺梯度，直接过膜', ['自由扩散', '运输']],
        ['协助扩散', '物质沿浓度梯度借助通道或载体蛋白跨膜，不消耗细胞能量。', '方式', '顺梯度，需要蛋白', ['协助扩散', '运输']],
      ]},
      { id: 'c4s2', title: '主动运输与胞吞、胞吐', moduleId: 'c4-pump', concepts: [
        ['主动运输', '物质逆浓度梯度运输，需要载体蛋白并消耗细胞能量。', '方式', '逆梯度，载体加能量', ['主动运输', 'ATP']],
        ['主动运输意义', '主动运输保障细胞主动选择和维持所需物质的浓度差。', '意义', '维持细胞自己的浓度', ['稳态', '意义']],
        ['胞吞', '细胞膜内陷包围外界物质形成囊泡，将大分子或颗粒带入细胞。', '方式', '膜内陷形成囊泡', ['胞吞', '囊泡']],
        ['胞吐', '细胞内囊泡与细胞膜融合，把包裹的物质释放到细胞外。', '方式', '囊泡与膜融合', ['胞吐', '囊泡']],
      ]},
    ],
  },
  {
    id: 'c5', number: '05', title: '细胞的能量供应和利用', question: '细胞怎样获取、转换并高效使用能量？',
    thesis: '酶降低门槛，ATP负责中转，呼吸与光合作用连接能量的释放和储存。', color: '#ff7e68',
    modules: [
      { id: 'c5-catalyst', title: '反应调控', cue: '酶降低门槛' },
      { id: 'c5-currency', title: '能量中转', cue: 'ATP随用随生' },
      { id: 'c5-conversion', title: '能量转换', cue: '呼吸释放，光合储存' },
    ],
    sections: [
      { id: 'c5s1', title: '降低化学反应活化能的酶', moduleId: 'c5-catalyst', concepts: [
        ['酶的作用机理', '酶通过降低化学反应的活化能提高反应速率，本身不提供能量。', '机理', '降低门槛，不供能', ['酶', '活化能']],
        ['酶的本质', '绝大多数酶是蛋白质，少数是RNA，均由活细胞产生并具有催化作用。', '本质', '多为蛋白，少数RNA', ['酶', '本质']],
        ['高效与专一', '酶具有高效性和专一性，一种酶通常催化一种或一类反应。', '特性', '高效且认底物', ['酶', '特性']],
        ['影响酶活性条件', '温度、pH等条件影响酶的空间结构和活性，需用单一变量实验分析。', '条件', '曲线背后是结构变化', ['酶活性', '实验']],
      ]},
      { id: 'c5s2', title: '细胞的能量“货币”ATP', moduleId: 'c5-currency', concepts: [
        ['ATP结构', 'ATP由腺苷和三个磷酸基团组成，末端磷酸基团较易脱离。', '结构', 'A加三个磷酸基团', ['ATP', '结构']],
        ['ATP水解供能', 'ATP水解释放的能量可与吸能反应相联系，直接驱动细胞活动。', '过程', '水解连接吸能过程', ['ATP', '水解']],
        ['ATP合成', '细胞呼吸和光合作用释放或转换的能量可用于ADP形成ATP。', '过程', 'ADP获得能量变ATP', ['ATP', '合成']],
        ['能量货币', 'ATP含量少但转化快，是放能反应与吸能反应之间的能量中介。', '定位', '少量、快速、直接', ['ATP', '能量']],
      ]},
      { id: 'c5s3', title: '细胞呼吸的原理和应用', moduleId: 'c5-conversion', concepts: [
        ['有氧呼吸过程', '有机物经过三个阶段彻底氧化，产生二氧化碳、水和大量ATP。', '过程', '三阶段，氧化彻底', ['有氧呼吸', '过程']],
        ['有氧呼吸场所', '第一阶段在细胞质基质，后两个阶段主要在线粒体中进行。', '场所', '一质二基三内膜', ['线粒体', '场所']],
        ['无氧呼吸', '缺氧时有机物不彻底分解，产生乳酸或酒精和二氧化碳，释放少量能量。', '过程', '不彻底，少能量', ['无氧呼吸', '产物']],
        ['呼吸原理应用', '氧气、温度和水分会影响呼吸强度，可据此指导储藏、生产和运动。', '应用', '控条件就是控呼吸', ['细胞呼吸', '应用']],
      ]},
      { id: 'c5s4', title: '光合作用与能量转化', moduleId: 'c5-conversion', concepts: [
        ['光合色素', '叶绿体色素吸收、传递和转换光能，不同色素吸收光谱不同。', '结构', '色素决定吸收光谱', ['色素', '光能']],
        ['光反应', '类囊体薄膜上的光反应产生氧气、ATP和NADPH。', '过程', '有光、膜上、产能和还原力', ['光反应', '类囊体']],
        ['暗反应', '叶绿体基质中的碳同化利用ATP和NADPH把二氧化碳转为有机物。', '过程', '基质中固定并还原碳', ['暗反应', '碳固定']],
        ['环境影响光合', '光照、二氧化碳浓度和温度共同限制光合速率，应识别主要限制因素。', '条件', '曲线拐点找限制因素', ['光合作用', '限制因素']],
      ]},
    ],
  },
  {
    id: 'c6', number: '06', title: '细胞的生命历程', question: '一个细胞怎样完成增殖、分化、衰老与死亡？',
    thesis: '细胞通过增殖延续，通过分化形成组织，并以有序更新维持个体。', color: '#c48cff',
    modules: [
      { id: 'c6-renew', title: '增殖更新', cue: '先复制再均分' },
      { id: 'c6-specialize', title: '分化建构', cue: '基因选择性表达' },
      { id: 'c6-fate', title: '衰老与死亡', cue: '有序变化服务整体' },
    ],
    sections: [
      { id: 'c6s1', title: '细胞的增殖', moduleId: 'c6-renew', concepts: [
        ['细胞周期', '连续分裂的细胞从一次分裂完成到下一次分裂完成经历一个周期。', '概念', '前提是连续分裂', ['细胞周期', '增殖']],
        ['分裂间期', '间期完成DNA复制和有关蛋白质合成，为分裂期做好物质准备。', '过程', '复制在前，分裂在后', ['间期', 'DNA复制']],
        ['有丝分裂', '染色体经过规律变化，复制的遗传物质最终平均分配到两个子细胞。', '过程', '形定数移两平分', ['有丝分裂', '染色体']],
        ['增殖意义', '细胞增殖是生物体生长、发育、繁殖和遗传的基础。', '意义', '数量增加支撑生命', ['增殖', '意义']],
      ]},
      { id: 'c6s2', title: '细胞的分化', moduleId: 'c6-specialize', concepts: [
        ['细胞分化', '细胞在形态、结构和生理功能上发生稳定性差异的过程。', '概念', '稳定差异形成不同岗位', ['分化', '概念']],
        ['分化实质', '不同细胞遗传信息基本相同，差异源于基因的选择性表达。', '机理', '基因相同，表达不同', ['基因表达', '分化']],
        ['细胞全能性', '已分化细胞仍具有本物种完整遗传信息，在适宜条件下可形成完整个体。', '概念', '有全套信息，还需适宜条件', ['全能性', '条件']],
        ['干细胞', '干细胞具有分裂和分化能力，可用于组织更新与医学研究。', '应用', '能自我更新，也能分化', ['干细胞', '应用']],
      ]},
      { id: 'c6s3', title: '细胞的衰老和死亡', moduleId: 'c6-fate', concepts: [
        ['细胞衰老特征', '衰老细胞水分减少、代谢减慢、色素积累并出现膜运输功能变化。', '特征', '一少一慢一多一变', ['衰老', '特征']],
        ['个体与细胞衰老', '多细胞个体衰老是细胞普遍衰老的结果，但二者并非完全同步。', '关系', '个体与细胞不简单等同', ['衰老', '个体']],
        ['细胞凋亡', '由基因决定的程序性死亡清除多余、受损或异常细胞，对个体有利。', '概念', '主动有序，服务整体', ['凋亡', '程序']],
        ['细胞坏死', '不利因素造成的被动损伤和死亡常引发周围组织炎症反应。', '比较', '被动损伤，常有炎症', ['坏死', '比较']],
      ]},
    ],
  },
];

export const frameworkChapters = chapterSeeds.map(({ sections, ...chapter }) => ({
  ...chapter,
  sectionIds: sections.map((section) => section.id),
}));

export const frameworkNodes = chapterSeeds.flatMap((chapter) =>
  chapter.sections.flatMap((section) =>
    section.concepts.map(([label, summary, kind, memoryCue, tags], index) => ({
      id: `${section.id}n${index + 1}`,
      chapterId: chapter.id,
      sectionId: section.id,
      sectionTitle: section.title,
      moduleId: section.moduleId,
      label,
      summary,
      kind,
      memoryCue,
      tags,
    })),
  ),
);

const sectionEdges = chapterSeeds.flatMap((chapter) =>
  chapter.sections.flatMap((section) => {
    const nodes = frameworkNodes.filter((node) => node.sectionId === section.id);
    const relations = ['支持', '组成', '导致'];
    return nodes.slice(0, -1).map((node, index) => ({
      id: `e-${node.id}-${nodes[index + 1].id}`,
      from: node.id,
      to: nodes[index + 1].id,
      relation: relations[index],
    }));
  }),
);

const chapterFlowEdges = chapterSeeds.flatMap((chapter) =>
  chapter.sections.slice(0, -1).map((section, index) => ({
    id: `e-${section.id}-${chapter.sections[index + 1].id}`,
    from: `${section.id}n4`,
    to: `${chapter.sections[index + 1].id}n1`,
    relation: '支持',
  })),
);

const bookSpineEdges = chapterSeeds.slice(0, -1).map((chapter, index) => {
  const next = chapterSeeds[index + 1];
  const lastSection = chapter.sections.at(-1);
  return {
    id: `e-bridge-${chapter.id}-${next.id}`,
    from: `${lastSection.id}n4`,
    to: `${next.sections[0].id}n1`,
    relation: '支持',
  };
});

export const frameworkEdges = [...sectionEdges, ...chapterFlowEdges, ...bookSpineEdges];

export const buildTasks = chapterSeeds.flatMap((chapter) => {
  const chapterNodes = frameworkNodes.filter((node) => node.chapterId === chapter.id);
  const sectionNodes = chapter.sections.map((section) => chapterNodes.find((node) => node.sectionId === section.id));
  const classifyNodes = chapterNodes.filter((_, index) => index % Math.max(1, Math.floor(chapterNodes.length / 6)) === 0).slice(0, 6);
  const connection = frameworkEdges.find((edge) => edge.from === chapterNodes[0].id);
  const blankNodes = [chapterNodes[1], chapterNodes[Math.floor(chapterNodes.length / 2)], chapterNodes.at(-2)];
  const retellNodes = [...new Map([...sectionNodes, chapterNodes.at(-1)].map((node) => [node.id, node])).values()];
  return [
    {
      id: `${chapter.id}-classify`, chapterId: chapter.id, type: 'classify', title: '把概念放回正确模块',
      prompt: `先不看成品，把“${chapter.title}”的关键概念归入三个模块。`,
      itemIds: classifyNodes.map((node) => node.id),
      options: chapter.modules.map((module) => ({ id: module.id, label: module.title })),
      answer: Object.fromEntries(classifyNodes.map((node) => [node.id, node.moduleId])),
    },
    {
      id: `${chapter.id}-connect`, chapterId: chapter.id, type: 'connect', title: '补上因果箭头',
      prompt: '选择两个节点之间最准确的关系，先说出理由再提交。',
      nodeIds: [connection.from, connection.to],
      relationOptions: ['组成', '导致', '发生于', '需要', '产生', '调节', '区别于', '支持'],
      answer: { from: connection.from, relation: connection.relation, to: connection.to },
    },
    {
      id: `${chapter.id}-blank`, chapterId: chapter.id, type: 'blank', title: '从空白骨架重建',
      prompt: `只看关系提示，补回“${chapter.title}”的三个支点。`,
      blankIds: blankNodes.map((node, index) => `blank-${index + 1}`),
      choices: blankNodes.map((node) => ({ id: node.id, label: node.label })),
      answer: Object.fromEntries(blankNodes.map((node, index) => [`blank-${index + 1}`, node.id])),
      nodeIds: blankNodes.map((node) => node.id),
    },
    {
      id: `${chapter.id}-retell`, chapterId: chapter.id, type: 'retell', title: '一分钟讲清本章',
      prompt: `围绕“${chapter.question}”复述主线，讲完后按实际覆盖点自检。`,
      coverage: retellNodes.map((node) => ({ nodeId: node.id, label: node.label })),
      answer: retellNodes.map((node) => node.id),
    },
  ];
});

export const frameworkSections = chapterSeeds.flatMap((chapter) =>
  chapter.sections.map(({ concepts, ...section }) => ({ ...section, chapterId: chapter.id })),
);

export function getNode(id) {
  return frameworkNodes.find((node) => node.id === id);
}

export function getChapter(id) {
  return frameworkChapters.find((chapter) => chapter.id === id);
}
