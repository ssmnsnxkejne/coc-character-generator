// =============================================
// COC 7th Edition Character Generator - Data & Logic
// Enhanced with scroll animations, counting effects, and atmospheric interactions
// =============================================

let currentEra = '1920s';
let attrs = { STR:0,CON:0,SIZ:0,DEX:0,APP:0,INT:0,POW:0,EDU:0,LUCK:0 };
let selectedEquips = [];

// ---- Dice helpers ----
const d = n => Math.floor(Math.random()*n)+1;
const roll3d6 = () => d(6)+d(6)+d(6);
const roll2d6p6 = () => d(6)+d(6)+6;
const pick = arr => arr[Math.floor(Math.random()*arr.length)];

// ---- Age effects ----
const ageEffects = {
  '15-19': { desc:'力量和体型合计减5点；教育减5点；决定幸运时掷2次取较高。', strSiz:5, edu:5, scd:0, app:0, eduE:0, mov:0, luck2:true },
  '20-39': { desc:'对教育进行1次增强检定（掷百分骰>当前EDU则+1D10）。', strSiz:0, edu:0, scd:0, app:0, eduE:1, mov:0 },
  '40-49': { desc:'教育2次增强检定；力量体质敏捷合计减5；外貌减5；移动减1。', strSiz:0, edu:0, scd:5, app:5, eduE:2, mov:1 },
  '50-59': { desc:'教育3次增强检定；力量体质敏捷合计减10；外貌减10；移动减2。', strSiz:0, edu:0, scd:10, app:10, eduE:3, mov:2 },
  '60-69': { desc:'教育4次增强检定；力量体质敏捷合计减20；外貌减15；移动减3。', strSiz:0, edu:0, scd:20, app:15, eduE:4, mov:3 },
  '70-79': { desc:'教育4次增强检定；力量体质敏捷合计减40；外貌减20；移动减4。', strSiz:0, edu:0, scd:40, app:20, eduE:4, mov:4 },
  '80-89': { desc:'教育4次增强检定；力量体质敏捷合计减80；外貌减25；移动减5。', strSiz:0, edu:0, scd:80, app:25, eduE:4, mov:5 }
};
function ageGroup(a){ if(a<20) return '15-19'; if(a<40) return '20-39'; if(a<50) return '40-49'; if(a<60) return '50-59'; if(a<70) return '60-69'; if(a<80) return '70-79'; return '80-89'; }

