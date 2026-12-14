function buildLaterChapters(line, narrate, storyArt) {
  const mission = caseProgress.missionLimits;
  const inset = (name, pose) => `../../立绘/${name}_透明底/${pose}`;
  const npc = name => `../../立绘/npc/小人物_透明底/${name}.png`;
  const street = 'assets/opening-street.png';
  const bank = 'assets/prologue/bank-exterior.webp';
  const office = '../../街景地图/街景地图/assets/government-interior.png';
  const dock = storyArt('warehouse-exterior');
  const warehouse = storyArt('warehouse-interior');
  const dyehouse = storyArt('dyehouse-exterior');
  const shen = 'assets/shen-huaian.png';
  const resolute = inset('沈怀安', '坚毅.png');
  const lu = inset('陆铭', '焦急.png');
  const sun = inset('孙同知', '常态.PNG');
  const sunAngry = inset('孙同知', '面色铁青.png');
  const chief = inset('赵总办', '阴沉.png');
  const tang = inset('唐买办', '面色微变.png');
  const zhou = 'assets/prologue/zhou-neutral.webp';
  const qiu = 'assets/prologue/qiu-knowing.webp';
  const qiuShaken = 'assets/prologue/qiu-shaken.webp';
  const qiuPale = 'assets/prologue/qiu-pale.webp';
  const patrol = npc('洋人巡捕');
  const police = npc('日本警察');
  const nakai = inset('中井义之助', '常态.PNG');
  const nakaiWatch = inset('中井义之助', '环顾.png');
  const nakaiCaught = inset('中井义之助', '戴手铐冷笑.png');

  const card = text => ({ mode: 'card', text, background: null, left: null, right: null });
  const cg = (slot, image) => ({ mode: 'cg', slot, background: image ? storyArt(image) : null, left: null, right: null });
  const prop = (slot, text, staging) => ({ mode: 'prop', slot, text, ...staging });
  const notice = (text, staging) => line('系统提示', text, { left: null, right: null, ...staging });
  const transfer = (route, next) => ({ route, next });
  const ending = (text, route) => ({ ...card(text), mode: 'end', ...transfer(route, '返回街景') });

  const sourceChang = [
    { background: street, beats: [
      { ...card('正午一点，南市豆市街。'), missionLimit: mission.yuanchang },
      narrate('源昌老钱庄的大门紧闭了一半，门板上挂着“今日盘库，暂停收兑通商钞票”的木牌。'),
      narrate('但钱庄后巷的侧门却半掩着，几个穿短打的跑街伙计正鬼鬼祟祟地把一摞摞钞票往里递，换走一袋袋现洋。'),
      narrate('沈怀安带着孙同知和四名佩刀衙役，没走正门，直接一脚踹开后巷侧门，堵住了正在交接的伙计。', { left: shen, right: sun }),
      narrate('沈怀安顺手抽出一沓刚收进来的钞票看了一眼——全是通商银行的真钞。', { left: shen, right: sun }),
      line('沈怀安', '“六块半大洋收一张十元真钞？”', { left: shen, right: sun }),
      line('沈怀安', '“带路，去见你们大掌柜。”', { left: shen, right: sun })
    ] },
    { background: 'assets/prologue/accounting-room.webp', left: resolute, right: qiu, beats: [
      narrate('钱庄内账房里，源昌大掌柜裘万山正指挥学徒把成箱的鹰洋往地窖里搬。见到沈怀安一身官服带着衙役闯进来，昨天还满脸堆笑的周朝奉吓得手里的算盘珠子哗啦一声掉在地上。', { left: zhou }),
      line('裘万山', '“沈大人，孙大人，这是何意？我们源昌守法经营，不知犯了衙门哪条王法？”'),
      line('孙同知', '“裘万山！全城挤兑通商银行，是不是你们源昌在背后散播谣言、勾结东洋人散放假钞？来人，先把账房给我封了！”', { left: sunAngry }),
      narrate('衙役刚要上前，裘掌柜却往太师椅上一坐，皮笑肉不笑地拱了拱手。', { left: sunAngry }),
      line('裘万山', '“孙大人，封店容易，可您得讲证据。市面上出了假票子，我们做钱庄的为了保本，挂牌拒收也是常理。”', { left: sunAngry }),
      line('裘万山', '“难不成通商银行印的纸票出了娄子，道台衙门不抓造假的贼，反倒要拿我们老实本分的商号问罪？这事要是闹到商部和钱业公所，只怕二位大人也不好交差吧？”', { left: sunAngry }),
      narrate('孙同知被顶得脸色铁青，一时语塞。', { left: sunAngry }),
      prop('yuanchang-ledger', '源昌钱庄流水草账', { acquire: ['yuan-chang'] }),
      narrate('沈怀安抬手拦住要发火的孙同知，径直走到账桌旁，翻开那本还没来得及合上的流水草账，手指点在最后两页上。'),
      line('沈怀安', '“裘掌柜，你确实没印假钞，也没那个胆子跟东洋人合伙造假。”'),
      line('沈怀安', '“但是今天一早，你派伙计在茶馆、街头散布通商银行银库亏空的谣言，前门挂牌拒收制造恐慌；同时又放钱给街面上的小兑换店，以六块半现洋的贱价，大肆收购百姓手里真正的通商钞票；”'),
      line('沈怀安', '“收完之后，再派你的跑街混进外滩的人群里，去通商银行柜台按十块足额兑回现银一进一出，每张票子你净赚三块半大洋，顺便还能抽干通商银行的银库，把抢你们钱庄生意的对手彻底挤垮。我说的可有半句冤枉你？”'),
      narrate('裘掌柜脸上的笑容彻底僵住了，后背渗出一层冷汗。', { right: qiuShaken }),
      line('裘万山', '“沈大人，买卖随行就市，别人愿意贱卖，我们愿意收，这也算犯法？”', { right: qiuShaken }),
      { mode: 'choice', slot: 'pressure-yuanchang', right: qiuShaken,
        prompt: '裘万山仗着钱业公所撑腰有恃无恐，如何一击击溃他的心理防线？',
        answers: ['以刑名房大牢威胁，立刻锁拿他回衙门上夹棍', '以彼之道还施彼身，用道台衙门存放的三十万两官银挤兑源昌！'],
        retry: '沈怀安（没有造假实据就动私刑，反而落人口实。）' },
      line('沈怀安', '“随行就市不犯法，但上海道台衙门的江海关道库，眼下还有三十万两官银存在你们源昌和南市另外三家大钱庄里。”', { right: qiuShaken }),
      narrate('沈怀安合上账册，俯身盯着裘掌柜的眼睛。', { right: qiuShaken }),
      line('沈怀安', '“我现在就可以凭手里的签票，让人回衙门开具提银公文，今天下午日落前，把三十万两官银一文不剩全提走，顺便在南市街口贴满告示，就说源昌钱庄挪用官银、账目亏空。”', { right: qiuShaken }),
      line('沈怀安', '“裘掌柜，你说那时候，门外那些红了眼的百姓是去挤通商银行，还是来拆你源昌的招牌？”', { right: qiuShaken }),
      narrate('裘掌柜脸色瞬间惨白，双腿一软，差点从椅子上滑下来。钱庄做的是十个锅八个盖的拆借生意，一旦官银突然抽走，源昌连半天都撑不住就会破产。', { right: qiuPale }),
      line('裘万山', '“沈大人饶命！我说，我全说！这把火真不是我们点起来的！我们只是顺水推舟啊！”', { right: qiuPale }),
      line('沈怀安', '“从头说，谁最先拿假钞来试的水？”', { right: qiuPale }),
      line('裘万山', '“是十六铺码头的兑票贩子，外号叫‘刘癞子’！”', { right: qiuPale }),
      line('裘万山', '“前天腊月二十九半夜，刘癞子找过我们账房，神秘兮兮地问收不收一批五折的通商银行新票，说是虹口那边的东洋客商急着脱手。周朝奉验出那票子一沾水就掉色，根本不敢收。”', { right: qiuPale }),
      line('裘万山', '“但我当时琢磨着，东洋人既然手握大批假票，节后开市肯定要往市面抛，就连夜通了另外几家钱庄的掌柜，商量着借这股东风把通商银行的行市砸穿……”', { right: qiuPale }),
      line('沈怀安', '“刘癞子现在在哪？他背后那个东洋客商是谁？”', { right: qiuPale }),
      line('裘万山', '“刘癞子平时就窝在十六铺码头西侧的恒丰旧货栈里！至于那个东洋人，刘癞子只漏过半句嘴，说是虹口熙华德路上一家快倒闭的东洋商社老板，具体叫什么他死活不肯吐口。”', { right: qiuPale }),
      notice('获得关键人物线索【兑票贩子：刘癞子】与地点【十六铺·恒丰旧货栈】', { acquire: ['liu', 'warehouse'] }),
      line('沈怀安', '“孙大人，留两名衙役盯着源昌钱庄。裘掌柜，限你半个时辰内撤掉拒收木牌，在南市挂牌按原价正常收兑通商银行真钞，将功折罪。要是下午南市还敢有人压价挤兑，我唯你是问！”', { right: qiuPale }),
      line('裘万山', '“是是是！小的这就挂牌，这就照兑！”', { right: qiuPale })
    ] },
    { background: street, left: shen, right: lu, beats: [
      narrate('沈怀安与孙同知刚跨出源昌钱庄大门，两匹快马便停在街口。译员陆铭和唐买办翻身下马，手里各自攥着一叠卷宗。'),
      line('唐买办', '“沈大人，查出来了！早上总行截获的四百三十张假钞，有七成以上是从十六铺码头和虹口一带的米铺、烟馆、洋货店流出来的，而且全是在昨天傍晚到今天清晨之间集中花出去的！”', { background: storyArt('grocery'), left: null, right: null }),
      prop('customs-record', '江海关报关单抄件', { acquire: ['customs'] }),
      line('陆铭', '“我也核对清楚了！年前腊月二十八给咱们洋务局缴栈租、混进那两张十元假钞的，是虹口熙华德路上的‘中井商社’。老板叫中井义之助，是个日本商人，去年炒棉纱亏空了十几万两，商社早就资不抵债了。”'),
      line('陆铭', '“最蹊跷的是，海关底档显示，腊月二十六那天，有一艘从日本大阪开来的‘神户丸’货轮抵沪，中井义之助名下报关提走了二十口木箱，报的名目是‘东洋信纸与石印零件’，卸货地点就在十六铺码头！”', { background: storyArt('dock'), left: null, right: null, customsCheck: true, next: '核对报关单' }),
      notice('线索拼合成功——【中井义之助（大阪走私假钞）】➔【十六铺码头卸货】➔【刘癞子分销全城】', { acquire: ['nakai'] }),
      line('沈怀安', '“中井商社、十六铺码头、刘癞子……全对上了。中井义之助从大阪运来假钞，雇了地头蛇刘癞子在开市前夜分销全城。”'),
      line('沈怀安', '“只要抓到刘癞子，拿到他跟中井义之助交接假钞的人证物证，就能直接去租界拿人！走，去恒丰旧货栈！”', transfer('warehouse', '出发'))
    ] }
  ];

  const warehouseStory = [
    { background: dock, left: shen, beats: [
      { ...card('下午两点半，十六铺码头，恒丰旧货栈。'), missionLimit: mission.warehouse },
      narrate('货栈建在黄浦江边的木桩栈桥上，四周堆满发霉的麻袋。此时货栈木门虚掩，门缝里正往外飘着一股浓烈的纸张焦糊味和煤油味。'),
      line('沈怀安', '“不对劲，进去！”'),
      cg('warehouse-crime-scene', 'warehouse-crime-scene')
    ] },
    { background: warehouse, left: resolute, right: sun, beats: [
      line('孙同知', '“是刘癞子！来晚了一步，被人灭口了！”'),
      { mode: 'investigation', slot: 'search-warehouse', prompt: '调查货栈内的可疑处。',
        answers: ['刘癞子的尸体（麻袋堆）', '燃烧的大铁盆（大厅中央）'],
        retry: '咽喉处只有一道深可见骨的致命刀口，切口极快极准，身上的血还没彻底凉透。凶手刚走不久！' },
      narrate('沈怀安没有看尸体，快步走到铁盆前，用佩刀挑出那叠还在冒火星的残纸，拍灭火苗。'),
      prop('uncut-four-note-sheet', '半烧毁的四连体五元假钞样张'),
      notice('获得核心证据【未裁开的四连体假钞印版样张】', { acquire: ['uncut-notes'] }),
      narrate('那是一张足有四开报纸大小的厚铜版纸，虽然烧掉了一半，但剩下的部分赫然印着四张连在一起、还没来得及裁开的通商银行五元钞票，边缘甚至还留着日本印刷作坊特有的十字裁切线和试色墨点。'),
      line('陆铭', '“什么人！”', { right: lu }),
      cg('fleeing-sampan', 'fleeing-sampan'),
      line('孙同知', '“混账！杀了人还敢大摇大摆地跑！怀安，人证死了，这帮东洋浪人又逃进了公共租界，这下怎么办？”'),
      line('沈怀安', '“中井义之助以为杀了刘癞子、烧了废票就能死无对证，但他太急了，反而给我们留下如此证据。”'),
      narrate('沈怀安用白帕将残钞仔细包好，收入怀中，转身大步往货栈外走去。'),
      line('沈怀安', '“唐买办，你现在立刻去外滩英国汇丰银行，找他们的洋大班。”', { right: tang }),
      line('沈怀安', '“就说通商银行和汇丰银行的钞票同出伦敦印钞厂，如今中井义之助手里还有至少二十多万假钞没抛出来，一旦通商银行倒下，上海百姓明日就会去挤兑汇丰银行！请汇丰大班出面给公共租界工部局施压，签发搜捕令！”', { right: tang }),
      line('唐买办', '“妙极！唇亡齿寒，英国人绝不会坐视不管！我这就去！”', { right: tang }),
      line('沈怀安', '“陆铭，孙大人，跟我去虹口熙华德路——趁中井义之助还没把剩下的二十箱假钞销毁，直接端了他的中井商社！”', { right: lu }),
      notice('决战目标解锁——【公共租界·虹口熙华德路·中井商社】', { missionLimit: mission.nakai, showMission: true }),
      ending('第三章 完', 'chapter-three-complete')
    ] }
  ];

  const agency = [
    { background: storyArt('nakai-shop'), beats: [
      { ...card('正月初八，下午四点。公共租界，虹口熙华德路。'), missionLimit: mission.nakai },
      narrate('商社的木板门紧闭。沈怀安、孙同知和陆铭刚带人围住门口，两名闻讯赶来的日本领事馆警察便横跨一步，按着腰间的警棍挡在台阶前。', { left: police, right: sun }),
      line('日本领事馆警察', '“此乃大日本帝国臣民之商社！没有日本领事大人的亲笔会审签票，清国官员不得入内半步！”', { left: police, right: sun }),
      line('孙同知', '“你们东洋商人在华界码头杀了人、走私假钞，铁证如山，还敢拿领事裁判权压人？来人，给我撞门！”', { left: police, right: sunAngry }),
      narrate('几名日本浪人立刻从商社二楼窗口探出头，手里握着上了膛的步枪，气氛瞬间剑拔弩张。'),
      line('沈怀安', '“孙大人，退后。”', { left: resolute, right: sunAngry }),
      narrate('沈怀安伸手按住孙同知的肩膀，目光冷静地扫过二楼窗后那道一闪而过的西装身影。', { left: resolute, right: sunAngry }),
      line('孙同知', '“怀安，难道就这么算了？等我们走完领事馆的照会公文，里面的假钞早就被他们转移干净了！”', { left: resolute, right: sunAngry }),
      line('沈怀安', '“硬闯租界日商铺子，明天日本公使就能借题发挥，反咬道台衙门劫掠外商，那时候假钞案就变成了外交大案。”', { left: resolute, right: sun }),
      { mode: 'choice', slot: 'trace-counterfeits', left: resolute, right: sun,
        prompt: '无法强闯商社，中井义之助手里还压着十几箱假钞。刘癞子已死、南市钱庄恢复平价，华界散货渠道彻底断绝。他逃回日本前，唯一能一口气把大额假钞换成真金白银的地方是哪里？',
        answers: ['连夜雇船运往各世家私下抵押', '外滩的西洋银行！他笃定洋人银行不管华界官司'],
        retry: '沈怀安（世家只认鹰洋纹银，根本不收纸钞。）' },
      line('沈怀安', '“留四个便衣盯死商社前后的旱路和水路，只盯不抓。刘癞子一死，南市钱庄又恢复了平价兑付，中井义之助在华界的散货渠道已经彻底断了。”', { left: resolute, right: sun }),
      line('沈怀安', '“他手里还压着十几箱假钞，如果不在逃回日本前换成真金白银，这趟血本就全砸在了手里。华界商铺现在见了大额通商钞票就盘查，你猜他明天一早，唯一能一口气兑走几千上万现银的地方是哪？”', { left: resolute, right: lu }),
      line('陆铭', '“外滩的西洋银行！”', { left: resolute, right: lu }),
      line('沈怀安', '“不错。他笃定洋人银行不管华界官司。走，去汇丰银行布网！”', { left: resolute, right: lu, ...transfer('hsbc', '出发') })
    ] }
  ];

  const hsbc = [
    { background: storyArt('hsbc-interior'), beats: [
      { ...card('正月初九，上午十点。外滩，英国汇丰银行。'), missionLimit: mission.hsbc },
      narrate('通商银行门外的挤兑长龙虽然比昨日有序，但依旧排到了江边。而在一墙之隔的汇丰银行二楼内室里，沈怀安与汇丰洋大班并肩站在栏杆后，目光锁定着一楼的兑付柜台。', { left: shen }),
      narrate('十点一刻，一个身穿黑色呢子大衣、头戴礼帽的日本男子提着一只厚重的皮箱走进汇丰大厅。', { right: nakai, missionLimit: mission.hsbcArrival }),
      narrate('他来到三号柜台前，打开皮箱，将整整四百张十元面额的通商银行钞票推了进去，要求全部兑换成汇丰银元或直接电汇日本长崎。', { right: nakai }),
      narrate('柜台后的英籍收银员不动声色地捻过钞票，确认全是石印假钞后，按照事先排练好的说辞，客气地用英语开口——', { right: nakai }),
      line('英籍收银员', '“先生，四千元现银数额较大，库房调拨需要总会计师签字，请您拿好这联回执，下午两点再来取银票。”', { right: nakai }),
      narrate('日本男子警惕地环视了一圈四周，见并无异样，便收好回执，提着空箱子快步走出汇丰大门，叫了一辆黄包车往北疾驰而去。', { right: nakaiWatch }),
      line('沈怀安', '“鱼咬钩了。陆铭，请工部局的英国探长带队跟上！”', { left: resolute, right: lu })
    ] },
    { background: dyehouse, left: patrol, right: nakai, beats: [
      cg('dyehouse-raid'),
      narrate('这一次，出面报案的是英国汇丰银行。租界工部局巡捕房没有半点推诿，英国探长亲自带着十余名荷枪实弹的西捕与沈怀安等人，沿着黄包车的踪迹一路尾随至苏州河支流旁的一座废弃染坊仓库！', { right: null }),
      line('英国探长', '“就是这儿，中井义之助真正的藏匿点！动手！”', { right: null })
    ] },
    { background: storyArt('seized-notes'), left: patrol, right: nakai, beats: [
      narrate('仓库内，中井义之助正指挥三名日本浪人，把十几口钉死的木箱往后门停泊的驳船上搬。见大批英国巡捕与清廷官员破门而入，几名浪人刚想拔刀反抗，巡捕房的马枪已经齐刷刷顶在了他们的脑门上！'),
      cg('dyehouse-counterfeit-chests', 'seized-notes'),
      notice('截获核心物证【二十万未拆封假钞】及【大阪印钞走私密电底稿】', { acquire: ['seized-notes'] }),
      narrate('箱盖掀开的瞬间，在场众人无不倒吸一口凉气——箱内整整齐齐码着尚未拆封的五元、十元通商银行假钞，连同旁边的十四口木箱，足足有二十余万元之巨！', { left: resolute, right: nakaiCaught }),
      narrate('而在角落的桌案上，还放着与日本大阪印刷作坊往来的密电底稿，清清楚楚记录着这批假钞共计印制三十万元、经由九州分批走私入沪的全过程。', { left: resolute, right: nakaiCaught, slot: 'osaka-telegrams', artLabel: '大阪印钞走私密电底稿', acquire: ['osaka-telegrams'] }),
      line('中井义之助', '“沈大人，好手段。不过我是大日本帝国商民，即便在租界被捕，按条约也须移交日本领事法庭审理。你们清国的律法，砍不到我的头上！”', { left: resolute, right: nakaiCaught }),
      narrate('沈怀安没有理会他的叫嚣，只是冷冷下令。', { left: resolute, right: nakaiCaught }),
      line('沈怀安', '“把所有假钞和大阪往来账册全部封存，立刻在《申报》和《字林西报》发号外，将中井商社跨国制假、二十万假钞已被悉数截获的真相，昭告全城！”', { left: resolute, right: nakaiCaught })
    ] },
    { background: bank, beats: [
      { ...card('正月十一日，礼拜日，清晨八点。外滩六号。'), missionLimit: 0 },
      narrate('按照西洋规矩，礼拜日所有银行一律休业。做空通商银行的投机客们原本指望着趁这一天休业，最后再煽动一波恐慌。'),
      narrate('然而清晨八点，中国通商银行总行的两扇铜铸大门却已经打开了。'),
      prop('special-edition-and-notices', '《申报》号外'),
      narrate('大门两侧贴出了整版的《申报》号外与道台衙门告示，将日本浪人中井义之助伪造三十万假钞已被抓获的案情公之于众；下方的《辨别伪钞四条说明》，更是连不识字的妇孺听人念一遍都能学会。'),
      cg('seventy-taels-silver'),
      narrate('紧接着，二十辆由荷枪实弹的巡捕护卫的运银马车，从汇丰银行后门鱼贯驶出，径直停在通商银行台阶前。盛宣怀以银行库金和私产作保、向汇丰紧急拆借的七十万两现银，一箱接一箱地抬进大厅，堆成了一座银山。'),
      narrate('当天，通商银行破例全天营业，随到随兑，一天之内足额兑出现银二十万两。排在后面的百姓亲眼看见银山不见少、假钞案犯又已落网，到了下午，竟有一半人嫌现银太沉，主动退出了队伍。'),
      narrate('而前几日高息借入现银、妄图靠压价收钞大发横财的几家地下投机钱庄，随着通商钞票信用瞬间回升，资金链当场断裂，在正午之前便接连关门倒闭。'),
      narrate('持续了整整五天的上海滩挤兑风暴，终于在礼拜日的日落前彻底平息。'),
      notice('主线任务【三十时辰：外滩平潮】完成', { missionLimit: null })
    ] },
    { background: office, left: chief, right: sun, beats: [
      card('一个月后，二月初十。洋务局公房。'),
      narrate('窗外下着淅淅沥沥的春雨。洋务局总办赵大人将一份从北京外务部转来的公文重重摔在桌上，脸色铁青。'),
      line('赵总办', '“驻日公使蔡大人在东京交涉了一个月，日本警察虽然查抄了大阪郊区那座印制假钞的民房，收缴了印钞机，但今天日本外务省和领事法庭给出了最终照会。”'),
      prop('japan-response', '日本外务省与领事法庭照会译文'),
      line('赵总办', '“日方称，现行《日本刑法》中，仅有伪造日本本国货币之罪，并无伪造外国银行纸币之惩治条文。故对主犯中井义之助等人‘无法可依’，不予定罪，仅作驱逐出境、无罪释放处理！”', { acquire: ['japan-note'] }),
      line('孙同知', '“岂有此理！伪造三十万假钞，在十六铺码头杀人灭口，差点搅垮整个上海滩，最后就凭一句‘无法可依’，把主犯当庭放了？！这就是他们讲的万国公法？！”', { right: sunAngry }),
      narrate('公房里一片死寂，陆铭和唐买办也憋红了脸，却说不出一句反驳的话。在这个没有关税自主权、没有司法主权的年头，一纸领事裁判权，就能让跨国金融巨盗全身而退。', { left: lu, right: tang }),
      narrate('唯有沈怀安一言不发。他拿起桌上那份日方照会看了两眼，随后平静地折好，起身朝门外走去。', { left: resolute, right: null }),
      line('沈怀安', '“孙大人，唐买办，随我去一趟通商银行后院吧。有样东西，该在今天了结。”', { left: resolute, right: sun, ...transfer('furnace', '出发') })
    ] }
  ];

  const endingStory = [
    { background: storyArt('furnace'), left: resolute, right: tang, beats: [
      narrate('外滩通商银行后院，一座两丈高的青砖化纸炉正燃着熊熊烈火。'),
      narrate('几十名银行行员推着小车，将一捆捆从市面收回的旧版通商银行钞票——不管是真是假，全部拆封，成箱地倾倒进火炉之中。火舌卷着伦敦印制的精美钞纸，化作漫天黑灰。'),
      prop('new-note-plate', '乙巳年新版通商银行钞票铜版样稿'),
      line('唐买办', '“沈大人，董事会已经按您的提议登报声明，旧版钞票无论真伪，限期全部收回销毁。中井义之助就算在东洋还藏着没运出来的假钞，从今天起也彻底变成了一堆废纸。”'),
      line('唐买办', '“这是请咱们本土名匠重新设计的乙巳年新版钞票底稿，票面正中加印了极繁复的‘招财进宝财神像’微雕暗记，东洋人的石印机器绝无可能仿制。”', { acquire: ['new-note'] }),
      line('孙同知', '“以前我总觉得，用纸片代替真金白银是奇技淫巧。经历这一遭我才算看明白，不是纸票站不住，是咱们的律法和印钞的命脉，没攥在自己手里啊。”', { right: sun }),
      line('沈怀安', '“孙大人说到了根子上。”', { right: sun }),
      narrate('沈怀安取出随身携带的羊皮记事簿。正月初七在源昌钱庄被退回的两张十元假钞，还夹在里头，留着两团暗红墨迹。', { right: null }),
      { mode: 'burn', slot: 'burn-original-notes', right: null, acquire: ['red-note'] },
      notice('已销毁【晕染红墨的十元假钞×2】', { destroy: ['red-note'] }),
      narrate('他看了最后一眼，松开手指，任由那两张引发了全城风暴的纸片被热浪卷入炉膛，瞬间化为灰烬。', { right: null }),
      cg('furnace-and-memorial'),
      narrate('沈怀安转过身，目光越过银行高耸的围墙，望向黄浦江面上往来穿梭的外国兵舰与商船，声音沉稳而清晰。', { right: null }),
      narrate('春雨渐止，江面上的汽笛声长鸣不止。'),
      narrate('化纸炉里的火光映亮了沈怀安年轻而坚毅的侧脸。一墙之外的外滩大街上，车马重新恢复了往日的川流不息，而在无人察觉的暗流深处，一场跨越数十年的近代中国货币主权之战，才刚刚拉开了序幕。', { right: null }),
      { ...ending('全剧终', 'campaign-complete'), dossierFinale: true }
    ] }
  ];

  return {
    3: { start: sourceChang, warehouse: warehouseStory },
    4: { start: agency, hsbc, furnace: endingStory },
    names: ['裘万山', '日本领事馆警察', '英籍收银员', '英国探长', '中井义之助'],
    layouts: [[sunAngry, 'sun'], [zhou, 'side'], [patrol, 'side'], [police, 'police'], [nakai, 'nakai'], [nakaiWatch, 'nakai'], [nakaiCaught, 'nakai']]
  };
}