// ---- Occupations ----
const OCC = {
  '1920s': {
    '古文物学家':{ skills:['估价','艺术与手艺','历史','图书馆使用','其他语言','一种社交技能','侦查','自选一技能'], credit:'30-70', pts:a=>a.EDU*4, desc:'古文物学家或古董收藏家对古代遗物和历史文献有着深厚的了解。他们经常出入博物馆、拍卖行和私人收藏室，能够鉴别真伪、估价古物。在洛夫克拉夫特的故事中，古文物学家是经典的调查员类型，往往通过文物线索揭开隐藏的历史真相。' },
    '艺术家':{ skills:['艺术与手艺','历史或博物学','一种社交技能','其他语言','心理学','侦查','自选二技能'], credit:'9-50', pts:a=>a.EDU*2+Math.max(a.POW,a.DEX)*2, desc:'艺术家以创作和表达为生，观察力和想象力通常非常敏锐。他们对美与恐怖有着独特的感知力，在面对超自然现象时可能比常人更敏锐——但也更脆弱。' },
    '作家':{ skills:['艺术(文学)','历史','图书馆使用','博物学或神秘学','其他语言','母语','心理学','自选一技能'], credit:'9-30', pts:a=>a.EDU*4, desc:'作家是洛夫克拉夫特故事中最经典的职业之一。以笔为剑的调查员擅长研究和记录，能够从古籍中发现隐藏的线索。体能虽弱，但知识和洞察力往往能挽救整个团队。' },
    '业余艺术爱好者':{ skills:['艺术与手艺','射击','其他语言','骑术','一种社交技能','自选三技能'], credit:'50-99', pts:a=>a.EDU*2+a.APP*2, desc:'上流社会的闲适人士，有充足的时间和金钱追求各种兴趣——包括调查超自然事件。信用评级范围最高，但优渥的生活可能使他们在面对真正的恐怖时缺乏准备。' },
    '医生':{ skills:['急救','其他语言(拉丁文)','医学','心理学','科学(生物学)','科学(药学)','任两种学术技能'], credit:'30-80', pts:a=>a.EDU*4, desc:'医生在调查团队中不可或缺。精通人体与疾病，擅长急救和诊断。往往是最先接触到无法用科学解释的病症的人——而病症背后的真相远比教科书更可怕。' },
    '神职人员':{ skills:['会计学','历史','图书馆使用','聆听','其他语言','一种社交技能','心理学','自选一技能'], credit:'9-60', pts:a=>a.EDU*4, desc:'在信仰与未知的恐怖之间行走。对古文和宗教仪式的了解使他们能够解读禁忌文献。然而面对真正超越人类理解的恐怖存在时，最深层的信仰也可能受到考验。' },
    '罪犯':{ skills:['一种社交技能','心理学','侦查','潜行','下列选四：估价/乔装/格斗/射击/锁匠/机械维修/妙手'], credit:'5-65', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'从街头小偷到黑帮头目，精通地下世界的规则，擅长潜入、开锁和伪装。特殊技能往往能打开常人无法企及的门路。' },
    '记者':{ skills:['艺术与手艺(摄影)','历史','图书馆使用','其他语言','一种社交技能','心理学','自选二技能'], credit:'9-30', pts:a=>a.EDU*4, desc:'最经典的职业之一。追逐新闻的本能驱使他们深入最危险的角落，对真相的渴望使他们不愿放弃任何线索，但也因此常陷入致命危险。' },
    '警探':{ skills:['艺术与手艺(表演)或乔装','射击','法律','聆听','一种社交技能','心理学','侦查','自选一技能'], credit:'20-50', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'受过专业训练的调查者，拥有执法权和丰富的侦办经验。在克苏鲁的世界中，警探的理性往往与超自然的恐怖产生剧烈冲突。' },
    '警察':{ skills:['格斗(拳击)','射击','急救','一种社交技能','法律','心理学','侦查','汽车驾驶或骑术'], credit:'9-30', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'虽然没有警探的专业调查训练，但体能、格斗和射击技能使他们成为可靠的战斗力量，熟悉法律和基层社会。' },
    '私家侦探':{ skills:['艺术与手艺(摄影)','乔装','法律','图书馆使用','一种社交技能','心理学','侦查','自选一技能'], credit:'9-30', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'没有执法权但行动更自由。可以接手警方无法或不愿处理的案件，灵活运用各种手段——包括游走法律边缘的技巧——来获取真相。' },
    '教授':{ skills:['图书馆使用','其他语言','母语','心理学','自选四种学术或专业技能'], credit:'20-70', pts:a=>a.EDU*4, desc:'学术界的中坚力量，最善于从文献和学术角度分析问题。然而长期书斋生活使体能往往不佳，面对物理威胁时可能力不从心。' },
    '律师':{ skills:['会计学','法律','图书馆使用','二种社交技能','心理学','自选二技能'], credit:'30-80', pts:a=>a.EDU*4, desc:'精通法律的每一个角落，擅长辩论和谈判。社会地位和经济条件通常较为优越。但面对超越法律的恐怖存在时，法律武器便显得苍白。' },
    '图书馆管理员':{ skills:['会计学','图书馆使用','其他语言','母语','任意四个与阅读专业相关的技能'], credit:'9-35', pts:a=>a.EDU*4, desc:'收入虽不高，但在书海中的经验使他们成为信息检索的专家。当团队需要在浩如烟海的古籍中寻找关键线索时，价值无可估量。' },
    '军官':{ skills:['会计学','射击','导航','二种社交技能','心理学','生存','自选一技能'], credit:'20-70', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'经历过严格训练和实战考验，具有出色的领导力和战术素养。射击和生存技能在危险情境中尤为宝贵。' },
    '士兵':{ skills:['攀爬或游泳','闪避','格斗','射击','潜行','生存','下列选二：急救/机械维修/其他语言'], credit:'9-30', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'战场上磨砺出来的战斗人员。体能出色，擅长格斗、射击和生存。在生死攸关时刻，可靠的老兵往往比学者更能保护团队。' },
    '工程师':{ skills:['艺术与手艺(制图)','电气维修','图书馆使用','机械维修','操作重型机械','科学(工程学)','科学(物理学)','自选一技能'], credit:'30-60', pts:a=>a.EDU*4, desc:'善于理解和建造复杂的机械与结构。能够操作和维修各种设备，从技术角度分析那些看似超自然的现象。' },
    '运动员':{ skills:['攀爬','跳跃','格斗(拳击)','骑术','一种社交技能','游泳','投掷','自选一技能'], credit:'9-70', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'拥有出色的体能和运动技能。在需要体力支持的调查场景——如追击或逃跑——时，价值无可替代。' },
    '艺人':{ skills:['艺术与手艺(表演)','乔装','二种社交技能','聆听','心理学','自选二技能'], credit:'9-70', pts:a=>a.EDU*2+a.APP*2, desc:'善于伪装和表演，擅长与各类人物交际。舞台上的观察力和模仿力使他们在调查中可以扮演多种角色。' },
    '流浪者':{ skills:['攀爬','跳跃','聆听','导航','一种社交技能','潜行','自选二技能'], credit:'0-5', pts:a=>a.EDU*2+Math.max(a.APP,a.DEX,a.STR)*2, desc:'生活在社会最底层，但赋予了独特的生存技能——善于在城市暗角中穿行，对危险有着近乎本能的警觉。' },
    '农民':{ skills:['艺术与手艺(农事)','驾驶(或畜车)','一种社交技能','机械维修','博物学','操作重型机械','追踪','自选一技能'], credit:'9-30', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'熟悉土地和自然，擅长追踪和博物学。对动物和农具了如指掌。在乡村调查中最具优势。' },
    '音乐家':{ skills:['艺术与手艺(乐器)','一种社交技能','聆听','心理学','自选四技能'], credit:'9-30', pts:a=>a.EDU*2+Math.max(a.DEX,a.POW)*2, desc:'拥有敏锐的听觉和丰富的情感表达。对声音的敏感度使他们能察觉细微声响，音乐的魔力在面对某些超自然存在时可能产生意想不到的效果。' },
    '超心理学家':{ skills:['人类学','艺术与手艺(摄影)','历史','图书馆使用','神秘学','其他语言','心理学','自选一技能'], credit:'9-30', pts:a=>a.EDU*4, desc:'研究超自然现象的学者。兼具科学素养和神秘学知识，对超自然的了解使他们成为最了解敌人的成员——但这种了解也可能成为疯狂的导火索。' },
    '飞行员':{ skills:['电气维修','机械维修','导航','操作重型机械','驾驶(飞行器)','科学(天文学)','自选二技能'], credit:'20-70', pts:a=>a.EDU*2+a.DEX*2, desc:'在空中拥有独特的视角和行动能力。精通机械和导航，能够驾驶飞行器到达其他调查员无法抵达的地方。' },
    '部落成员':{ skills:['攀爬','格斗或投掷','博物学','聆听','神秘学','侦查','游泳','生存(任一)'], credit:'0-15', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'生活在远离文明的地区，拥有原始但实用的生存技能。对自然和神秘学有天生的理解。' },
    '狂热者':{ skills:['历史','二种社交技能','心理学','潜行','自选三技能'], credit:'0-30', pts:a=>a.EDU*2+Math.max(a.APP,a.POW)*2, desc:'为某种信念所驱使，不惜一切代价追寻真相。善于说服他人，但狂热也可能使他们走向危险的极端。' }
  },
  'gaslight': {
    '贵族':{ skills:['信用评级','历史','拉丁文','法律','其他语言','说服','骑术','霰弹枪','自选三技能'], credit:'65-99', pts:a=>a.EDU*4, desc:'维多利亚时代的贵族拥有世袭的封地和头衔，在上流社会中拥有至高无上的地位。充足的资源投入调查，但社交义务和约束也限制了自由。社交等级：上流社会。' },
    '女冒险家':{ skills:['艺术(任一)','议价','隐藏','信用评级','话术','急救','其他语言','心理学','骑术','自选二技能'], credit:'30-80', pts:a=>a.EDU*2+a.APP*2, desc:'通过与上流社会追求者的交往获取权力和地位的维多利亚女性。最著名的例子是艾琳·艾德勒——"那个女人"。社交等级取决于庇护人。' },
    '古文物学者':{ skills:['会计学','艺术(任一)','议价','信用评级','历史','图书馆使用','其他语言','说服','心理学','侦查','自选二技能'], credit:'20-70', pts:a=>a.EDU*4, desc:'可能是古董商、书商或博物馆馆长。拥有广泛的人脉网络，对古物的鉴定能力使他们经常接触到含超自然力量的文物。社交等级：中产至中上。' },
    '艺术家(维多利亚)':{ skills:['艺术(多项)','议价','手艺(任一)','历史','图书馆使用','其他语言(欧洲)','侦查','自选二技能'], credit:'9-50', pts:a=>a.EDU*2+Math.max(a.POW,a.DEX)*2, desc:'维多利亚时代的艺术家从风流才子到隐居画家。从被怀疑为开膛手杰克的沃尔特·西克特到道林·格雷的画家巴西尔·霍尔沃德。社交等级：中下至中产。' },
    '作家(维多利亚)':{ skills:['艺术(写作)','历史','图书馆使用','其他语言(欧洲)','母语','说服','心理学','自选二技能'], credit:'9-50', pts:a=>a.EDU*4, desc:'从萧伯纳到丁尼生，从布拉姆·斯托克到H.G.威尔斯，维多利亚时代是文学巨匠辈出的时代。1888年福尔摩斯登场后侦探小说如雨后春笋。社交等级：中下至中产。' },
    '马车夫':{ skills:['闪避','驾驶马车','跳跃','聆听','机械维修','博物学','导航','说服','侦查','鞭子','自选一技能'], credit:'5-20', pts:a=>a.EDU*2+a.DEX*2, desc:'马车夫在伦敦无处不在，是城市交通的命脉。聪明的调查员若记下马车编号，就能找到车夫——以合适的价格或许能获得有价值的信息。社交等级：下层。' },
    '神职人员(维多利亚)':{ skills:['信用评级','历史','拉丁文','图书馆使用','说服','心理学','自选二技能'], credit:'10-60', pts:a=>a.EDU*4, desc:'大多数英国神职人员属于国教，也有少量其他教派。国教牧师拥有不寻常的机会——即使不履行职责也能获得教区资金。社交等级：中产。' },
    '顾问侦探':{ skills:['人类学','议价','化学','信用评级','急救','历史','法律','图书馆使用','聆听','心理学','其他语言','侦查','追踪','自选二技能'], credit:'20-70', pts:a=>a.EDU*4, desc:'与普通私家侦探不同，调查更多是智力活动。试想夏洛克·福尔摩斯与萨姆·斯佩德的区别。有时在书房中就能破案。需至少14点INT和EDU。社交等级：中产。' },
    '罪犯(维多利亚)':{ skills:['议价','乔装','闪避','格斗','隐藏','聆听','锁匠','妙手','潜行','侦查','自选一技能'], credit:'5-50', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'从卑微的扒手到技艺精湛的窃贼。在开膛手杰克横行的伦敦雾夜中，犯罪与恐惧如影随形。社交等级：下层。' },
    '手艺人':{ skills:['会计学','议价','手艺(多项)','信用评级','机械维修','说服','侦查','自选一技能'], credit:'9-40', pts:a=>a.EDU*4, desc:'桶匠、玻璃吹制工、木匠、铁匠、皮革工匠、陶工、鞋匠、酿酒师、面包师等。达到中产地位的手艺人通常拥有自己的企业。社交等级：中下至中产。' },
    '医生(维多利亚)':{ skills:['解剖学','急救','其他语言(拉丁文)','医学','心理学','科学(任一)','自选二技能'], credit:'20-80', pts:a=>a.EDU*4, desc:'维多利亚时代的医生面临着前所未有的医学挑战，从霍乱到那些无法用医学解释的怪病。社交等级：中产至上。' },
    '记者(维多利亚)':{ skills:['艺术(写作)','历史','图书馆使用','其他语言','一种社交技能','心理学','侦查','自选一技能'], credit:'9-40', pts:a=>a.EDU*4, desc:'维多利亚时代是报业蓬勃发展的时代。从《泰晤士报》到小报，记者们在雾都的街巷中追逐每一个耸人听闻的故事。社交等级：中下至中产。' },
    '警察(维多利亚)':{ skills:['格斗','射击','急救','法律','聆听','一种社交技能','侦查','自选一技能'], credit:'9-30', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'在开膛手杰克阴影下工作的苏格兰场警员。虽然调查手段有限，但他们在伦敦的街头巷尾有着自己的情报网络。社交等级：中下。' },
    '仆人':{ skills:['聆听','侦查','潜行','隐藏','急救','心理学','自选二技能'], credit:'5-20', pts:a=>a.EDU*2+a.DEX*2, desc:'维多利亚时代大量家庭雇佣仆人。仆人在不引人注意的情况下可以听到和看到许多事情——这对于调查来说是巨大的优势。社交等级：下层。' }
  },
  'modern': {
    '古文物学家':{ skills:['估价','艺术与手艺','历史','图书馆使用','其他语言','一种社交技能','侦查','自选一技能'], credit:'30-70', pts:a=>a.EDU*4, desc:'现代的古文物学家仍然在博物馆、拍卖行和私人收藏室中追寻历史的足迹。数字化时代虽然提供了新的工具，但某些古老的秘密仍然需要亲身探寻。' },
    '艺术家(现代)':{ skills:['艺术与手艺','历史或博物学','一种社交技能','其他语言','心理学','侦查','自选二技能'], credit:'9-50', pts:a=>a.EDU*2+Math.max(a.POW,a.DEX)*2, desc:'现代艺术家以各种媒介表达自我。他们对美与恐怖的独特感知力在面对超自然现象时尤为突出。' },
    '作家(现代)':{ skills:['艺术(文学)','计算机使用','历史','图书馆使用','其他语言','母语','心理学','自选一技能'], credit:'9-30', pts:a=>a.EDU*4, desc:'信息时代的作家，可能是博客作者、记者或小说家。互联网提供了前所未有的信息获取渠道，但也让虚假信息与禁忌知识的传播更为便利。' },
    '医生(现代)':{ skills:['急救','医学','心理学','科学(生物学)','科学(药学)','其他语言','任两种学术技能'], credit:'30-80', pts:a=>a.EDU*4, desc:'现代医学虽然发达，但在面对某些超越自然规律的病症时仍然束手无策。医生调查员往往是最先接触到"不可能的疾病"的人。' },
    '记者(现代)':{ skills:['艺术与手艺(摄影)','计算机使用','历史','图书馆使用','其他语言','一种社交技能','心理学','自选一技能'], credit:'9-30', pts:a=>a.EDU*4, desc:'现代记者拥有互联网和社交媒体等强大工具，但追逐真相的代价可能比以往更高。当报道触及到某些不该触及的秘密时，危险也会随之而来。' },
    '警探(现代)':{ skills:['艺术与手艺(表演)或乔装','计算机使用','射击','法律','聆听','一种社交技能','心理学','侦查'], credit:'20-50', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'现代警探拥有法医科学和监控技术的支持，但面对超自然犯罪时，这些现代工具可能毫无用处。' },
    '黑客':{ skills:['计算机使用','电气维修','电子学','图书馆使用','侦查','一种社交技能','自选二技能'], credit:'10-70', pts:a=>a.EDU*4, desc:'数字时代的暗影行者。精通网络安全，能够入侵数据库、截获通讯、追踪数字足迹。是现代调查团队中不可或缺的信息战专家。' },
    '程序员':{ skills:['计算机使用','电子学','数学','科学(任一)','图书馆使用','一种社交技能','自选二技能'], credit:'20-70', pts:a=>a.EDU*4, desc:'擅长逻辑思维和系统分析，能够从复杂信息中理出头绪。在需要分析数据或操作电子设备时发挥关键作用。' },
    '急救人员':{ skills:['急救','医学','驾驶','心理学','一种社交技能','科学(生物学)','自选二技能'], credit:'9-40', pts:a=>a.EDU*2+a.DEX*2, desc:'医疗前线的战士，在紧急情况下提供生命救助。面对超自然伤害时，专业能力往往能挽救生命。' },
    '教授(现代)':{ skills:['计算机使用','图书馆使用','其他语言','母语','心理学','自选三种学术技能'], credit:'20-70', pts:a=>a.EDU*4, desc:'现代大学教授，可能在任何学术领域拥有专长。互联网和全球化学术交流为研究提供了便利，但某些知识仍然被封存在特定的地方。' },
    '私家侦探(现代)':{ skills:['计算机使用','乔装','法律','图书馆使用','一种社交技能','心理学','侦查','自选一技能'], credit:'9-30', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'现代私家侦探利用数字工具和传统手段并重。从婚外情调查到商业间谍，他们的工作范围比以往更广，但触及禁忌领域的风险也更大。' },
    '军人(现代)':{ skills:['射击','格斗','闪避','生存','导航','急救','机械维修','自选一技能'], credit:'9-40', pts:a=>a.EDU*2+Math.max(a.DEX,a.STR)*2, desc:'受过严格军事训练的现代军人。他们的战斗技能在调查中可能显得过剩，但当面对物理威胁时，没有人比他们更可靠。' }
  }
};

// ---- Weapons ----
const WEAPONS = {
  '1920s': {
    '无需武器':{ skill:'--',damage:'--',range:'--',desc:'不携带任何武器。需要时可用拳头或临时武器搏斗。' },
    '.38左轮手枪':{ skill:'射击(手枪)',damage:'1D10',range:'15码',ammo:6,price:'$25',mal:100,desc:'最常见的警用和民用左轮，可靠且易于使用。6发弹巢，故障值100。' },
    '.45左轮手枪':{ skill:'射击(手枪)',damage:'1D10+2',range:'15码',ammo:6,price:'$30',mal:100,desc:'大口径左轮，出色停止力。后坐力较大。6发弹巢，故障值100。' },
    '.32左轮手枪':{ skill:'射击(手枪)',damage:'1D8',range:'15码',ammo:6,price:'$15',mal:100,desc:'小型左轮，适合隐蔽携带。杀伤力有限但便于快速拔枪。6发弹巢。' },
    '.45自动手枪':{ skill:'射击(手枪)',damage:'1D10+2',range:'15码',ammo:7,price:'$40',mal:100,desc:'半自动手枪，大口径加较快射速。7发弹夹。故障值100。' },
    '12号双管霰弹枪':{ skill:'射击(霰弹枪)',damage:'4D6/2D6/1D6',range:'10/20/50码',ammo:2,price:'$40',mal:100,desc:'近距离毁灭性伤害(4D6)，中距离降低(2D6)，远距离轻微(1D6)。2发弹药。' },
    '.30-06栓动步枪':{ skill:'射击(步枪)',damage:'2D6+4',range:'110码',ammo:5,price:'$75',mal:100,desc:'标准猎用栓动步枪，射程远精度高。适合开阔地带。5发弹仓。' },
    '.30杠杆步枪':{ skill:'射击(步枪)',damage:'2D6',range:'50码',ammo:6,price:'$19',mal:98,desc:'经典杠杆式步枪，射速较快。6发弹仓。故障值98。' },
    '.303李-恩菲尔德步枪':{ skill:'射击(步枪)',damage:'2D6+4',range:'110码',ammo:10,price:'$50',mal:100,desc:'英军制式步枪，10发弹仓。一战退伍军人首选。故障值100。' },
    '猎刀':{ skill:'格斗(斗殴)',damage:'1D4+2+DB',range:'接触',price:'$2.35',desc:'多用途户外刀具，可格斗和日常使用。最实用的近战武器之一。' },
    '小型折叠刀':{ skill:'格斗(斗殴)',damage:'1D4+DB',range:'接触',price:'$1.20',desc:'随身小刀，主要作为工具，紧急时可作武器。' },
    '手斧':{ skill:'格斗(斧)',damage:'1D6+1+DB',range:'接触',price:'$0.98',desc:'轻便手斧，可劈砍和投掷。荒野调查中既是工具又是武器。' },
    '警棍':{ skill:'格斗(斗殴)',damage:'1D6+DB',range:'接触',price:'$1.98',desc:'非致命武器，可在不造成致命伤害下制服对手。' },
    '棒球棍':{ skill:'格斗(斗殴)',damage:'1D8+DB',range:'接触',price:'$1.30',desc:'随处可见的运动器材，紧急时不错的临时武器。' },
    '花剑/剑杖':{ skill:'格斗(剑)',damage:'1D6+DB',range:'接触',price:'$25',desc:'隐藏在拐杖中的细剑，绅士的自卫武器。' }
  },
  'gaslight': {
    '无需武器':{ skill:'--',damage:'--',range:'--',desc:'不携带任何武器。' },
    '燧发手枪':{ skill:'射击(手枪)',damage:'1D6+1',range:'10码',ammo:1,price:'30先令',mal:95,desc:'较老式的燧发手枪，维多利亚时代仍有使用。单发装填，故障值95。' },
    '.45左轮手枪':{ skill:'射击(手枪)',damage:'1D10+2',range:'15码',ammo:6,price:'3英镑',mal:100,desc:'维多利亚后期的新型左轮手枪。6发弹巢，故障值100。' },
    '.32左轮手枪':{ skill:'射击(手枪)',damage:'1D8',range:'15码',ammo:6,price:'1英镑',mal:100,desc:'小型自卫左轮，适合女士和绅士随身携带。6发弹巢。' },
    '手杖剑':{ skill:'格斗(剑)',damage:'1D6+DB',range:'接触',price:'5几尼',desc:'绅士的经典随身武器。剑隐藏在手杖中，社交场合可合法携带。' },
    '马鞭':{ skill:'格斗(鞭)',damage:'1D3+半DB',range:'3码',price:'5先令',desc:'骑马者的常用工具，也可用于自卫。' },
    '猎刀':{ skill:'格斗(斗殴)',damage:'1D4+2+DB',range:'接触',price:'2先令',desc:'户外活动常用刀具，可格斗和日常使用。' },
    '警棍':{ skill:'格斗(斗殴)',damage:'1D6+DB',range:'接触',price:'1先令',desc:'伦敦警察的标准配备。' },
    '12号双管霰弹枪':{ skill:'射击(霰弹枪)',damage:'4D6/2D6/1D6',range:'10/20/50码',ammo:2,price:'3英镑',mal:100,desc:'乡间庄园的常见防卫武器。2发弹药。' }
  },
  'modern': {
    '无需武器':{ skill:'--',damage:'--',range:'--',desc:'不携带任何武器。' },
    '9mm格洛克17':{ skill:'射击(手枪)',damage:'1D10',range:'15码',ammo:17,price:'$500',mal:98,desc:'现代最常见的警用手枪。轻量聚合物框架，17发弹夹。故障值98。' },
    '.357马格南左轮':{ skill:'射击(手枪)',damage:'1D8+1D4',range:'15码',ammo:6,price:'$425',mal:100,desc:'大威力左轮手枪，停止力极强。6发弹巢。故障值100。' },
    '.45自动手枪':{ skill:'射击(手枪)',damage:'1D10+2',range:'15码',ammo:7,price:'$375',mal:100,desc:'经典的M1911型半自动手枪，经过百年仍广受信赖。7发弹夹。' },
    '12号泵动霰弹枪':{ skill:'射击(霰弹枪)',damage:'4D6/2D6/1D6',range:'10/20/50码',ammo:5,price:'$100',mal:100,desc:'最常见的现代霰弹枪。泵动式5发管状弹仓。' },
    'AR-15半自动步枪':{ skill:'射击(步枪)',damage:'2D6+4',range:'110码',ammo:30,price:'$800',mal:99,desc:'美国最流行的半自动步枪。30发弹夹，精度高。故障值99。' },
    '猎刀(现代)':{ skill:'格斗(斗殴)',damage:'1D4+2+DB',range:'接触',price:'$35',desc:'现代户外刀具，高强度钢制刀刃。' },
    '战术手电':{ skill:'格斗(斗殴)',damage:'1D3+DB',range:'接触',price:'$60',desc:'高流明LED手电，可照明也可作为临时武器。' },
    '辣椒水':{ skill:'格斗(斗殴)',damage:'晕眩',range:'2码',price:'$16',desc:'非致命防身喷雾，可暂时致盲对手。25次喷射。' }
  }
};

// ---- Equipment ----
const EQUIPMENT = {
  '1920s': [
    { name:'手电筒', cost:'$3', desc:'标准手电筒，照亮黑暗的必备工具。电池续航约3小时。' },
    { name:'绳索(50英尺)', cost:'$2', desc:'结实的麻绳，可用于攀爬、捆绑等多种用途。' },
    { name:'急救箱', cost:'$5', desc:'包含绷带、消毒剂和基本医疗用品。可进行急救检定。' },
    { name:'照相机', cost:'$15', desc:'便携式照相机，可记录证据和超自然现象。' },
    { name:'双筒望远镜', cost:'$8', desc:'标准双筒望远镜，可远距离观察。' },
    { name:'开锁工具', cost:'$5', desc:'专业的开锁工具套装，需要锁匠技能使用。' },
    { name:'火柴/打火机', cost:'$0.50', desc:'点火工具，在黑暗和寒冷中不可或缺。' },
    { name:'笔记本与钢笔', cost:'$1', desc:'用于记录线索和调查笔记。' },
    { name:'地图集', cost:'$3', desc:'详细的地区地图，有助于导航和寻找地点。' },
    { name:'放大镜', cost:'$2', desc:'检查细微证据的必备工具。' },
    { name:'煤油灯', cost:'$1.50', desc:'长时间照明的可靠光源，比手电筒更持久。' },
    { name:'圣经/经书', cost:'$1', desc:'宗教典籍，某些调查员可能在精神上依赖它。' },
    { name:'指南针', cost:'$2', desc:'辨别方向的可靠工具。' },
    { name:'旅行箱', cost:'$5', desc:'皮革旅行箱，可存放物品。' },
    { name:'怀表', cost:'$10', desc:'精确计时的怀表，绅士的标配。' }
  ],
  'gaslight': [
    { name:'油灯', cost:'3先令', desc:'煤气灯照不到的地方，油灯是最好的光源。' },
    { name:'绳索(50英尺)', cost:'2先令', desc:'结实的麻绳，攀爬和捆绑的必备工具。' },
    { name:'急救箱', cost:'5先令', desc:'维多利亚时代的急救用品，包含绷带和碘酒。' },
    { name:'怀表', cost:'2几尼', desc:'精确的计时工具，绅士的必需品。' },
    { name:'放大镜', cost:'5先令', desc:'检查细微证据的工具。' },
    { name:'笔记本与钢笔', cost:'2先令', desc:'记录线索和调查笔记。' },
    { name:'手杖', cost:'10先令', desc:'绅士的拐杖，可隐藏剑刃(需另选手杖剑武器)。' },
    { name:'名片夹', cost:'5先令', desc:'包含名片的精致夹盒，社交场合必不可少。' },
    { name:'煤气灯手册', cost:'1先令', desc:'伦敦煤气灯照明时间表和地图。' },
    { name:'双筒望远镜', cost:'10先令', desc:'观察远处的工具。' },
    { name:'火柴', cost:'1便士', desc:'点火工具。' },
    { name:'指南针', cost:'3先令', desc:'辨别方向。' },
    { name:'马鞭', cost:'5先令', desc:'骑马者的工具，也可用于自卫。' },
    { name:'香氛手帕', cost:'2先令', desc:'浸有香水的手帕，可遮挡伦敦雾都的恶臭。' }
  ],
  'modern': [
    { name:'智能手机', cost:'$500', desc:'现代生活的必需品，可通话、上网、拍照、导航。' },
    { name:'笔记本电脑', cost:'$800', desc:'便携式电脑，可进行研究和数据分析。' },
    { name:'LED手电筒', cost:'$30', desc:'高亮度LED手电，续航长、亮度高。' },
    { name:'急救箱', cost:'$60', desc:'现代急救箱，包含止血带、绷带和消毒用品。' },
    { name:'数码相机', cost:'$300', desc:'高像素数码相机，可记录证据。' },
    { name:'开锁工具', cost:'$90', desc:'专业的开锁工具套装。' },
    { name:'绳索(15米)', cost:'$25', desc:'高强度尼龙绳。' },
    { name:'防狼器/辣椒水', cost:'$16', desc:'非致命防身喷雾。' },
    { name:'GPS导航仪', cost:'$200', desc:'卫星定位导航设备。' },
    { name:'瑞士军刀', cost:'$30', desc:'多功能工具刀。' },
    { name:'录音笔', cost:'$50', desc:'数字录音设备，可记录采访和超自然声音。' },
    { name:'防弹背心', cost:'$600+', desc:'IIIA级防弹背心，可防手枪弹。' },
    { name:'夜视仪', cost:'$600+', desc:'可黑暗中视物的设备。' },
    { name:'信号枪', cost:'$100', desc:'发射信号弹，可用于求救。' }
  ]
};

// ---- Credit Rating / Cash tables ----
const CREDIT_TABLE = {
  '1920s': [
    { label:'身无分文', range:[0,0], cash:'$0.5', assets:'无', spend:'$0.5' },
    { label:'贫穷', range:[1,9], cash:'$2', assets:'CRx1 ~ $2-9', spend:'$2' },
    { label:'标准', range:[10,49], cash:'$10', assets:'CRx2 ~ $20-98', spend:'$10' },
    { label:'小康', range:[50,89], cash:'$50', assets:'CRx5 ~ $250-445', spend:'$50' },
    { label:'富裕', range:[90,98], cash:'$250', assets:'CRx20 ~ $1800-1960', spend:'$250' },
    { label:'富豪', range:[99,99], cash:'$50000', assets:'$5M+', spend:'$5000' }
  ],
  'gaslight': [
    { label:'下层贫民', range:[0,5], cash:'5先令', assets:'几乎无', spend:'2先令/周' },
    { label:'工人阶级', range:[6,20], cash:'1英镑', assets:'CRx0.5英镑', spend:'10先令/周' },
    { label:'中产', range:[21,50], cash:'5英镑', assets:'CRx2英镑', spend:'2英镑/周' },
    { label:'中上', range:[51,80], cash:'20英镑', assets:'CRx5英镑', spend:'5英镑/周' },
    { label:'上流', range:[81,98], cash:'100英镑', assets:'CRx20英镑', spend:'20英镑/周' },
    { label:'显贵', range:[99,99], cash:'1000英镑', assets:'£100K+', spend:'100英镑/周' }
  ],
  'modern': [
    { label:'身无分文', range:[0,0], cash:'$10', assets:'无', spend:'$10' },
    { label:'贫穷', range:[1,9], cash:'$40', assets:'CRx20 ~ $20-180', spend:'$40' },
    { label:'标准', range:[10,49], cash:'$500', assets:'CRx1000 ~ $10K-49K', spend:'$200' },
    { label:'小康', range:[50,89], cash:'$5000', assets:'CRx10000 ~ $500K-890K', spend:'$1000' },
    { label:'富裕', range:[90,98], cash:'$36000', assets:'CRx40000 ~ $3.6M-3.92M', spend:'$5000' },
    { label:'富豪', range:[99,99], cash:'$1M', assets:'$100M+', spend:'$100000' }
  ]
};

// ---- Era descriptions ----
const ERA_DESC = {
  '1920s': { title:'经典时代 / Classic 1920s', desc:'洛夫克拉夫特故事的原生时代。爵士乐与禁酒令交织的年代，古老邪教在阿卡姆的暗巷中窃窃私语，深海之物在因斯茅斯港的雾中蠢动。这是克苏鲁神话最经典的时代背景，调查员们在汽车、电报和左轮手枪的伴随下追寻超自然的恐怖真相。' },
  'gaslight': { title:'煤气灯时代 / Gaslight 1890s', desc:'维多利亚女王统治的暮年。伦敦浓雾弥漫，煤气灯在暗巷中投下摇曳的光影，开膛手杰克的阴影尚未散去。这是福尔摩斯与莫里亚蒂对决的时代，也是古老的诅咒在帝国心脏苏醒的时代。社会等级森严，科学正在与迷信交战——但某些恐怖远超两者的范畴。' },
  'modern': { title:'现代 / Modern Era', desc:'信息时代的调查员拥有互联网和智能手机，但科技并不能保护他们免受深海的恐怖。当古老的存在在现代城市的暗处苏醒，当禁忌知识在暗网上流传，当代的调查员们发现——有些秘密，不论什么时代，都不应该被揭开。' }
};

// ---- Random names ----
const NAMES = {
  '1920s': { male:['亨利·阿米蒂奇','阿卜杜尔·阿尔哈兹莱德','弗兰西斯·摩根','罗伯特·布莱克','查尔斯·德克斯特·沃德','威廉·德克斯特','托马斯·马尔科姆','约瑟夫·马钱德','埃兹拉·格林','塞拉斯·毕晓普'], female:['阿西娅·吉尔曼','伊妮德·蒙塔古','玛格丽特·克莱顿','多萝西·奥伯格','伊丽莎白·斯坦利','海伦·沃恩','凯瑟琳·莫里斯','阿比盖尔·普林斯','露丝·布拉德伯里','克拉丽莎·黑尔'] },
  'gaslight': { male:['阿瑟·霍尔姆斯','塞巴斯蒂安·格雷夫斯','埃德蒙·布莱克伍德','珀西瓦尔·温特沃斯','阿拉斯泰尔·辛克莱','维克多·阿什福德','弗雷德里克·哈格里夫斯','吉迪恩·克罗斯','塞勒斯·马修斯','奥古斯都·索恩'], female:['维多利亚·阿什福德','伊莎贝拉·蒙特福特','埃莉诺·格雷夫斯','比阿特丽斯·温特沃斯','吉纳维芙·辛克莱','奥菲莉亚·克罗斯','克莱门汀·哈格里夫斯','罗莎琳德·索恩','莉莲·布莱克伍德','玛格丽特·卡文迪什'] },
  'modern': { male:['大卫·陈','马克斯·罗德里格斯','伊桑·布莱克','诺亚·威廉姆斯','杰克·奥布莱恩','瑞安·麦克卡锡','卢卡斯·韦伯','萨姆·科瓦尔','亚历克斯·哈特','本·惠特克'], female:['莎拉·金','艾玛·拉米雷斯','佐伊·帕克','米娅·安德森','克洛伊·奥布莱恩','蕾切尔·麦克卡锡','奥利维亚·韦伯','娜塔莉·科瓦尔','索菲·哈特','格蕾丝·惠特克'] }
};

const RESIDENCES = { '1920s':['阿卡姆','金斯波特','因斯茅斯','纽约','波士顿','伦敦','新奥尔良'], gaslight:['伦敦','巴斯','牛津','剑桥','爱丁堡','曼彻斯特','约克'], modern:['纽约','洛杉矶','芝加哥','伦敦','波士顿','旧金山','西雅图'] };

// =============================================
// INITIALIZATION
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initAgeDropdown();
  updateEraContent();
  initScrollReveal();
});

// ---- Scroll Reveal with IntersectionObserver ----
function initScrollReveal(){
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if(entry.isIntersecting){
        // Stagger the reveal based on index
        const el = entry.target;
        const delay = Array.from(document.querySelectorAll('[data-reveal]')).indexOf(el) * 80;
        setTimeout(() => el.classList.add('visible'), Math.min(delay, 400));
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
}

// ---- Enhanced Particles ----
function initParticles(){
  const c = document.getElementById('particles');
  const types = ['dust','ash','spore'];
  for(let i=0;i<45;i++){
    const p = document.createElement('div');
    const type = types[Math.floor(Math.random()*types.length)];
    p.className = `pt ${type}`;
    p.style.left = Math.random()*100+'%';
    p.style.animationDelay = Math.random()*10+'s';
    p.style.animationDuration = (8+Math.random()*8)+'s';
    c.appendChild(p);
  }
}

function initAgeDropdown(){
  const sel = document.getElementById('charAge');
  sel.innerHTML='<option value="">-- 选择年龄 --</option>';
  for(let i=15;i<=90;i++){
    const o=document.createElement('option');
    o.value=i; o.textContent=i+'岁';
    sel.appendChild(o);
  }
}

// =============================================
// ERA SELECTION
// =============================================
function selectEra(era){
  currentEra=era;
  document.querySelectorAll('.et').forEach(t=>t.classList.toggle('on',t.dataset.era===era));
  const ed=ERA_DESC[era];
  const box=document.getElementById('eraDesc');
  box.innerHTML=`<div class="dt">${ed.title}</div><p>${ed.desc}</p>`;
  box.classList.add('show');
  updateEraContent();
}

function updateEraContent(){
  const occSel=document.getElementById('charOcc');
  const occs=OCC[currentEra];
  occSel.innerHTML='<option value="">-- 选择职业 --</option>';
  Object.keys(occs).forEach(k=>{
    const o=document.createElement('option');
    o.value=k; o.textContent=k;
    occSel.appendChild(o);
  });
  const wSel=document.getElementById('weapSel');
  wSel.innerHTML='<option value="">-- 选择武器 --</option>';
  Object.keys(WEAPONS[currentEra]).forEach(k=>{
    const o=document.createElement('option');
    o.value=k; o.textContent=k;
    wSel.appendChild(o);
  });
  const eSel=document.getElementById('eqSel');
  eSel.innerHTML='<option value="">-- 选择装备 --</option>';
  EQUIPMENT[currentEra].forEach((eq,i)=>{
    const o=document.createElement('option');
    o.value=i; o.textContent=eq.name+' ('+eq.cost+')';
    eSel.appendChild(o);
  });
  selectedEquips=[];
  renderEquips();
}

// =============================================
// ATTRIBUTE ROLLING - Enhanced with animations
// =============================================
function rollAll(){
  // Add dice shake effect to the section
  const sec = document.getElementById('attrGrid').closest('.sec');
  sec.classList.add('rng');
  setTimeout(() => sec.classList.remove('rng'), 400);

  attrs.STR=roll3d6()*5;
  attrs.CON=roll3d6()*5;
  attrs.SIZ=roll2d6p6()*5;
  attrs.DEX=roll3d6()*5;
  attrs.APP=roll3d6()*5;
  attrs.INT=roll2d6p6()*5;
  attrs.POW=roll3d6()*5;
  attrs.EDU=roll2d6p6()*5;
  attrs.LUCK=roll3d6()*5;

  // Delayed render for dramatic effect
  renderAttrsAnimated();
  setTimeout(() => {
    calcDerived();
    updateOccupationInfo();
    updateCashInfo();
  }, 800);
}

function quickAttrs(){
  const sec = document.getElementById('attrGrid').closest('.sec');
  sec.classList.add('rng');
  setTimeout(() => sec.classList.remove('rng'), 300);

  const vals=[40,50,50,50,60,60,70,80];
  for(let i=vals.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1));[vals[i],vals[j]]=[vals[j],vals[i]]; }
  attrs.STR=vals[0];attrs.CON=vals[1];attrs.SIZ=vals[2];attrs.DEX=vals[3];
  attrs.APP=vals[4];attrs.INT=vals[5];attrs.POW=vals[6];attrs.EDU=vals[7];
  attrs.LUCK=roll3d6()*5;

  renderAttrsAnimated();
  setTimeout(() => {
    calcDerived();
    updateOccupationInfo();
    updateCashInfo();
  }, 800);
}

// ---- Animated attribute rendering with count-up ----
function renderAttrsAnimated(){
  const grid=document.getElementById('attrGrid');
  const attrDefs=[
    {key:'STR',name:'力量 STR',dice:'3D6 x 5'},
    {key:'CON',name:'体质 CON',dice:'3D6 x 5'},
    {key:'SIZ',name:'体型 SIZ',dice:'(2D6+6) x 5'},
    {key:'DEX',name:'敏捷 DEX',dice:'3D6 x 5'},
    {key:'APP',name:'外貌 APP',dice:'3D6 x 5'},
    {key:'INT',name:'智力 INT',dice:'(2D6+6) x 5'},
    {key:'POW',name:'意志 POW',dice:'3D6 x 5'},
    {key:'EDU',name:'教育 EDU',dice:'(2D6+6) x 5'}
  ];
  grid.innerHTML='';
  attrDefs.forEach((a,i)=>{
    const v=attrs[a.key];
    const card=document.createElement('div');
    card.className='ac entering';
    card.style.animationDelay=(i*60)+'ms';
    card.innerHTML=`<div class="an">${a.name}</div><div class="av" data-target="${v||0}">--</div><div class="ah">${v?Math.floor(v/2)+' / '+Math.floor(v/5):''}</div><div class="ad">${a.dice}</div>`;
    grid.appendChild(card);

    // Count-up animation for value
    if(v){
      const valEl = card.querySelector('.av');
      valEl.classList.add('val-glow');
      animateValue(valEl, 0, v, 500 + i*50);
    }
  });

  // Luck card animation
  const luckCard = document.getElementById('luckCard');
  luckCard.classList.add('roll-flash');
  setTimeout(() => luckCard.classList.remove('roll-flash'), 600);

  const lv=attrs.LUCK;
  const luckEl = document.getElementById('valLUCK');
  luckEl.classList.add('val-glow');
  animateValue(luckEl, 0, lv, 600);
  document.getElementById('halfLUCK').textContent=lv?Math.floor(lv/2)+' / '+Math.floor(lv/5):'';
}

// ---- Number count-up animation ----
function animateValue(el, start, end, duration){
  if(!end){el.textContent='--';return;}
  const startTime = performance.now();
  function update(currentTime){
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1-progress, 3);
    const current = Math.floor(start + (end - start) * eased);
    el.textContent = current;
    if(progress < 1) requestAnimationFrame(update);
    else {
      el.textContent = end;
      setTimeout(() => el.classList.remove('val-glow'), 800);
    }
  }
  requestAnimationFrame(update);
}

function renderAttrs(){
  const grid=document.getElementById('attrGrid');
  const attrDefs=[
    {key:'STR',name:'力量 STR',dice:'3D6 x 5'},
    {key:'CON',name:'体质 CON',dice:'3D6 x 5'},
    {key:'SIZ',name:'体型 SIZ',dice:'(2D6+6) x 5'},
    {key:'DEX',name:'敏捷 DEX',dice:'3D6 x 5'},
    {key:'APP',name:'外貌 APP',dice:'3D6 x 5'},
    {key:'INT',name:'智力 INT',dice:'(2D6+6) x 5'},
    {key:'POW',name:'意志 POW',dice:'3D6 x 5'},
    {key:'EDU',name:'教育 EDU',dice:'(2D6+6) x 5'}
  ];
  grid.innerHTML='';
  attrDefs.forEach(a=>{
    const v=attrs[a.key];
    grid.innerHTML+=`<div class="ac"><div class="an">${a.name}</div><div class="av">${v||'--'}</div><div class="ah">${v?Math.floor(v/2)+' / '+Math.floor(v/5):''}</div><div class="ad">${a.dice}</div></div>`;
  });
  const lv=attrs.LUCK;
  document.getElementById('valLUCK').textContent=lv||'--';
  document.getElementById('halfLUCK').textContent=lv?Math.floor(lv/2)+' / '+Math.floor(lv/5):'';
}

function calcDerived(){
  if(!attrs.STR) return;
  const hp=Math.floor((attrs.SIZ+attrs.CON)/10);
  const sanEl = document.getElementById('valSAN');
  const hpEl = document.getElementById('valHP');
  const mpEl = document.getElementById('valMP');

  // Animated derived stats
  animateValue(hpEl, parseInt(hpEl.textContent)||0, hp, 400);
  animateValue(sanEl, parseInt(sanEl.textContent)||0, attrs.POW, 400);
  animateValue(mpEl, parseInt(mpEl.textContent)||0, Math.floor(attrs.POW/5), 400);

  // DB & Build
  const ss=attrs.STR+attrs.SIZ;
  let db,bld;
  if(ss<=64){db='-2';bld='-2'}
  else if(ss<=84){db='-1';bld='-1'}
  else if(ss<=124){db='0';bld='0'}
  else if(ss<=164){db='+1D4';bld='1'}
  else if(ss<=204){db='+1D6';bld='2'}
  else if(ss<=284){db='+2D6';bld='3'}
  else{const extra=Math.floor((ss-284)/80);db=`+${3+extra}D6`;bld=3+extra+''}
  document.getElementById('valDB').textContent=db;
  document.getElementById('valBLD').textContent=bld;

  let mov;
  if(attrs.DEX<attrs.SIZ&&attrs.STR<attrs.SIZ) mov=7;
  else if(attrs.DEX>=attrs.SIZ||attrs.STR>=attrs.SIZ) mov=8;
  if(attrs.DEX>attrs.SIZ&&attrs.STR>attrs.SIZ) mov=9;
  const age=parseInt(document.getElementById('charAge').value);
  if(age){const ag=ageGroup(age);if(ageEffects[ag]) mov=Math.max(1,mov-ageEffects[ag].mov);}
  document.getElementById('valMOV').textContent=mov;
}

// =============================================
// AGE EFFECTS
// =============================================
function applyAgeEffects(){
  const age=parseInt(document.getElementById('charAge').value);
  const box=document.getElementById('ageEffect');
  if(!age){box.classList.remove('show');return;}
  const ag=ageGroup(age);
  const eff=ageEffects[ag];
  if(eff){
    box.innerHTML=`<strong>${ag}岁年龄效果：</strong> ${eff.desc}`;
    box.classList.add('show');
  }else{box.classList.remove('show');}
  calcDerived();
}

// =============================================
// OCCUPATION
// =============================================
function showOccDesc(){
  const name=document.getElementById('charOcc').value;
  const box=document.getElementById('occDesc');
  const tags=document.getElementById('occSkills');
  if(!name){box.classList.remove('show');tags.innerHTML='';document.getElementById('occPts').textContent='--';document.getElementById('intPts').textContent='--';document.getElementById('crLabel').textContent='--';document.getElementById('crFill').style.width='0';document.getElementById('crRange').textContent='--';return;}
  const occ=OCC[currentEra][name];
  box.innerHTML=`<div class="dt">${name}</div><p>${occ.desc}</p><p style="margin-top:8px;font-size:.8rem;color:var(--sec)">信用评级范围：${occ.credit}% | 技能点计算：${occ.credit==='30-70'||occ.credit==='9-50'?'见具体职业':'教育x4等'}</p>`;
  box.classList.add('show');
  tags.innerHTML='';
  occ.skills.forEach((s,i)=>{
    const tag = document.createElement('span');
    tag.className='tag';
    tag.textContent=s;
    tag.style.animationDelay=(i*40)+'ms';
    tags.appendChild(tag);
  });
  updateOccupationInfo();
  updateCashInfo();
}

function updateOccupationInfo(){
  const name=document.getElementById('charOcc').value;
  if(!name||!attrs.EDU){document.getElementById('occPts').textContent='--';document.getElementById('intPts').textContent='--';return;}
  const occ=OCC[currentEra][name];
  const op=occ.pts(attrs);
  const ip=attrs.INT*2;
  document.getElementById('occPts').textContent=op;
  document.getElementById('intPts').textContent=ip;
  const cr=occ.credit;
  document.getElementById('crRange').textContent=cr+'%';
  const parts=cr.split('-');
  const lo=parseInt(parts[0]),hi=parseInt(parts[1]||parts[0]);
  const mid=(lo+hi)/2;
  document.getElementById('crFill').style.width=mid+'%';
  const levels=CREDIT_TABLE[currentEra];
  let label='未知';
  for(const l of levels){if(mid>=l.range[0]&&mid<=l.range[1]){label=l.label;break;}}
  document.getElementById('crLabel').textContent=label;
}

function updateCashInfo(){
  const name=document.getElementById('charOcc').value;
  if(!name){document.getElementById('cashVal').textContent='--';document.getElementById('spendVal').textContent='--';return;}
  const occ=OCC[currentEra][name];
  const cr=occ.credit;
  const parts=cr.split('-');
  const mid=(parseInt(parts[0])+parseInt(parts[1]||parts[0]))/2;
  const levels=CREDIT_TABLE[currentEra];
  let cash='--',spend='--';
  for(const l of levels){if(mid>=l.range[0]&&mid<=l.range[1]){cash=l.cash;spend=l.spend;break;}}
  document.getElementById('cashVal').textContent=cash;
  document.getElementById('spendVal').textContent=spend;
}

// =============================================
// WEAPONS & EQUIPMENT
// =============================================
function showWeapDesc(){
  const name=document.getElementById('weapSel').value;
  const box=document.getElementById('weapDesc');
  if(!name){box.classList.remove('show');return;}
  const w=WEAPONS[currentEra][name];
  let html=`<div class="dt">${name}</div>`;
  html+=`<p>${w.desc}</p>`;
  html+=`<div style="margin-top:8px;font-size:.8rem;color:var(--sec)">`;
  html+=`技能：${w.skill} | 伤害：${w.damage} | 射程：${w.range}`;
  if(w.ammo) html+=` | 弹药：${w.ammo}`;
  if(w.price) html+=` | 价格：${w.price}`;
  if(w.mal) html+=` | 故障值：${w.mal}`;
  html+=`</div>`;
  box.innerHTML=html;
  box.classList.add('show');
}

function showEqDesc(){
  const idx=document.getElementById('eqSel').value;
  const box=document.getElementById('eqDesc');
  if(idx===''){box.classList.remove('show');return;}
  const eq=EQUIPMENT[currentEra][parseInt(idx)];
  box.innerHTML=`<div class="dt">${eq.name}</div><p>${eq.desc}</p><div style="margin-top:6px;font-size:.8rem;color:var(--sec)">价格：${eq.cost}</div>`;
  box.classList.add('show');
  if(!selectedEquips.find(e=>e.name===eq.name)){
    selectedEquips.push(eq);
    renderEquips();
  }
}

function renderEquips(){
  const c=document.getElementById('selEqs');
  if(selectedEquips.length===0){c.innerHTML='<span style="font-size:.8rem;color:var(--dim)">尚未选择装备</span>';return;}
  c.innerHTML='';
  selectedEquips.forEach((eq,i)=>{
    const tag = document.createElement('span');
    tag.className='tag w';
    tag.style.cursor='pointer';
    tag.style.animationDelay=(i*50)+'ms';
    tag.textContent=`${eq.name} (${eq.cost}) x`;
    tag.title='点击移除';
    tag.onclick=()=>removeEquip(i);
    c.appendChild(tag);
  });
}

function removeEquip(i){
  selectedEquips.splice(i,1);
  renderEquips();
}

// =============================================
// RANDOM GENERATION
// =============================================
function randomAll(){
  // Name
  const gender=pick(['male','female']);
  document.getElementById('charGender').value=gender;
  const name=pick(NAMES[currentEra]?.[gender]||NAMES['1920s'][gender]);
  document.getElementById('charName').value=name;
  // Age (weighted toward 20-50)
  const ageWeights=[];
  for(let i=15;i<=90;i++){
    let w=1;
    if(i>=20&&i<=40) w=5;
    else if(i>=41&&i<=60) w=3;
    else if(i<20||i>70) w=1;
    else w=2;
    ageWeights.push({age:i,w});
  }
  const totalW=ageWeights.reduce((s,a)=>s+a.w,0);
  let r=Math.random()*totalW,chosen=25;
  for(const a of ageWeights){r-=a.w;if(r<=0){chosen=a.age;break;}}
  document.getElementById('charAge').value=chosen;
  applyAgeEffects();
  // Residence
  document.getElementById('charRes').value=pick(RESIDENCES[currentEra]||RESIDENCES['1920s']);
  document.getElementById('charBirth').value=pick(RESIDENCES[currentEra]||RESIDENCES['1920s']);
  // Appearance
  const appDescs=['面色苍白，眼神深邃','身材魁梧，面容粗犷','瘦削文雅，气质沉静','目光锐利，表情紧张','神情疲惫，发际线后退','举止优雅，衣冠楚楚','不修边幅，眼神闪烁','面带疤痕，神情阴郁'];
  document.getElementById('charApp2').value=pick(appDescs);
  // Attributes
  rollAll();
  // Occupation (random)
  const occKeys=Object.keys(OCC[currentEra]);
  document.getElementById('charOcc').value=pick(occKeys);
  showOccDesc();
  // Weapon (Random)
  const weapKeys=Object.keys(WEAPONS[currentEra]).filter(k=>k!=='无需武器');
  document.getElementById('weapSel').value=pick(weapKeys);
  showWeapDesc();
  // Equipment (random 3-5)
  selectedEquips=[];
  const eqList=[...EQUIPMENT[currentEra]];
  const numEq=3+Math.floor(Math.random()*3);
  const shuffled=eqList.sort(()=>Math.random()-.5);
  for(let i=0;i<Math.min(numEq,shuffled.length);i++) selectedEquips.push(shuffled[i]);
  renderEquips();
  // Background
  const ideologies=['科学是唯一的真理','上帝会庇佑我们','知识就是力量','人性的善良终将战胜黑暗','我们注定要对抗这些恐怖','一切都是命中注定','真相必须被揭露','无所谓信仰，只有活下去'];
  const people=['已故的母亲','年迈的父亲','在大学时的导师','多年前失踪的兄弟','未婚妻/未婚夫','在战争中并肩的战友','收养我的叔父','一位神秘的笔友'];
  const places=['阿卡姆大学的图书馆','因斯茅斯海岸的礁石','伦敦大英博物馆的密室','儿时祖母家的阁楼','波士顿港口的废弃仓库','父亲的书房','一座被遗忘的神庙','家乡的古老墓地'];
  const treasures=['父亲留下的怀表','一本写满批注的古书','一枚刻有奇异符号的戒指','一张泛黄的旧照片','一把传承三代的小刀','一封未寄出的信','一枚古老的银质十字架','一块来自远方的奇异石碑'];
  const traits=['对黑暗有病态的迷恋','说话总是引用经典','从不喝酒','夜晚无法入眠','对数字有强迫症般的执念','习惯性查看身后','对宗教符号有强烈反应','无法忍受密闭空间'];
  document.getElementById('bgI').value=pick(ideologies);
  document.getElementById('bgP').value=pick(people);
  document.getElementById('bgL').value=pick(places);
  document.getElementById('bgT').value=pick(treasures);
  document.getElementById('bgTr').value=pick(traits);
}

// =============================================
// CHARACTER SHEET GENERATION
// =============================================
function genSheet(){
  const name=document.getElementById('charName').value||'无名调查员';
  const gender=document.getElementById('charGender').value||'未定';
  const age=document.getElementById('charAge').value||'未定';
  const occ=document.getElementById('charOcc').value||'未定';
  const res=document.getElementById('charRes').value||'--';
  const birth=document.getElementById('charBirth').value||'--';
  const weap=document.getElementById('weapSel').value||'无';

  let html=`<div class="sr">`;
  html+=sf('姓名',name)+sf('性别',{male:'男',female:'女',other:'其他'}[gender]||'未定')+sf('年龄',age+'岁')+sf('时代',{['1920s']:'经典1920s',gaslight:'煤气灯1890s',modern:'现代'}[currentEra]);
  html+=`</div><div class="sr">`;
  html+=sf('职业',occ)+sf('居住地',res)+sf('出生地',birth)+sf('武器',weap);
  html+=`</div>`;

  html+=`<div style="margin:16px 0 8px;font-family:'Cinzel',serif;color:var(--gold);font-size:.9rem;letter-spacing:1px">ATTRIBUTES / 属性</div>`;
  html+=`<div class="g4" style="gap:8px">`;
  ['STR:力量','CON:体质','SIZ:体型','DEX:敏捷','APP:外貌','INT:智力','POW:意志','EDU:教育'].forEach(s=>{
    const[k,n]=s.split(':');
    const v=attrs[k]||0;
    html+=`<div class="ac" style="padding:8px"><div class="an" style="font-size:.6rem">${n} ${k}</div><div class="av" style="font-size:1.3rem">${v||'--'}</div><div class="ah" style="font-size:.65rem">${v?Math.floor(v/2)+' / '+Math.floor(v/5):''}</div></div>`;
  });
  html+=`</div>`;

  html+=`<div style="margin:12px 0 8px;font-family:'Cinzel',serif;color:var(--gold);font-size:.9rem;letter-spacing:1px">DERIVED / 衍生属性</div>`;
  html+=`<div class="dg" style="gap:8px">`;
  html+=`<div class="di hp"><div class="dl">HP</div><div class="dv" style="font-size:1.1rem">${document.getElementById('valHP').textContent}</div></div>`;
  html+=`<div class="di san"><div class="dl">SAN</div><div class="dv" style="font-size:1.1rem">${document.getElementById('valSAN').textContent}</div></div>`;
  html+=`<div class="di mp"><div class="dl">MP</div><div class="dv" style="font-size:1.1rem">${document.getElementById('valMP').textContent}</div></div>`;
  html+=`<div class="di"><div class="dl">DB</div><div class="dv" style="font-size:1.1rem">${document.getElementById('valDB').textContent}</div></div>`;
  html+=`<div class="di"><div class="dl">BUILD</div><div class="dv" style="font-size:1.1rem">${document.getElementById('valBLD').textContent}</div></div>`;
  html+=`<div class="di"><div class="dl">MOV</div><div class="dv" style="font-size:1.1rem">${document.getElementById('valMOV').textContent}</div></div>`;
  html+=`<div class="di"><div class="dl">LUCK</div><div class="dv" style="font-size:1.1rem">${attrs.LUCK||'--'}</div></div>`;
  html+=`</div>`;

  if(occ!=='未定'){
    const occData=OCC[currentEra][occ];
    html+=`<div style="margin:12px 0 8px;font-family:'Cinzel',serif;color:var(--gold);font-size:.9rem;letter-spacing:1px">SKILLS / 技能</div>`;
    html+=`<div class="tags">`;
    occData.skills.forEach(s=>{html+=`<span class="tag">${s}</span>`;});
    html+=`</div>`;
    html+=`<div class="g2" style="margin-top:8px">`;
    html+=sf('本职技能点',document.getElementById('occPts').textContent);
    html+=sf('兴趣技能点',document.getElementById('intPts').textContent);
    html+=`</div>`;
  }

  html+=`<div style="margin:12px 0 8px;font-family:'Cinzel',serif;color:var(--gold);font-size:.9rem;letter-spacing:1px">FINANCES / 财务</div>`;
  html+=`<div class="g3" style="gap:8px">`;
  html+=sf('信用评级',document.getElementById('crLabel').textContent+' ('+document.getElementById('crRange').textContent+')');
  html+=sf('现金',document.getElementById('cashVal').textContent);
  html+=sf('消费水平',document.getElementById('spendVal').textContent);
  html+=`</div>`;

  html+=`<div style="margin:12px 0 8px;font-family:'Cinzel',serif;color:var(--gold);font-size:.9rem;letter-spacing:1px">EQUIPMENT / 装备</div>`;
  if(weap!=='无'&&weap){
    const w=WEAPONS[currentEra][weap];
    html+=`<div style="margin-bottom:6px;font-size:.85rem"><strong>武器：</strong>${weap} — ${w.damage} / ${w.range}</div>`;
  }
  html+=`<div class="tags">`;
  selectedEquips.forEach(eq=>{html+=`<span class="tag">${eq.name}</span>`;});
  if(selectedEquips.length===0) html+='<span style="font-size:.8rem;color:var(--dim)">无额外装备</span>';
  html+=`</div>`;

  html+=`<div style="margin:12px 0 8px;font-family:'Cinzel',serif;color:var(--gold);font-size:.9rem;letter-spacing:1px">BACKGROUND / 背景</div>`;
  html+=`<div class="g2" style="gap:8px">`;
  html+=sf('思想与信念',document.getElementById('bgI').value||'--');
  html+=sf('重要之人',document.getElementById('bgP').value||'--');
  html+=sf('意义非凡之地',document.getElementById('bgL').value||'--');
  html+=sf('宝贵之物',document.getElementById('bgT').value||'--');
  html+=`</div>`;
  html+=sf('特质',document.getElementById('bgTr').value||'--');

  window._sheetHTML = html;
  triggerRevelation();
}

function sf(label,value){
  return `<div class="sf"><label>${label}</label><div class="sv">${value}</div></div>`;
}

// =============================================
// RESET
// =============================================
function resetAll(){
  attrs={STR:0,CON:0,SIZ:0,DEX:0,APP:0,INT:0,POW:0,EDU:0,LUCK:0};
  selectedEquips=[];
  document.getElementById('charName').value='';
  document.getElementById('charGender').value='';
  document.getElementById('charAge').value='';
  document.getElementById('charRes').value='';
  document.getElementById('charBirth').value='';
  document.getElementById('charApp2').value='';
  document.getElementById('charOcc').value='';
  document.getElementById('weapSel').value='';
  document.getElementById('eqSel').value='';
  document.getElementById('bgI').value='';
  document.getElementById('bgP').value='';
  document.getElementById('bgL').value='';
  document.getElementById('bgT').value='';
  document.getElementById('bgTr').value='';
  ['occDesc','weapDesc','eqDesc','ageEffect'].forEach(id=>document.getElementById(id).classList.remove('show'));
  document.getElementById('occSkills').innerHTML='';
  document.getElementById('occPts').textContent='--';
  document.getElementById('intPts').textContent='--';
  document.getElementById('crLabel').textContent='--';
  document.getElementById('crFill').style.width='0';
  document.getElementById('crRange').textContent='--';
  document.getElementById('cashVal').textContent='--';
  document.getElementById('spendVal').textContent='--';
  document.getElementById('valHP').textContent='--';
  document.getElementById('valSAN').textContent='--';
  document.getElementById('valMP').textContent='--';
  document.getElementById('valDB').textContent='--';
  document.getElementById('valBLD').textContent='--';
  document.getElementById('valMOV').textContent='--';
  document.getElementById('charSheet').classList.remove('show');
  renderAttrs();
  renderEquips();
}

// =============================================
// CTHULHU REVELATION ANIMATION SYSTEM
// =============================================

const WHISPER_TEXTS = [
  'Ph\'nglui mglw\'nafh...','Ia! Ia!','Tekeli-li','Cthulhu fhtagn',
  '不可名状之物','深渊凝视着你','理智在崩溃','黑暗中的低语',
  '那古老的恐惧','遗忘的真相','混沌即将降临','祂在梦中等待',
  'R\'lyeh','虚空中传来回响','扭曲的现实','永恒的沉眠'
];

let animTimers = [];

function clearAnimTimers(){
  animTimers.forEach(t=>clearTimeout(t));
  animTimers=[];
}

function triggerRevelation(){
  clearAnimTimers();
  const ov = document.getElementById('cthulhuOverlay');
  const eye = document.getElementById('coEye');
  const glitch = document.getElementById('coGlitch');
  const sanity = document.getElementById('coSanity');
  const vignette = document.getElementById('coVignette');
  const reveal = document.getElementById('coReveal');
  const close = document.getElementById('coClose');
  const whispers = document.getElementById('coWhispers');

  // Reset all
  eye.className = 'co-eye';
  glitch.className = 'co-glitch';
  glitch.innerHTML = '';
  sanity.className = 'co-sanity';
  vignette.className = 'co-vignette';
  reveal.className = 'co-reveal';
  close.className = 'co-close';
  whispers.innerHTML = '';
  document.querySelectorAll('.co-tentacle').forEach(t=>t.className='co-tentacle');

  const eyelidTop = document.getElementById('eyelidTop');
  const eyelidBot = document.getElementById('eyelidBot');
  eyelidTop.setAttribute('d','M30 150 Q150 150 270 150');
  eyelidBot.setAttribute('d','M30 150 Q150 150 270 150');

  // Phase 1: Dark screen
  ov.classList.add('active');

  // Phase 2: Eye opens
  animTimers.push(setTimeout(()=>{
    animateEyelid(eyelidTop, [
      'M30 150 Q150 150 270 150',
      'M30 145 Q150 100 270 145',
      'M30 135 Q150 55 270 135',
      'M30 120 Q150 20 270 120'
    ], 1200);
    animateEyelid(eyelidBot, [
      'M30 150 Q150 150 270 150',
      'M30 155 Q150 200 270 155',
      'M30 165 Q150 245 270 165',
      'M30 180 Q150 280 270 180'
    ], 1200);
    eye.classList.add('open');
  }, 800));

  // Phase 3: Eye glow
  animTimers.push(setTimeout(()=>{
    eye.classList.add('wide');
  }, 2200));

  // Phase 4: Glitch
  animTimers.push(setTimeout(()=>{
    glitch.classList.add('show');
    for(let i=0;i<15;i++){
      const line = document.createElement('div');
      line.className = 'g-line';
      line.style.top = Math.random()*100+'%';
      line.style.height = (1+Math.random()*4)+'px';
      line.style.animationDelay = Math.random()*0.3+'s';
      line.style.background = Math.random()>.5?'rgba(26,107,90,.2)':'rgba(192,57,43,.15)';
      glitch.appendChild(line);
    }
    for(let i=0;i<5;i++){
      const block = document.createElement('div');
      block.className = 'g-block';
      block.style.top = (Math.random()*80+10)+'%';
      block.style.animationDelay = Math.random()*0.2+'s';
      glitch.appendChild(block);
    }
  }, 2500));

  // Phase 5: Tentacles
  animTimers.push(setTimeout(()=>{
    generateTentacleSVG('coTentL1','left','bottom');
    generateTentacleSVG('coTentL2','left','top');
    generateTentacleSVG('coTentR1','right','bottom');
    generateTentacleSVG('coTentR2','right','top');
    generateTentacleSVG('coTentB1','center','bottom');
    document.querySelectorAll('.co-tentacle').forEach((t,i)=>{
      setTimeout(()=>t.classList.add('show'), i*200);
    });
  }, 2800));

  // Phase 6: Vignette & whispers
  animTimers.push(setTimeout(()=>{
    vignette.classList.add('show');
    for(let i=0;i<8;i++){
      const w = document.createElement('div');
      w.className = 'co-whisper';
      w.textContent = pick(WHISPER_TEXTS);
      w.style.left = (10+Math.random()*80)+'%';
      w.style.top = (10+Math.random()*80)+'%';
      w.style.animationDelay = (i*0.3)+'s';
      whispers.appendChild(w);
      setTimeout(()=>w.classList.add('show'), i*300);
    }
  }, 3200));

  // Phase 7: Shake
  animTimers.push(setTimeout(()=>{
    ov.querySelector('.co-bg').classList.add('co-shake');
  }, 3800));

  // Phase 8: Sanity text
  animTimers.push(setTimeout(()=>{
    const sanityTexts = ['SANITY LOST','理智崩溃','不可回头','真相显露'];
    sanity.textContent = pick(sanityTexts);
    sanity.classList.add('show');
  }, 4000));

  // Phase 9: Burst
  animTimers.push(setTimeout(()=>{
    eye.classList.add('burst');
    ov.querySelector('.co-bg').classList.add('co-shake');
    glitch.innerHTML = '';
    for(let i=0;i<30;i++){
      const line = document.createElement('div');
      line.className = 'g-line';
      line.style.top = Math.random()*100+'%';
      line.style.height = (2+Math.random()*8)+'px';
      line.style.background = Math.random()>.3?'rgba(192,57,43,.25)':'rgba(26,107,90,.2)';
      line.style.animationDuration = '0.08s';
      glitch.appendChild(line);
    }
    for(let i=0;i<10;i++){
      const block = document.createElement('div');
      block.className = 'g-block';
      block.style.top = (Math.random()*90+5)+'%';
      block.style.height = (20+Math.random()*40)+'px';
      block.style.background = Math.random()>.5?'rgba(192,57,43,.1)':'rgba(26,107,90,.08)';
      block.style.animationDuration = '0.1s';
      glitch.appendChild(block);
    }
  }, 5200));

  // Phase 10: Reveal card
  animTimers.push(setTimeout(()=>{
    glitch.className = 'co-glitch';
    sanity.className = 'co-sanity';
    vignette.className = 'co-vignette';
    document.querySelectorAll('.co-tentacle').forEach(t=>t.className='co-tentacle');
    whispers.innerHTML = '';
    ov.querySelector('.co-bg').classList.remove('co-shake');
    ov.querySelector('.co-bg').style.background = 'rgba(0,0,0,.95)';

    const card = document.getElementById('coRevealCard');
    card.innerHTML = `<div class="sht" style="margin-bottom:18px">调查员档案 / Investigator Dossier</div>${window._sheetHTML}`;
    reveal.classList.add('show');
  }, 5800));

  // Phase 11: Close button
  animTimers.push(setTimeout(()=>{
    close.classList.add('show');
  }, 6500));
}

function closeRevelation(){
  clearAnimTimers();
  const ov = document.getElementById('cthulhuOverlay');
  ov.style.transition = 'opacity .5s';
  ov.style.opacity = '0';
  setTimeout(()=>{
    ov.classList.remove('active');
    ov.style.transition = '';
    ov.style.opacity = '';
    document.getElementById('sheetC').innerHTML = window._sheetHTML;
    document.getElementById('charSheet').classList.add('show');
    document.getElementById('charSheet').scrollIntoView({behavior:'smooth'});
  }, 500);
}

function animateEyelid(el, paths, duration){
  const stepTime = duration / (paths.length - 1);
  paths.forEach((path, i) => {
    setTimeout(()=>{ el.setAttribute('d', path); }, i * stepTime);
  });
}

function generateTentacleSVG(id, side, vertPos){
  const el = document.getElementById(id);
  const w = 400, h = 600;
  const isLeft = side === 'left';
  const isRight = side === 'right';
  const isCenter = side === 'center';
  const isTop = vertPos === 'top';

  let paths = '';
  const numTentacles = 3 + Math.floor(Math.random()*3);

  for(let i=0;i<numTentacles;i++){
    const baseY = isTop ? 0 : h;
    const endY = isTop ? (100+i*80) : h-(100+i*80);
    const baseX = isLeft ? 0 : isRight ? w : w*0.3+i*60;
    const sway1 = (Math.random()*80+30) * (isLeft?1:isRight?-1:Math.random()>.5?1:-1);
    const sway2 = (Math.random()*60+20) * (isLeft?1:isRight?-1:Math.random()>.5?1:-1);

    const cp1x = baseX + sway1;
    const cp1y = isTop ? endY*0.3 : baseY-(baseY-endY)*0.3;
    const cp2x = baseX + sway2;
    const cp2y = isTop ? endY*0.7 : baseY-(baseY-endY)*0.7;
    const endX = baseX + sway2*0.5;

    const strokeW = 3+Math.random()*5;
    const opacity = 0.15+Math.random()*0.2;
    const color = Math.random()>.6 ? '#1a6b5a' : Math.random()>.4 ? '#2d5a3d' : '#6b1a1a';

    paths += `<path d="M${baseX} ${baseY} C${cp1x} ${cp1y} ${cp2x} ${cp2y} ${endX} ${endY}"
      stroke="${color}" stroke-width="${strokeW}" fill="none" opacity="${opacity}"
      stroke-linecap="round"/>`;

    const numCups = 2+Math.floor(Math.random()*3);
    for(let j=0;j<numCups;j++){
      const t = 0.3+j*0.2;
      const px = baseX + (endX-baseX)*t + sway1*t*0.5*(1-t);
      const py = baseY + (endY-baseY)*t;
      const cupR = 2+Math.random()*4;
      paths += `<circle cx="${px}" cy="${py}" r="${cupR}" fill="${color}" opacity="${opacity*0.6}"/>`;
    }

    const tipSway = (Math.random()*30-15);
    paths += `<path d="M${endX} ${endY} Q${endX+tipSway} ${endY+(isTop?15:-15)} ${endX+tipSway*1.5} ${endY+(isTop?25:-25)}"
      stroke="${color}" stroke-width="${strokeW*0.5}" fill="none" opacity="${opacity*0.8}" stroke-linecap="round"/>`;
  }

  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">${paths}</svg>`;
}
