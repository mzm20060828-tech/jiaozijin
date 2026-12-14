const prologue = (() => {
  const route = new URLSearchParams(window.location.search);
  const chapter = /^[0-4]$/.test(route.get('chapter') ?? '') ? Number(route.get('chapter')) : 0;
  const launchStory = route.has('chapter') && /^[0-4]$/.test(route.get('chapter'));
  const replay = route.get('replay') === '1';
  const isChapterOne = route.get('chapter') === '1';
  const isChapterTwo = route.get('chapter') === '2';
  const fromBank = isChapterOne && route.get('from') === 'bank';
  const mapPage = '../../街景地图/街景地图/index.html';
  const homePage = 'index.html';
  const bankMap = `${mapPage}?route=bank`;
  const chapterOneComplete = `${mapPage}?route=chapter-one-complete`;
  const chapterTwoComplete = `${mapPage}?route=chapter-two-complete`;
  const art = name => 'assets/prologue/' + name + '.webp';
  const storyArt = name => `assets/story/${name}.webp`;
  const propImages = {
    'banknote-stack': ['banknote-stack'],
    'ink-smear': ['ink-smear'],
    'inspect-red-note': ['red-note', 'red-note'],
    'wrapped-silver': ['wrapped-silver'],
    'government-badge': ['government-badge'],
    'case-warrant': ['warrant'],
    'urgent-telegram-and-warrant': ['telegram', 'warrant'],
    'counterfeit-comparison': ['red-note', 'red-note'],
    'yuanchang-ledger': ['yuanchang-ledger'],
    'customs-record': ['customs-record'],
    'uncut-four-note-sheet': ['uncut-notes'],
    'osaka-telegrams': ['osaka-telegrams'],
    'special-edition-and-notices': ['special-edition'],
    'new-note-plate': ['new-note']
  };
  const street = 'assets/opening-street.png';
  const moneyShop = art('money-shop');
  const accountingRoom = art('accounting-room');
  const shen = 'assets/shen-huaian.png';
  const shenFrowning = art('shen-frowning');
  const shenThinking = art('shen-thinking');
  const zhouCounting = art('zhou-counting');
  const zhouNeutral = art('zhou-neutral');
  const qiuSmiling = art('qiu-smiling');
  const qiuKnowing = art('qiu-knowing');

  const line = (speaker, text, staging) => ({ speaker, text, ...staging });
  const narrate = (text, staging) => line('旁白', text, staging);
  const think = (text, staging) => line('沈怀安', `（${text}）`, staging);
  const characterNames = new Set(['沈怀安', '周朝奉', '钱庄大掌柜', '年轻书办', '陆铭', '洋务局总办', '孙同知', '唐买办', '英国巡捕官', '兑换店掌柜', '短衫力夫', '赵总办', '美德伦']);

  const scenes = [
    {
      beats: [{ mode: 'card', text: '光绪二十九年，正月初七，上海。' }]
    },
    {
      background: street,
      beats: [
        narrate('青石板路上还残留着除夕爆竹的红纸碎屑，被早春阴冷的潮气一浸，死死粘在鞋底。'),
        narrate('今天是商号开市的日子，街面上鞭炮声此起彼伏，硝烟味混着黄浦江吹来的咸腥江风，呛得人鼻腔发紧。')
      ]
    },
    {
      background: moneyShop, left: shen, right: art('zhou-smiling'),
      beats: [
        narrate('源昌钱庄的乌木高柜台后，算盘珠子拨得噼啪作响。管事的周朝奉戴着一副黄铜圆框老花镜，一见来人，连忙哈着腰迎上前。'),
        line('周朝奉', '“沈大人，大年初七您亲自跑一趟，折煞小的了。来人，快给大人上刚泡好的雨前龙井！”'),
        { mode: 'prop', slot: 'banknote-stack', text: '一叠中国通商银行十元券' },
        line('周朝奉', '“还是老规矩，通商银行的十元券，十张，给您兑一百块成色最足的墨西哥鹰洋？”'),
        line('沈怀安', '“烦劳周先生了。挑声音脆的，下午还要送去城厢老宅。”'),
        line('周朝奉', '“您放心，源昌的信誉在南市是一等一的！”'),
        // 周朝奉转身走到柜台内侧的亮窗下。那里顶上开着天窗，光线最足，是钱庄验看银色和票据的专座。
        { mode: 'cg', slot: 'window-counter', background: storyArt('window-counter'), left: null, right: null }
      ]
    },
    {
      background: accountingRoom, right: zhouCounting,
      beats: [
        narrate('老头儿习惯性地捏起第一张钞票，迎着光看了看纸张纹理，指腹在伦敦凹版印刷特有的凹凸墨线上摩挲了一下，随手放进竹匾里。一张，两张，三张……'),
        think('……嗯？声音不对。'),
        narrate('周朝奉捻钞票的枯瘦手指突然顿住了。'),
        narrate('他把老花镜往下拉了拉，眉头拧成了一个川字，将那张钞票凑到鼻尖闻了闻，又侧过身，对着天窗射下的冷光反复比对票面上方的双龙和圆印。', { next: '开始验钞' }),
        { mode: 'minigame', slot: 'zhou-checks-banknote' },
        // 手指在纸面上用力搓动的摩擦。
        { mode: 'cg', slot: 'rub-paper', background: null, right: null },
        narrate('片刻后，周朝奉做了一个让人略感意外的动作。'),
        narrate('他伸出右手食指，在自己舌尖上轻轻蘸了一点唾沫，按在钞票右侧的朱红印纹上。'),
        // 干瘪的指腹上沾着一抹刺眼的暗红色油墨，钞票边缘微微起了毛边。
        { mode: 'detail', slot: 'ink-smear', artLabel: '周朝奉的指腹沾上暗红色油墨' },
        narrate('柜台后的空气瞬间凝固了。旁边两个打着算盘的年轻学徒停下了手，探头探脑地往这边瞥了一眼，又被周朝奉严厉的眼神瞪了回去。', { right: zhouNeutral }),
        narrate('周朝奉没有声张，不动声色地把剩下三张钞票一一验过，又从其中挑出一张，同样用沾湿的指腹一抹,又是一道浑浊的红痕。')
      ]
    },
    {
      background: moneyShop, left: shenFrowning, right: zhouNeutral,
      beats: [
        narrate('老朝奉捧着那叠钞票走回外柜，先将八张真钞恭敬地推到沈怀安手边，随后用两根手指夹着那两张掉色的十元券，轻轻放在柜面上。', { left: shen }),
        line('周朝奉', '“沈大人，这八十块鹰洋我这就让人给您包好。只是这两张……小的眼拙，实在不敢收。”', { left: shen }),
        line('沈怀安', '“周先生，这是何意？通商银行的票子，直接从英国伦敦印好运回来的，还能有假不成？”'),
        line('周朝奉', '“大人息怒，您是洋务局的贵人，自然不会拿假票子来消遣小的。”'),
        line('周朝奉', '“可您瞧瞧这纸,纸肉发松，油墨发死，一沾唾沫星子就化。这分明是有人用东洋传过来的石印机器，拿普通铜版纸仿出来的‘潮票’。”'),
        line('检视证物', '请点击调查柜面上的【掉色的十元假钞】', {
          slot: 'inspect-red-note', artLabel: '两张晕染红墨的十元假钞', clickOnly: true
        }),
        think('入手的一瞬间，我心里便信了七分。常年批阅洋务公文，我对欧洲进口纸张的质感再熟悉不过，手里这张票子确实手感截然不同。', { left: shenThinking }),
        think('……真是荒谬。', { left: shenThinking }),
        think('这叠钞票是我除夕前从衙门支取的公费结余，中间只经过了洋务局账房和一个跑腿书办的手。', { left: shenThinking }),
        think('堂堂大清洋务重臣盛宣怀督办的银行，发出来的钞票竟然被人掺了连唾沫都经不住的假货，还偏偏落在了我这个洋务局官员的钱夹里。', { left: shenThinking }),
        think('若是在这大庭广众之下争执起来，传出去我沈怀安拿着假钞换银子，不仅颜面扫地，只怕还要惹来一身腥臊。', { left: shenThinking })
      ]
    },
    {
      background: moneyShop, left: shen, right: qiuSmiling,
      beats: [
        { mode: 'prop', slot: 'wrapped-silver', text: '八卷用红纸封好的鹰洋' },
        line('钱庄大掌柜', '“沈大人，开市大吉。依我看，这两张票子八成是底下人办差时，不小心被外头的奸商给掉包了。”'),
        line('钱庄大掌柜', '“不瞒您说，昨儿个傍晚打十六铺码头那边过来几个东洋客商，手里头也夹着几张这种掉色的五元券，被我们同行给退回去了。”'),
        line('钱庄大掌柜', '“大人，咱们自家人说句掏心窝子的话——外滩那位盛宫保搞的这个新式银行，看着洋气，终究是张薄纸。英国人印的纸再精贵，哪有这实打实的白银让人踏实？”', { right: qiuKnowing }),
        line('钱庄大掌柜', '“您手里要是还有通商银行的存票，趁早换成咱们老钱庄的庄票，或者直接换成现银存进地窖里。这风声要是传开了，那张纸还能不能当十块大洋使，可就两说了。”', { right: qiuKnowing }),
        think('传统钱庄向来把抢生意的通商银行视作眼中钉。他这番话，既有提醒的善意，也藏着几分看新派洋务笑话的幸灾乐祸。', { left: shenThinking, right: qiuKnowing }),
        line('沈怀安', '“多谢掌柜提醒，想来是底下书办不察，回头我自会料理。”', { right: qiuKnowing }),
        line('系统提示', '失去【碎银×2】\n获得【百元鹰洋封包】\n获得关键证物【晕染红墨的十元假钞×2】', {
          acquire: ['red-note']
        }),
        narrate('沈怀安面上不动声色，只当自己开年撞了晦气。他从袖袋里摸出两块零散的碎银补足了差价，凑齐一百块鹰洋让随从拎上，随后将那两张假钞对折，随手塞进了随身的羊皮记事簿夹层里。')
      ]
    },
    {
      background: street,
      beats: [
        narrate('走出源昌钱庄时，豆市街上的阳光依旧惨白。沈怀安回头看了一眼钱庄高悬的金字招牌。'),
        narrate('大概是哪个不长眼的毛贼印了点粗劣假钞，恰巧被我倒霉撞上了而已……回去让账房查一查那跑腿的书办便是。'),
        narrate('他只觉得这是一桩令人啼笑皆非的市井小插曲，却全然没有留意到——'),
        narrate('就在源昌钱庄斜对面的茶楼二层，以及街尾另外两家大钱庄门口，几个身穿短打的钱业公所跑街伙计，正神色匆匆地交头接耳。'),
        narrate('而在三里外的外滩六号，一场足以吞没整个上海滩的滔天海啸，已经在暗处悄然聚起了第一道浪头。', { background: art('bank-exterior') }),
        { mode: 'end', text: '序章 完', background: null, route: 'prologue-complete' }
      ]
    }
  ];

  const clerk = '../../立绘/npc/小人物_透明底/洋务局跑腿.png';
  const lu = '../../立绘/陆铭_透明底/焦急.png';
  const chief = '../../立绘/赵总办_透明底/命令.png';
  const sun = '../../立绘/孙同知_透明底/常态.PNG';
  const sunAngry = '../../立绘/孙同知_透明底/嫌恶.png';
  const tang = '../../立绘/唐买办_透明底/流汗惊恐.png';
  const officer = '../../立绘/npc/小人物_透明底/洋人巡捕.png';
  const exchangeOwner = '../../立绘/npc/小人物_透明底/市侩小钱庄老板.png';
  const chiefDark = '../../立绘/赵总办_透明底/阴沉.png';
  const shenWithHorn = '../../立绘/沈怀安_透明底/喇叭.png';
  const shenResolute = '../../立绘/沈怀安_透明底/坚毅.png';
  const tangConcerned = '../../立绘/唐买办_透明底/面色微变.png';
  const mederenSmoking = '../../立绘/美德伦_透明底/抽雪茄.png';
  const mederen = '../../立绘/美德伦_透明底/常态.PNG';
  const portraitLayouts = new Map([
    [lu, 'lu'], [chief, 'chief'], [chiefDark, 'chief'], [sun, 'sun'], [sunAngry, 'sun'],
    [mederen, 'mederen'], [mederenSmoking, 'mederen'], [tang, 'tang'], [tangConcerned, 'tang']
  ]);
  const chapterOneOpening = [
    { beats: [{ mode: 'card', text: '光绪二十九年，正月初八。上午九点。' }] },
    {
      background: '../../街景地图/街景地图/assets/government-interior.png',
      beats: [
        narrate('上海道台衙门洋务局的公房里一片安逸。昨天刚开印，大半官员还在互相拱手拜晚年，差役们慢吞吞地擦拭着桌案，没人真正开始办差。'),
        narrate('沈怀安坐在靠窗的书案后，把昨日经手公费的年轻书办叫到跟前', { left: shen }),
        line('沈怀安', '“除夕前支取的那笔公费，从哪家兑来的？”', { left: shen }),
        line('年轻书办', '“大人明鉴！这笔钱是年前二十八，虹口那边几家东洋商社缴清码头栈租时交上来的，当时账房先生验过数目就直接封进了公文袋，小的连封条都没敢拆啊！”', { left: shen, right: clerk }),
        line('系统提示', '线索更新——假钞来源指向【虹口东洋商社】', { left: shen, right: clerk, acquire: ['hongkou-rent'] }),
        line('沈怀安', '“东洋商社？”', { left: shen, right: clerk }),
        narrate('沈怀安刚想追问那几家商社的名号，房门却被猛地撞开。负责与公共租界工部局联络的译员陆铭满头大汗地闯了进来，连官帽歪了都顾不上扶，径直冲向主位上的洋务局总办。', { left: shen, right: lu }),
        line('陆铭', '“大人！出大事了！刚才租界中央巡捕房打来急电，外滩六号……中国通商银行总行被人围死了！”', { left: chief, right: lu }),
        narrate('公房里的说笑声戛然而止，所有官员都停下了手里的动作。总办猛地站起身。', { left: chief, right: lu }),
        line('洋务局总办', '“怎么回事？大年初八，谁敢去盛宫保的银行闹事？”', { left: chief, right: lu }),
        line('陆铭', '“不是一伙人，是全城的百姓和商铺伙计！”', { left: chief, right: lu }),
        line('陆铭', '“从早上十点开始，几千人涌进外滩要拿钞票兑现银，把马路堵得水泄不通，连洋人的电车和马车都瘫了。巡捕房的洋巡捕长刚刚放了狠话，要是咱们华界衙门半个时辰内不派人过去稳住局面，他们就要动用消防水龙和马队强行清场了！”', { left: chief, right: lu }),
        narrate('总办脸色瞬间煞白。通商银行是督办铁路大臣盛宣怀的心血，真要在门口闹出洋巡捕踩死华民的命案，上海道台衙门上下谁也担待不起。', { left: shen, right: chief }),
        narrate('总办一眼扫向人群中最懂洋务和金融规矩的沈怀安。', { left: shen, right: chief }),
        line('洋务局总办', '“怀安！你立刻带人跟陆铭去外滩！另外，把刑名房的孙同知也叫上，先弄清楚到底出了什么乱子，务必稳住巡捕房！”', { left: shen, right: chief }),
        line('沈怀安', '“卑职领命！”', { left: shen, right: chief, next: '出发', map: bankMap })
      ]
    }
  ];

  const rumors = [
    ['路人甲', '“听说了吗？通商银行的洋大班卷着几百万两白银，连夜坐英国轮船跑了！”'],
    ['路人乙', '“什么呀！是银行根本没钱，盛宫保自己找东洋人印了假票子，骗咱们上海百姓的血汗钱！”'],
    ['茶馆跑堂', '“千真万确！今早我亲眼看见苏州河里捞起一具尸首，就是因为钞票作废跳河的掌柜！”']
  ];
  const chapterOneJourney = [
    {
      background: street,
      beats: [
        narrate('不到一刻钟，沈怀安、陆铭与五十多岁的刑名同知孙大人乘马车冲出衙门。然而马车刚驶入连接华界与租界的棋盘街，就彻底寸步难行了。', { left: shen, right: lu }),
        { mode: 'cg', slot: 'cash-only-sign', background: storyArt('cash-only-sign') },
        narrate('原本正常营业的街面此刻像一锅煮沸的滚水，处处透着躁乱。街边十几家绸缎庄、米行、南北货栈的伙计正慌慌张张地往门板上挂白木水牌。'),
        narrate('三人跳下马车，逆着慌乱的人流往外滩方向疾走。沿途的景象让沈怀安的心一点点沉了下去。', { left: shen, right: sun }),
        { mode: 'cg', slot: 'exchange-crowd', background: storyArt('exchange-crowd') },
        line('兑换店掌柜', '“通商银行的假票子满天飞了！十元票本店只当七块大洋收！五元票只给三块半！过了正午，再降一成！”', { right: exchangeOwner }),
        line('短衫力夫', '“凭什么扣三成贴水！昨天还是足额兑的！”', { right: exchangeOwner }),
        line('兑换店掌柜', '“爱换不换！外滩总行的银库都让人搬空了，再晚一步，你手里那张纸连擦屁股都嫌硬！”', { right: exchangeOwner }),
        narrate('谣言在拥挤的街道上像瘟疫一样裂变。走过两条街口，传闻已经彻底变了味——'),
        ...rumors.map((_, i) => ({ mode: 'rumor', rumors: rumors.slice(0, i + 1) })),
        line('孙同知', '“荒唐！简直是妖言惑众！”', { left: shen, right: sunAngry }),
        line('孙同知', '“我早就说过，放着老祖宗传下来的真金白银不用，非要学洋人印什么劳什子纸票。一张破纸能当十两银子？\n现在可好，一点火星子就烧成塌天大祸，全是洋务新政自己招来的孽障！”', { left: shen, right: sunAngry }),
        narrate('沈怀安没有接孙同知的话。他的目光穿过混乱的人群，注意到街角几家大型老钱庄的伙计正混在人堆里，既不挤兑也不劝阻，反而冷眼旁观，时不时和身边起哄的地痞交换一个眼神。', { left: shen, right: sun }),
        line('钱庄大掌柜', '“这风声要是传开了，那张纸还能不能当十块大洋使，可就两说了……”', { background: moneyShop, right: qiuKnowing, flashback: true }),
        think('昨日源昌钱庄大掌柜那句话，绝非随口一提……这场风波，背后有人在推波助澜。', { left: shenThinking })
      ]
    },
    {
      background: art('bank-exterior'),
      beats: [
        { mode: 'cg', slot: 'bank-run-crowd', background: storyArt('bank-run-crowd') },
        narrate('正午十二点，三人终于挤到了外滩。眼前的中国通商银行总行大楼，已经彻底变成了一座被狂潮围困的孤岛。'),
        narrate('黑压压的人群从银行大门口一直漫延到黄浦江边的防波堤上，至少有数千人之多。几十名裹着红头巾的印度巡捕手持木棍，死死抵住随时可能冲破防线的人墙。'),
        narrate('旁边停着两辆租界工部局的消防车，碗口粗的帆布水龙已经接好了江水龙头。'),
        line('唐买办', '“都别挤！通商银行大公无私，现银充足，随到随兑——！”'),
        narrate('二楼露台上，身穿西装的华籍副买办唐先生正拿着铁皮喇叭嘶声力竭地喊话，可他的声音一落进下方狂躁的人海，连个水花都没溅起来。'),
        line('？？', '“银行关门不兑了！大家快往里冲啊！”'),
        narrate('前排的百姓受了惊吓，发疯似地往前猛撞，一名印度巡捕被撞翻在地！旁边的英国巡捕官脸色铁青，猛地拔出左轮手枪朝天鸣了一枪，另一只手已经高高举起，示意消防车开水阀！'),
        {
          mode: 'choice', right: officer, seconds: 5,
          prompt: '英国巡捕官即将下令开启高压水龙，如何阻止？',
          answers: ['亮明官威，以道台衙门名义强令其退下', '亮出腰牌，直接用英文痛陈踩踏暴动的后果']
        },
        narrate('巡捕官冷笑不理，陆铭急忙替你用英文陈说利害，勉强拖住对方。', { left: lu, right: officer, afterChoice: 'a' }),
        { mode: 'prop', slot: 'government-badge', text: '上海道台衙门洋务局腰牌', left: shen, right: officer },
        line('沈怀安', '“慢着！”', { left: shen, right: officer }),
        narrate('沈怀安一把推开挡路的差役，带着陆铭快步冲到马前，亮出道台衙门的腰牌', { left: shen, right: officer }),
        line('沈怀安', '“我是上海道台衙门洋务局官员！不准开水龙！这几千人一旦被高压水柱冲倒，踩踏死伤算谁的账？租界工部局担得起全城暴动的后果吗！”', { left: shen, right: officer }),
        line('英国巡捕官', '“沈先生，我的职责是维持租界治安！再过十分钟，如果银行还不能让这群疯子安静下来，我就只能用我的方式清空这条街！”', { left: shen, right: officer }),
        narrate('就在这时，银行侧门开了一条缝，刚才在露台上喊话的唐买办在几个护卫的掩护下狼狈地钻了出来，像抓住了救命稻草一样扑过来。', { left: shen, right: tang }),
        line('唐买办', '“沈大人！孙大人！你们可算来了！今天早上才开门一个时辰，柜台上就收进来好几百张五元、十元的假票！”', { left: shen, right: tang }),
        line('唐买办', '“我们行员依规矩盖了‘伪票’戳子拒付，结果外头立刻有人带头哄抢，说我们银行赖账！现在连拿着真票的储户也疯了，全都要提现银！”', { left: shen, right: tang }),
        line('孙同知', '“你们库房里到底还有多少现银？”', { left: sun, right: tang }),
        narrate('唐买办嘴唇哆嗦了一下，凑近两人，用只有他们能听见的声音绝望地说道——', { left: sun, right: tang }),
        line('唐买办', '“上海总行账面上的现银……照这个兑法，最多只能撑过明天下午。”', { left: sun, right: tang }),
        line('唐买办', '“盛宫保刚从北京发来急电，命令我们绝不能停兑，哪怕把牙齿咬碎也得顶住！同时严令道台衙门立刻跟银行联手，把这个散播假钞、煽动挤兑的幕后黑手挖出来！”', { left: shen, right: tang }),
        narrate('周围的人群还在疯狂地涌动，一声声“还我血汗钱”的嘶吼震得人耳膜生疼。留给他们的时间，只剩下不到三十个时辰。'),
        line('系统提示', '主线任务开启——【三十时辰：外滩平潮】', { missionLimit: caseProgress.missionLimits.accepted, showMission: true }),
        { mode: 'end', text: '第一章 完', background: null, next: '返回街景', map: chapterOneComplete }
      ]
    }
  ];

  const chapterTwo = [
    {
      background: art('bank-exterior'),
      beats: [
        think('昨天在源昌钱庄，我以为那两张掉色的十元券只是自己撞上的晦气；可此刻看着眼前数千名状若疯魔的百姓，背后人阴谋可想而知。', { left: shenThinking }),
        think('从年前东洋商社缴进衙门的税银抵票，再到今天清晨全城商铺整齐划一地挂牌拒收……', { left: shenThinking }),
        line('英国巡捕官', '“时间到。水龙准备——！”', { right: officer }),
        line('沈怀安', '“慢！”', { left: shen, right: tang }),
        narrate('沈怀安一步跨上银行石阶，一把夺过唐买办手里的铁皮喇叭，转头对唐买办厉声喝道——', { left: shenWithHorn, right: tang }),
        line('沈怀安', '“不想今天外滩死人，立刻让人从底楼银库抬十口装满现银的木箱出来，就在大门口当众撬开！再把正门关上一半，留一道侧门，每次放二十个人进去兑现！”', { left: shenWithHorn, right: tang }),
        line('唐买办', '“对、对！见着真银子，人心就定了！我这就去办！”', { left: shenWithHorn, right: tang }),
        { mode: 'cg', slot: 'silver-chests', background: null },
        narrate('不到五分钟，二十几个银行护卫喊着号子，将十口沉甸甸的铁皮木箱抬上石阶，当众撬开箱盖。白花花的银锭和成卷的墨西哥鹰洋在正午的阳光下晃得人眼花。', { left: shenWithHorn }),
        line('沈怀安', '“通商银行现银就在门口！每次进二十人，凭票足额兑付！谁敢在门外起哄推搡，巡捕房立刻按抢劫银库拿人！”', { left: shenWithHorn }),
        narrate('前排的百姓伸长脖子看见了实打实的白银，哭喊和冲撞的势头顿时缓了一半，原本混乱的人潮开始自发往侧门排起长龙。'),
        narrate('英国巡捕官见状，冷哼一声，挥手让消防车放下了水龙。', { right: officer }),
        narrate('就在这时，一辆挂着上海道台衙门绿呢官轿标识的马车从外滩北侧疾驰而来，在警戒线外急停。洋务局总办赵大人掀帘下车，脸色阴沉得能滴出水来，径直朝沈怀安招手。', { left: shen, right: chiefDark }),
        line('赵总办', '“怀安、孙同知，还有唐买办，跟我上楼！”', { left: shen, right: chiefDark })
      ]
    },
    {
      background: storyArt('bank-boardroom'), left: chiefDark, right: tang,
      beats: [
        narrate('厚重的橡木大门一关，将楼下的喧嚣隔绝在外。长条会议桌旁，通商银行聘请的英籍洋大班美德伦正焦躁地抽着雪茄，桌上摊着几摞刚刚从柜台收缴上来的五元、十元假钞。', { left: mederenSmoking, missionLimit: caseProgress.missionLimits.briefing }),
        { mode: 'prop', slot: 'urgent-telegram-and-warrant', text: '北京加急电报与上海道台衙门火漆签票' },
        narrate('赵总办刚一落座，便从袖中抽出一封加急电报和一纸道台衙门的签票，重重拍在桌面上。'),
        line('赵总办', '“盛宫保半个时辰前从北京发来的亲笔急电，上海道台袁大人已经下了死命令。”'),
        line('赵总办', '“第一，不管付出多大代价，通商银行绝不能停兑。盛宫保已经电令银行董事会，哪怕拿库里的金条甚至他盛家的私产做抵押，今晚也要向英国汇丰银行拆借七十万两现银救急，后天礼拜日照常开门兑付！”'),
        narrate('唐买办长舒了一口气，抬手擦了擦额头的冷汗。'),
        line('赵总办', '“先别急着松气！”'),
        line('赵总办', '“汇丰的银子借来也是填无底洞！袁道台严令，即刻起由洋务局、刑名房、租界巡捕房华捕处及通商银行四方成立专案，由沈怀安主理，孙同知、陆铭、唐买办协理。”'),
        line('赵总办', '“限你们在时限内查清这批假钞的来路与背后煽动挤兑的主谋！要是到时候还平不下这股妖风，导致总行断流破产，在座诸位头上的顶戴花翎，一个也别想保！”')
      ]
    },
    {
      background: storyArt('bank-boardroom'), left: shen, right: sun,
      beats: [
        line('孙同知', '“总办大人，依下官看，这案子并不复杂。既然市面有人造谣哄抬贴水，我今天下午就带衙役把南市那几家趁火打劫的小兑换店封了，抓几个带头闹事的掌柜和流氓游街示众，杀鸡儆猴，风声自然就下去了。”', { left: chiefDark }),
        line('沈怀安', '“封店抓人，只会坐实通商银行心虚！”'),
        narrate('沈怀安直接打断了孙同知的话。他走到会议桌前，拿起一张今天柜台收上来的十元假钞。'),
        {
          mode: 'evidence', slot: 'compare-counterfeits',
          prompt: '请在证物栏中选择要与【柜台收缴假钞】进行比对的物品。', evidence: '晕染红墨的十元假钞'
        },
        {
          mode: 'choice', slot: 'counterfeit-motive',
          prompt: '两批假钞同样粗劣掉色。造假者为何要在开市这两天，把如此容易识破的假钞大量塞进银行柜台？',
          answers: ['为了趁开市账目繁忙，浑水摸鱼套取现银', '根本不是为了花销，而是故意让银行当众拒付！'],
          retry: '沈怀安（连钱庄学徒都能一眼看穿，如何浑水摸鱼？）'
        },
        { mode: 'prop', slot: 'counterfeit-comparison', text: '并排摊开的假钞', left: shenResolute, right: tangConcerned }
      ]
    },
    {
      background: storyArt('bank-boardroom'), left: shenResolute, right: tangConcerned,
      beats: [
        line('沈怀安', '“诸位请看。这批假钞纸质松散，油墨一沾湿气就掉色，连普通钱庄的学徒一眼都能看穿。”'),
        line('沈怀安', '“我倒想问问，如果造假之人的目的是拿假钞去买货换银子，为什么要印得如此粗劣？又为什么偏偏选在正月初七、初八商号开市这两天，把成百上千张假钞一股脑塞进银行柜台？”'),
        line('唐买办', '“沈大人的意思是……”'),
        line('沈怀安', '“造假的人，从一开始就没指望这批假钞能瞒天过海。”'),
        line('沈怀安', '“他们就是故意让银行行员当场验出假钞、盖上‘伪票’戳子！只要有一个储户在柜台前被拒付，混在人群里的暗桩立刻就能借题发挥，把‘市面上有假钞’煽动成‘通商银行要倒闭’！”', { acquire: ['credit-attack'] }),
        line('沈怀安', '“这批假钞不是用来花销的，是用来砸碎通商银行信用的锤子！”'),
        narrate('会议室里的几人同时倒吸了一口凉气。一直沉默抽烟的洋大班美德伦听完陆铭的低声翻译，也掐灭了雪茄，眼神凝重地看向沈怀安。', { left: mederen, right: lu }),
        line('唐买办', '“可我们银行内部账目干净，绝无半点纰漏，这定是外头的奸人眼红我们通商银行的生意……”'),
        line('沈怀安', '“银行内部干不干净，查过才知道。但我手里这两张假钞，却不是今天从外滩收上来的。”'),
        line('沈怀安', '“这两张，是腊月二十八那天，虹口几家东洋商社向洋务局缴纳码头栈租时混进来的。”'),
        line('沈怀安', '“而昨天正月初七，全城还没闹起来的时候，我去南市源昌老钱庄兑银子，钱庄大掌柜就已经知道十六铺码头有东洋客商在散播这种掉色的五元、十元假票，甚至还劝我尽早把通商银行的票子脱手。”'),
        line('孙同知', '“你是说，东洋人和南市的老钱庄勾结在了一起？”', { right: sun }),
        line('沈怀安', '“东洋人造假运假，老钱庄借机拒收、压价挤兑，两边是早有预谋还是顺水推舟，现在下结论还太早。”', { right: sun }),
        line('系统提示', '获得关键权限道具【道台衙门专案签票】', {
          right: null, acquire: ['case-warrant'], slot: 'case-warrant', artLabel: '已获得 · 道台衙门专案签票',
          showAcquisition: true
        }),
        narrate('沈怀安直起身，将桌上那纸道台衙门的签票收进怀里，转身看向三人，瞬间进入了主理查案的节奏。', { right: null }),
        line('沈怀安', '“只有三天时间，我们兵分三路。”', { right: null }),
        line('沈怀安', '“唐买办，你立刻调出今天早上所有被查出假钞的储户登记底单，我要知道这些假钞是从哪几个街区、哪几家商铺流出来的；”'),
        line('唐买办', '“是！我这就去办！”'),
        line('沈怀安', '“陆铭，你回巡捕房查清年前腊月二十五到今天，所有从东洋抵沪的商船报关单，重点核查虹口那几家缴纳栈租的东洋商社底细；”', { right: lu }),
        line('陆铭', '“明白！”', { right: lu }),
        line('沈怀安', '“至于孙大人，劳烦您随我走一趟南市——会一会那位未卜先知的源昌钱庄大掌柜！”', { right: sun }),
        line('系统提示', '下一站目标解锁——【南市·豆市街·源昌老钱庄】', { left: null, right: null, missionLimit: caseProgress.missionLimits.yuanchang, showMission: true }),
        { mode: 'end', text: '第二章 完', background: null, left: null, right: null, next: '返回街景', map: chapterTwoComplete }
      ]
    }
  ];

  const chapterOne = fromBank ? chapterOneJourney : chapterOneOpening;
  const later = buildLaterChapters(line, narrate, storyArt);
  for (const name of later.names) characterNames.add(name);
  for (const [source, layout] of later.layouts) portraitLayouts.set(source, layout);
  const portraitCharacters = new Map([
    [shen, '沈怀安'], [shenFrowning, '沈怀安'], [shenThinking, '沈怀安'],
    [zhouCounting, '周朝奉'], [zhouNeutral, '周朝奉'], [art('zhou-smiling'), '周朝奉'],
    [qiuSmiling, '裘万山'], [qiuKnowing, '裘万山'], [art('qiu-shaken'), '裘万山'], [art('qiu-pale'), '裘万山'],
    [clerk, '年轻书办'], [officer, '英国巡捕官'], [exchangeOwner, '兑换店掌柜'],
    ['../../立绘/npc/小人物_透明底/日本警察.png', '日本领事馆警察']
  ]);
  const speakerAliases = new Map([
    ['钱庄大掌柜', '裘万山'], ['洋务局总办', '赵总办'], ['英国探长', '英国巡捕官']
  ]);
  const segment = fromBank ? 'bank' : (Object.hasOwn(later[chapter] ?? {}, route.get('from')) && route.get('from') !== 'start' ? route.get('from') : null);
  const story = later[chapter]?.[segment || 'start'] ?? [scenes, chapterOne, chapterTwo][chapter];
  let missionLimit = chapter === 2 ? caseProgress.missionLimits.chapterTwo : null;
  const beats = story.flatMap(({ beats, ...staging }) => beats.map(beat => {
    if (Object.hasOwn(beat, 'missionLimit')) missionLimit = beat.missionLimit;
    return { ...staging, ...beat, missionLimit };
  }));
  // Keep the original beat numbers so existing saves still open at the right point.
  const missingArt = new Set();
  beats.forEach((beat, at) => {
    if ((beat.mode === 'cg' && !beat.background) ||
        ((beat.mode === 'prop' || beat.mode === 'detail') && !propImages[beat.slot]?.length)) missingArt.add(at);
  });

  function skipMissingArt(at, direction = 1) {
    while (missingArt.has(at)) at += direction;
    return at;
  }

  const firstBeat = skipMissingArt(0);
  const lastBeat = skipMissingArt(beats.length - 1, -1);
  const scene = document.querySelector('.opening-scene');
  const stage = scene.querySelector('.opening-scene-art');
  const background = scene.querySelector('.opening-scene-image');
  const outgoingBackground = scene.querySelector('.opening-scene-outgoing');
  const left = scene.querySelector('.opening-portrait-left');
  const right = scene.querySelector('.opening-portrait-right');
  const intertitle = scene.querySelector('.opening-intertitle');
  const dialogue = scene.querySelector('.opening-dialogue-panel');
  const nameplate = scene.querySelector('.opening-dialogue-name');
  const name = nameplate.querySelector('.opening-speaker');
  const text = scene.querySelector('.opening-dialogue-text');
  const dialogueAnnouncement = scene.querySelector('.opening-dialogue-announcement');
  const typingSound = new Audio('assets/story/dialogue-keystroke.wav?v=mechanical-key');
  typingSound.volume = .52;
  const typingSoundInterval = 225;
  const prop = scene.querySelector('.opening-prop');
  const propArt = prop.querySelector('.opening-prop-art');
  const propLabel = scene.querySelector('#opening-prop-label');
  const examination = scene.querySelector('.counterfeit-examination');
  const examinationNote = examination.querySelector('.counterfeit-closeup');
  const examinationFinding = examination.querySelector('.counterfeit-finding');
  const examinationContinue = examination.querySelector('.counterfeit-continue');
  const rumorOverlay = scene.querySelector('.opening-rumors');
  const choice = scene.querySelector('.opening-choice');
  const choicePrompt = choice.querySelector('#opening-choice-prompt');
  const choiceClock = choice.querySelector('.opening-choice-clock');
  const choiceButtonA = choice.querySelector('[data-answer="a"]');
  const choiceButtonB = choice.querySelector('[data-answer="b"]');
  const choiceFeedback = choice.querySelector('.opening-choice-feedback');
  const burn = scene.querySelector('.opening-burn');
  const burnSlip = burn.querySelector('.burn-slip');
  const burnTarget = burn.querySelector('.burn-target');
  const burnPrompt = burn.querySelector('#burn-prompt');
  const burnAudio = burn.querySelector('.burn-audio');
  const archiveLink = scene.querySelector('.opening-scene-archive');
  const archivePage = archiveLink.href;
  const deposit = scene.querySelector('.opening-deposit');
  const depositFrame = deposit.querySelector('iframe');
  const depositSound = new Audio('assets/story/archive-paper-open.wav?v=recorded-page-turn');
  depositSound.volume = .65;
  let pendingDeposit = [];
  const minigame = scene.querySelector('.opening-inspection');
  const finale = scene.querySelector('.opening-finale');
  const reducedFinaleMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const next = scene.querySelector('.opening-scene-next');
  const clickOnlyModes = new Set(['minigame', 'choice', 'evidence', 'investigation', 'burn']);
  const historyButton = scene.querySelector('.opening-scene-history');
  const historyDialog = document.querySelector('#opening-history');
  const historyList = historyDialog.querySelector('.opening-history-lines');
  const replayHistory = [];
  let index = 0;
  let choiceTimer = 0;
  let choiceDeadline = 0;
  let lastWheelStep = null;
  let historyOpenedAt = null;
  let leaving = false;
  let dialogueSource = '';
  let dialoguePages = [];
  let dialoguePage = 0;
  let typingTimer = null;
  let revealedLetters = 0;
  let nextTypingSoundAt = 0;
  let burnDrag = null;
  let burnSequence = null;
  let finaleTitle = null;
  let finishBurnAudio;
  const backgrounds = new Map();
  let backgroundRequest;
  let backgroundFade;

  function showImage(element, source) {
    if (source && element.getAttribute('src') !== source) element.src = source;
    element.hidden = !source;
  }

  function highlightSpeaker(beat, mode) {
    const character = source => source && (portraitCharacters.get(source) ??
      source.match(/\/([^/]+)_透明底\/[^/]+$/)?.[1]);
    const speaker = mode === 'dialogue' ? speakerAliases.get(beat.speaker) ?? beat.speaker : null;
    const leftSpeaks = Boolean(speaker && speaker === character(beat.left));
    const rightSpeaks = Boolean(speaker && speaker === character(beat.right));
    stage.dataset.speaking = leftSpeaks !== rightSpeaks ? (leftSpeaks ? 'left' : 'right') : '';
  }

  function preloadBackground(source) {
    if (backgrounds.has(source)) return backgrounds.get(source);
    const image = new Image();
    image.src = source;
    const asset = { image, decoded: null };
    asset.ready = image.decode().then(() => asset.decoded = true, () => asset.decoded = false);
    backgrounds.set(source, asset);
    return asset;
  }

  function setBackground(source, memory = false, isCG = false) {
    source ??= null;
    memory = Boolean(memory);
    if (backgroundRequest?.source === source && backgroundRequest.memory === memory && backgroundRequest.isCG === isCG) return;
    const request = { source, memory, isCG };
    backgroundRequest = request;

    function present(ready) {
      if (backgroundRequest !== request) return;
      const nextSource = ready ? source : null;
      const activeSource = background.hidden ? null : background.getAttribute('src');
      if (activeSource === nextSource && background.classList.contains('is-memory') === memory &&
          background.classList.contains('is-cg') === isCG) return;
      // A quick click through an empty CG can reuse the frame that's still fading out.
      const visible = background.hidden ? outgoingBackground : background;
      const previous = visible.hidden ? null : visible.getAttribute('src');
      const wasMemory = visible.classList.contains('is-memory');
      const wasCG = visible.classList.contains('is-cg');
      const previousOpacity = previous ? Number(getComputedStyle(visible).opacity) : 0;
      backgroundFade?.cancel();
      showImage(outgoingBackground, previous);
      outgoingBackground.classList.toggle('is-memory', wasMemory);
      outgoingBackground.classList.toggle('is-cg', wasCG);
      showImage(background, nextSource);
      background.classList.toggle('is-memory', memory);
      background.classList.toggle('is-cg', isCG);
      if (!previous && !nextSource) return;

      const animation = previous
        ? sceneMotion.fade(outgoingBackground, previousOpacity, 0, 520, 'forwards')
        : sceneMotion.fade(background, 0, 1, 520);
      backgroundFade = animation;
      animation.finished.then(() => {
        if (backgroundFade !== animation) return;
        outgoingBackground.hidden = true;
        animation.cancel();
        backgroundFade = null;
      }, () => {});
    }

    if (!source) {
      present(false);
      return;
    }
    const asset = preloadBackground(source);
    if (asset.decoded !== null) present(asset.decoded);
    else asset.ready.then(present);
  }

  function clearBackground() {
    backgroundRequest = null;
    backgroundFade?.cancel();
    backgroundFade = null;
    background.hidden = outgoingBackground.hidden = true;
  }

  function showMinigame(game) {
    if (game && game !== minigame.dataset.game) {
      minigame.title = game === 'customs' ? '报关单对账' : '验钞小游戏';
      minigame.dataset.game = game;
      minigame.src = game === 'customs' ? 'customs-check.html?v=light-stroke' : '../../验钞/index.html?v=inspection-layout#prologue';
    }
    if (!game && !minigame.hidden) {
      minigame.removeAttribute('src');
      delete minigame.dataset.game;
    }
    minigame.hidden = !game;
  }

  function showFinale(show) {
    if (show && !stage.dataset.finale) {
      stage.dataset.finale = 'dossier';
      finale.src = 'finale.html';
      finale.hidden = false;
    } else if (!show && stage.dataset.finale) {
      finaleTitle?.cancel();
      finaleTitle = null;
      finale.hidden = true;
      finale.removeAttribute('src');
      delete stage.dataset.finale;
    }
  }

  function resolveChoice(answer) {
    if (!scene.open || leaving || choice.hidden) return;
    const beat = beats[index];
    if (beat.mode === 'evidence' && answer !== 'b') return;
    const picked = beat.seconds && performance.now() >= choiceDeadline ? 'a' : answer;
    if (picked === 'a' && beat.retry) {
      choiceFeedback.textContent = beat.retry;
      return;
    }
    const target = skipMissingArt(index + 1);
    const branch = beats[target].afterChoice;
    moveTo(target + (branch && branch !== picked ? 1 : 0));
  }

  function showChoice(beat) {
    window.clearInterval(choiceTimer);
    choice.hidden = !['choice', 'evidence', 'investigation'].includes(beat?.mode);
    if (choice.hidden) return;
    const evidence = beat.mode === 'evidence';
    const letters = beat.mode === 'choice';
    choicePrompt.textContent = beat.prompt;
    choiceFeedback.textContent = '';
    choiceButtonA.hidden = evidence;
    choiceButtonA.textContent = evidence ? '' : (letters ? `A　${beat.answers[0]}` : beat.answers[0]);
    choiceButtonB.textContent = evidence ? `出示【${beat.evidence}】` : (letters ? `B　${beat.answers[1]}` : beat.answers[1]);
    choiceClock.hidden = !beat.seconds;
    if (beat.seconds) {
      choiceClock.textContent = `${beat.seconds} 秒`;
      choiceDeadline = performance.now() + beat.seconds * 1000;
      choiceTimer = window.setInterval(() => {
        if (historyOpenedAt !== null) return;
        const seconds = Math.ceil((choiceDeadline - performance.now()) / 1000);
        if (seconds <= 0) resolveChoice('a');
        else if (choiceClock.textContent !== `${seconds} 秒`) choiceClock.textContent = `${seconds} 秒`;
      }, 100);
    }
  }

  function showRumors(lines) {
    rumorOverlay.hidden = !lines;
    if (!lines) return;
    rumorOverlay.replaceChildren(...lines.map(([speaker, quote]) => {
      const paragraph = document.createElement('p');
      const name = document.createElement('strong');
      name.textContent = speaker;
      paragraph.append(name, quote);
      return paragraph;
    }));
  }

  function showProp(beat, mode) {
    const images = propImages[beat.slot] ?? [];
    const inline = mode === 'dialogue' && images.length > 0;
    prop.hidden = images.length === 0;
    prop.classList.toggle('is-inline', inline);
    prop.classList.toggle('is-acquisition', Boolean(beat.showAcquisition));
    propLabel.textContent = mode === 'prop' ? beat.text : beat.showAcquisition ? beat.artLabel : '';
    propArt.replaceChildren(...images.map((file, index) => {
      const image = new Image();
      image.src = storyArt(file);
      image.alt = index === 0 ? beat.artLabel ?? '' : '';
      image.draggable = false;
      if (beat.slot !== 'inspect-red-note') return image;
      const button = document.createElement('button');
      button.className = 'counterfeit-note-trigger';
      button.type = 'button';
      button.setAttribute('aria-label', index === 0 ? '检视左边的假钞' : '检视右边的假钞');
      image.alt = '';
      button.append(image);
      button.addEventListener('click', () => inspectCounterfeit(button));
      return button;
    }));
  }

  function showDeposit(ids) {
    const url = new URL(archivePage);
    url.searchParams.set('origin', 'deposit');
    for (const id of ids) url.searchParams.append('deposit', id);
    if (replay) url.searchParams.set('replay', '1');
    deposit.dataset.phase = 'waiting';
    depositFrame.src = url;
    deposit.hidden = false;
  }

  depositFrame.addEventListener('load', () => {
    if (deposit.hidden || deposit.dataset.phase !== 'waiting') return;
    deposit.dataset.phase = 'open';
    deposit.focus({ preventScroll: true });
    depositSound.currentTime = 0;
    depositSound.play().catch(() => {});
    depositFrame.inert = false;
    depositFrame.contentWindow.postMessage({ type: 'archive-deposit-reveal' }, '*');
  });

  function closeDeposit() {
    if (deposit.hidden) return;
    depositSound.pause();
    deposit.hidden = true;
    delete deposit.dataset.phase;
    depositFrame.inert = true;
    depositFrame.removeAttribute('src');
  }

  function finishDeposit() {
    pendingDeposit = [];
    closeDeposit();
    advance();
  }

  function closeExamination() {
    if (examination.hidden) return;
    examination.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    examination.hidden = true;
    delete examination.dataset.phase;
    examinationContinue.hidden = examinationFinding.hidden = true;
    prop.inert = false;
  }

  function inspectCounterfeit(button) {
    if (!examination.hidden || leaving) return;
    finishDialogueTyping();
    const origin = button.getBoundingClientRect();
    examination.dataset.phase = 'rubbing';
    examination.hidden = false;
    prop.inert = true;
    examination.focus({ preventScroll: true });
    caseProgress.playAcquisitionSound();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const destination = examinationNote.getBoundingClientRect();
      const dx = origin.left + origin.width / 2 - (destination.left + destination.width / 2);
      const dy = origin.top + origin.height / 2 - (destination.top + destination.height / 2);
      const scale = origin.width / destination.width;
      examinationNote.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(${button.previousElementSibling ? 5 : -7}deg)` },
        { transform: 'none' }
      ], { duration: 490, easing: 'cubic-bezier(.18,.75,.28,1)' });
    }
    Promise.all(examination.getAnimations({ subtree: true }).map(animation => animation.finished)).then(() => {
      examination.dataset.phase = 'revealed';
      examinationContinue.hidden = examinationFinding.hidden = false;
      examinationContinue.focus({ preventScroll: true });
    }, () => {});
  }

  examinationContinue.addEventListener('click', advance);

  function updateNext() {
    const beat = beats[index];
    const mode = beat.mode ?? 'dialogue';
    const nextLabel = pendingDeposit.length ? '打开档案袋' : beat.next ?? (mode === 'end' ? '进入地图' : '');
    const moreDialogue = mode === 'dialogue' && dialoguePage + 1 < dialoguePages.length;
    const finishedBurn = mode === 'burn' && currentBurnNote() === 'destroyed';
    const needsButton = mode !== 'dialogue' || nextLabel || requiresClick();
    next.hidden = (beat.slot === 'inspect-red-note' && !moreDialogue) ||
      (beat.dossierFinale && stage.dataset.finale !== 'complete') ||
      (!moreDialogue && !finishedBurn && (clickOnlyModes.has(mode) || !needsButton));
    next.textContent = next.hidden ? '' : moreDialogue ? '下一段' : nextLabel || '继续';
  }

  function layoutDialogue(source, reset = false) {
    const offset = reset ? 0 : dialoguePages[dialoguePage]?.offset ?? 0;
    const revealedThrough = reset ? 0 : offset + revealedLetters;
    dialogueSource = source;
    dialoguePage = 0;
    dialoguePages = [];
    dialogue.classList.remove('is-paginated');
    updateNext();
    text.textContent = source;
    if (text.clientHeight > 0 && text.scrollHeight > text.clientHeight) {
      dialogue.classList.add('is-paginated');
      const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
      const linesPerPage = Math.max(1, Math.floor(text.clientHeight / lineHeight));
      let remaining = source;
      let start = 0;
      while (remaining) {
        text.textContent = remaining;
        const letters = Array.from(remaining);
        if (text.scrollHeight > text.clientHeight) {
          // Measure the actual line breaks so that punctuation and explicit newlines stay in order.
          const range = document.createRange();
          const node = text.firstChild;
          let firstLine;
          let end = 0;
          for (const letter of letters) {
            range.setStart(node, end);
            range.setEnd(node, end + letter.length);
            const rect = range.getClientRects()[0];
            if (rect) {
              firstLine ??= rect.top;
              if (rect.top - firstLine >= (linesPerPage - .5) * lineHeight && end > 0) break;
            }
            end += letter.length;
          }
          if (end < remaining.length) {
            dialoguePages.push({ value: remaining.slice(0, end).trimEnd(), offset: start });
            const rest = remaining.slice(end).trimStart();
            start += remaining.length - rest.length;
            remaining = rest;
            continue;
          }
        }
        dialoguePages.push({ value: remaining, offset: start });
        break;
      }
      for (const [page, entry] of dialoguePages.entries()) {
        if (entry.offset <= offset) dialoguePage = page;
      }
    } else {
      dialoguePages.push({ value: source, offset: 0 });
    }
    showDialoguePage(dialoguePage, revealedThrough - dialoguePages[dialoguePage].offset, reset);
  }

  function stopDialogueTyping() {
    clearTimeout(typingTimer);
    typingTimer = null;
  }

  function stopTypingSound() {
    typingSound.pause();
  }

  function finishDialogueTyping() {
    if (typingTimer === null) return false;
    stopDialogueTyping();
    stopTypingSound();
    const page = dialoguePages[dialoguePage].value;
    revealedLetters = page.length;
    text.textContent = page;
    return true;
  }

  function playKeystroke() {
    if (document.hidden || navigator.userActivation?.hasBeenActive === false) return;
    const now = performance.now();
    if (now < nextTypingSoundAt) return;
    nextTypingSoundAt = now + typingSoundInterval;
    typingSound.currentTime = 0;
    typingSound.play().catch(() => {});
  }

  function showDialoguePage(page, alreadyRevealed = 0, announce = true) {
    stopDialogueTyping();
    dialoguePage = page;
    const value = dialoguePages[page]?.value ?? '';
    revealedLetters = Math.max(0, Math.min(alreadyRevealed, value.length));
    text.textContent = value.slice(0, revealedLetters);
    if (announce) dialogueAnnouncement.textContent = `${beats[index].speaker}：${value}`;
    text.scrollTop = 0;
    updateNext();
    const remaining = Array.from(value.slice(revealedLetters));
    let letter = 0;
    function typeNext() {
      const character = remaining[letter++];
      revealedLetters += character.length;
      text.textContent += character;
      const voiced = /[\p{L}\p{N}]/u.test(character);
      if (voiced) playKeystroke();
      const delay = voiced ? 88 : /[，。！？、；：…,.!?]/u.test(character) ? 155 : 40;
      typingTimer = letter < remaining.length ? setTimeout(typeNext, delay) : null;
    }
    if (remaining.length) typingTimer = setTimeout(typeNext, 40);
  }

  function currentBurnNote() {
    return replay ? 'carried' : caseProgress.furnaceNote();
  }

  function showBurn(active) {
    if (active && burnSequence) return;
    resetBurnDrag();
    burn.hidden = !active;
    archiveLink.href = archivePage;
    archiveLink.removeAttribute('aria-describedby');
    const state = active ? currentBurnNote() : undefined;
    archiveLink.hidden = replay;
    archiveLink.classList.toggle('game-button--breathing', state === 'held');
    burnSlip.hidden = state !== 'carried';
    burnTarget.disabled = state !== 'carried';
    if (!active) return;
    burnPrompt.textContent = state === 'carried' ? '把两张假钞拖进炉口。'
      : state === 'destroyed' ? '这两张假钞已经销毁。'
      : '打开档案袋，取出晕染红墨的两张十元假钞。';
    if (state === 'held') archiveLink.setAttribute('aria-describedby', 'burn-prompt');
  }

  function render(acquired = [], enteringSavedPosition = false) {
    closeDeposit();
    closeExamination();
    stopDialogueTyping();
    stopTypingSound();
    const beat = beats[index];
    const mode = beat.mode ?? 'dialogue';
    pendingDeposit = mode === 'burn' ? [] : (replay || enteringSavedPosition ? beat.acquire ?? [] : acquired);
    const previousProp = prop.hidden ? null : stage.dataset.slot;
    stage.dataset.mode = mode;
    stage.dataset.slot = beat.slot ?? '';
    stage.dataset.leftPortrait = portraitLayouts.get(beat.left) ?? '';
    stage.dataset.rightPortrait = portraitLayouts.get(beat.right) ?? '';
    stage.classList.toggle('is-flashback', Boolean(beat.flashback));
    const isMinigame = mode === 'minigame';
    setBackground(isMinigame ? null : beat.background, beat.flashback, mode === 'cg');
    showImage(left, isMinigame ? null : beat.left);
    showImage(right, isMinigame ? null : beat.right);
    highlightSpeaker(beat, mode);
    showFinale(beat.dossierFinale);
    intertitle.hidden = beat.dossierFinale ? stage.dataset.finale === 'dossier' : mode !== 'card' && mode !== 'end';
    intertitle.textContent = mode === 'card' || mode === 'end' ? beat.text : '';

    dialogue.hidden = mode !== 'dialogue';
    dialoguePages = [];
    dialoguePage = 0;
    if (!dialogue.hidden) {
      const narration = beat.speaker === '旁白';
      name.textContent = beat.speaker;
      nameplate.classList.toggle('is-narration', narration);
      name.classList.toggle('visually-hidden', narration);
      name.classList.toggle('is-character', characterNames.has(beat.speaker));
      const seconds = beat.showMission ? (replay ? beat.missionLimit : caseProgress.missionSeconds()) : null;
      layoutDialogue(dialogueContent(beat, seconds), true);
    }

    showProp(beat, mode);
    if (!prop.hidden && previousProp !== beat.slot && !acquired.length && beat.slot !== 'inspect-red-note') {
      caseProgress.playAcquisitionSound();
    }
    showMinigame(isMinigame ? 'inspection' : null);
    showRumors(beat.rumors);
    showChoice(beat);
    showBurn(mode === 'burn');
    updateNext();
  }

  function focusBeat() {
    let control = next.hidden ? stage : next;
    if (!finale.hidden) control = finale;
    else if (!minigame.hidden) control = minigame;
    else if (!burn.hidden && next.hidden) control = burnSlip.hidden ? archiveLink : burnSlip;
    else if (!choice.hidden) control = choiceButtonA.hidden ? choiceButtonB : choiceButtonA;
    else if (next.hidden && !prop.hidden) control = propArt.querySelector('.counterfeit-note-trigger') ?? control;
    control.focus({ preventScroll: true });
  }

  function updateMissionNotice(seconds) {
    const beat = beats[index];
    if (!beat.showMission) return;
    const source = dialogueContent(beat, seconds);
    if (source !== dialogueSource) layoutDialogue(source);
  }

  function dialogueContent(beat, seconds) {
    return seconds === null ? beat.text : `外滩平潮 · ${caseProgress.formatMission(seconds)}\n${beat.text}`;
  }

  function requiresClick() {
    const nextBeat = beats[skipMissingArt(index + 1)];
    return pendingDeposit.length > 0 || beats[index].clickOnly || beats[index].customsCheck ||
      nextBeat?.dossierFinale || clickOnlyModes.has(nextBeat?.mode);
  }

  function storyCheckpoint() {
    const checkpoint = { type: 'story', chapter, segment, beat: index };
    if (beats[index].mode === 'burn') checkpoint.action = beats[index].slot;
    return checkpoint;
  }

  function moveTo(target) {
    if (replay) replayHistory.push(index);
    index = skipMissingArt(target);
    const acquired = replay ? [] : caseProgress.record(storyCheckpoint(), beats[index]);
    render(acquired);
    focusBeat();
  }

  function retreat() {
    if (!scene.open || historyDialog.open || leaving || burnSequence || !examination.hidden || !deposit.hidden) return;
    if (minigame.dataset.game === 'customs') {
      showMinigame(false);
      focusBeat();
      return;
    }
    if (dialoguePage > 0) {
      const previous = dialoguePage - 1;
      stopTypingSound();
      showDialoguePage(previous, dialoguePages[previous].value.length);
      focusBeat();
      return;
    }
    if (index === firstBeat) return;
    do {
      // Without a recorded path, return to the choice rather than assuming a branch.
      const previous = skipMissingArt(index - 1, -1);
      const fallback = beats[previous]?.afterChoice ? skipMissingArt(previous - 1, -1) : Math.max(firstBeat, previous);
      index = replay ? replayHistory.pop() ?? fallback
        : caseProgress.rewindStory(storyCheckpoint(), fallback, at => beats[at].missionLimit);
    } while (missingArt.has(index));
    if (!replay && beats[index].mode === 'burn') caseProgress.record(storyCheckpoint());
    render();
    focusBeat();
  }

  function stepWithWheel(direction) {
    const now = performance.now();
    if (lastWheelStep?.direction === direction && now - lastWheelStep.at < 120) return;
    lastWheelStep = { direction, at: now };
    if (direction < 0) retreat();
    else if (typingTimer !== null || dialoguePage + 1 < dialoguePages.length || !requiresClick()) advance();
  }

  function openHistory() {
    if (leaving || historyDialog.open) return;
    finishDialogueTyping();
    const visited = replay ? replayHistory : (caseProgress.read().active.storyHistory ?? []).map(entry => entry.beat);
    // Older saves only know the current position. Include the earlier main path without unseen choice text.
    const earlier = beats.slice(0, visited[0] ?? index).filter(beat => !beat.afterChoice);
    const entries = [...earlier, ...visited.map(at => beats[at]), beats[index]];
    const lines = document.createDocumentFragment();
    for (const beat of entries) {
      if (!beat?.text || !['dialogue', 'card', 'end'].includes(beat.mode ?? 'dialogue')) continue;
      const item = document.createElement('li');
      if (beat.speaker) {
        const speaker = document.createElement('strong');
        speaker.textContent = beat.speaker;
        item.append(speaker);
      } else {
        item.className = 'opening-history-heading';
      }
      const line = document.createElement('p');
      line.textContent = beat.text;
      item.append(line);
      lines.append(item);
    }
    historyList.replaceChildren(lines);
    historyOpenedAt = performance.now();
    historyDialog.showModal();
    historyList.scrollTop = historyList.scrollHeight;
  }

  historyButton.addEventListener('click', openHistory);
  historyDialog.addEventListener('close', () => {
    if (historyOpenedAt !== null && !choice.hidden && beats[index].seconds) {
      choiceDeadline += performance.now() - historyOpenedAt;
    }
    historyOpenedAt = null;
  });

  function leave(destination, replace = false) {
    leaving = true;
    closeDeposit();
    closeExamination();
    stopDialogueTyping();
    stopTypingSound();
    stopBurnSequence();
    window.clearInterval(choiceTimer);
    sceneMotion.navigate(stage, destination, replace);
  }

  function advance() {
    if (historyDialog.open || leaving || !deposit.hidden) return;
    if (minigame.dataset.game === 'customs') return;
    if (!examination.hidden) {
      if (examination.dataset.phase === 'revealed') moveTo(index + 1);
      return;
    }
    if (finishDialogueTyping()) return;
    if (dialoguePage + 1 < dialoguePages.length) {
      showDialoguePage(dialoguePage + 1);
      focusBeat();
      return;
    }
    if (clickOnlyModes.has(beats[index].mode)) return;
    const beat = beats[index];
    if (beat.slot === 'inspect-red-note') return;
    if (pendingDeposit.length) {
      showDeposit(pendingDeposit);
      return;
    }
    if (beat.dossierFinale && stage.dataset.finale !== 'complete') return;
    if (beat.customsCheck) {
      showMinigame('customs');
      focusBeat();
      return;
    }
    const destinationRoute = beat.route || (beat.map && new URL(beat.map, window.location.href).searchParams.get('route'));
    if (destinationRoute) {
      if (replay) {
        const nextSegment = caseProgress.routes[destinationRoute];
        const destination = nextSegment?.chapter === chapter
          ? caseProgress.destination({ type: 'story', ...nextSegment }, homePage, mapPage, true)
          : homePage;
        leave(destination, true);
        return;
      }
      if (beat.mode === 'end') caseProgress.complete(chapter);
      const checkpoint = { type: 'map', route: destinationRoute };
      caseProgress.record(checkpoint);
      leave(caseProgress.destination(checkpoint, homePage, mapPage), true);
      return;
    }
    if (index === lastBeat) {
      if (isChapterOne || isChapterTwo) scene.close();
      else leave(mapPage);
      return;
    }
    moveTo(index + 1);
  }

  for (const element of [background, left, right]) {
    element.addEventListener('error', () => { element.hidden = true; });
  }
  next.addEventListener('click', () => {
    if (!burn.hidden && currentBurnNote() === 'destroyed') moveTo(index + 1);
    else advance();
  });
  function stopBurnSequence() {
    if (!burnSequence) return;
    burnSequence.cancel();
    burnSequence = null;
    finishBurnAudio?.();
    burnAudio.pause();
    burnSlip.classList.remove('is-burning');
  }

  function burnNote() {
    if (leaving || burnSequence || burn.hidden || currentBurnNote() !== 'carried') return;
    const released = burnSlip.getBoundingClientRect();
    resetBurnDrag();
    const slip = burnSlip.getBoundingClientRect();
    const opening = burnTarget.getBoundingClientRect();
    const startX = released.left - slip.left;
    const startY = released.top - slip.top;
    const endX = opening.left + opening.width / 2 - slip.left - slip.width / 2;
    const endY = opening.top + opening.height / 2 - slip.top - slip.height * .45;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    burnSlip.classList.add('is-burning');
    burnTarget.disabled = true;
    burnPrompt.textContent = '假钞正在炉中燃烧。';
    const sequence = burnSlip.animate([
      { transform: `translate(${startX}px, ${startY}px)`, opacity: 1 },
      { transform: `translate(${endX}px, ${endY}px) scale(${reduced ? .5 : .7})`, opacity: 1, offset: reduced ? .06 : .32 },
      { transform: `translate(${endX}px, ${endY}px) scale(.05)`, opacity: 0 },
    ], { duration: 2050, easing: 'ease-in-out', fill: 'forwards' });
    burnSequence = sequence;
    burnAudio.currentTime = 0;
    const audioFinished = new Promise(resolve => {
      const listeners = new AbortController();
      finishBurnAudio = () => {
        if (listeners.signal.aborted) return;
        listeners.abort();
        window.clearTimeout(audioTimeout);
        finishBurnAudio = undefined;
        resolve();
      };
      const audioTimeout = window.setTimeout(finishBurnAudio, 4000);
      const options = { signal: listeners.signal };
      burnAudio.addEventListener('ended', finishBurnAudio, options);
      burnAudio.addEventListener('error', finishBurnAudio, options);
      burnAudio.play().catch(finishBurnAudio);
    });
    Promise.all([sequence.finished, audioFinished]).then(() => {
      if (burnSequence !== sequence) return;
      stopBurnSequence();
      moveTo(index + 1);
    }, () => {});
  }

  function resetBurnDrag() {
    if (burnDrag && burnSlip.hasPointerCapture(burnDrag.id)) burnSlip.releasePointerCapture(burnDrag.id);
    burnDrag = null;
    burnSlip.style.removeProperty('translate');
    burnSlip.classList.remove('is-dragging');
    burnTarget.classList.remove('is-over');
  }

  function overFurnace(event) {
    const opening = burnTarget.getBoundingClientRect();
    return event.clientX >= opening.left && event.clientX <= opening.right &&
      event.clientY >= opening.top && event.clientY <= opening.bottom;
  }

  burnSlip.addEventListener('pointerdown', event => {
    if (burnDrag || burnSequence || event.button !== 0) return;
    burnDrag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    burnSlip.setPointerCapture(event.pointerId);
    burnSlip.classList.add('is-dragging');
  });
  burnSlip.addEventListener('pointermove', event => {
    if (burnDrag?.id !== event.pointerId) return;
    burnSlip.style.translate = `${event.clientX - burnDrag.x}px ${event.clientY - burnDrag.y}px`;
    burnTarget.classList.toggle('is-over', overFurnace(event));
  });
  burnSlip.addEventListener('pointerup', event => {
    if (burnDrag?.id !== event.pointerId) return;
    if (overFurnace(event)) burnNote();
    else resetBurnDrag();
  });
  burnSlip.addEventListener('lostpointercapture', event => {
    if (burnDrag?.id === event.pointerId) resetBurnDrag();
  });
  burnSlip.addEventListener('click', event => { if (event.detail === 0) burnTarget.focus(); });
  burnTarget.addEventListener('click', event => { if (event.detail === 0) burnNote(); });
  minigame.addEventListener('load', () => {
    if (!minigame.hidden) sceneMotion.fade(minigame, 0, 1, 240);
  });
  choice.addEventListener('click', event => {
    const answer = event.target.closest('button[data-answer]')?.dataset.answer;
    if (answer) resolveChoice(answer);
  });
  scene.addEventListener('click', event => {
    if (!event.defaultPrevented && !event.target.closest('button, form, a')) advance();
  });
  scene.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const direction = Math.sign(event.deltaY);
    if (text.contains(event.target)) {
      const canScroll = direction < 0
        ? text.scrollTop > 0
        : text.scrollTop + text.clientHeight < text.scrollHeight - 1;
      if (canScroll) return;
    }
    event.preventDefault();
    stepWithWheel(direction);
  }, { passive: false });
  scene.addEventListener('keydown', event => {
    if (!deposit.hidden && event.key === 'Escape') {
      event.preventDefault();
      finishDeposit();
      return;
    }
    if (!examination.hidden && event.key === 'Escape') {
      event.preventDefault();
      closeExamination();
      focusBeat();
      return;
    }
    if (event.key === 'ArrowLeft' && !event.altKey) {
      event.preventDefault();
      if (!event.repeat) retreat();
      return;
    }
    if (beats[index].mode === 'choice' && !event.repeat && (event.code === 'KeyA' || event.code === 'KeyB')) {
      event.preventDefault();
      resolveChoice(event.code === 'KeyA' ? 'a' : 'b');
      return;
    }
    const space = event.code === 'Space' || event.key === ' ';
    if ((!space && event.key !== 'ArrowRight') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (space && event.target.closest('button, a')) return;
    event.preventDefault();
    if (!event.repeat && (typingTimer !== null || dialoguePage + 1 < dialoguePages.length || !requiresClick())) advance();
  });
  const refreshDialogue = () => {
    if (scene.open && !dialogue.hidden) layoutDialogue(dialogueSource);
  };
  new ResizeObserver(refreshDialogue).observe(stage);
  document.fonts.ready.then(refreshDialogue);
  document.fonts.addEventListener('loadingdone', refreshDialogue);
  window.addEventListener('pageshow', () => {
    if (scene.open && !burn.hidden) {
      showBurn(true);
      updateNext();
    }
  });
  scene.addEventListener('close', () => {
    if (scene.open) return;
    closeDeposit();
    closeExamination();
    stopDialogueTyping();
    stopTypingSound();
    stopBurnSequence();
    clearBackground();
    showMinigame(false);
    showFinale(false);
    showChoice();
    if (isChapterTwo) window.location.replace(chapterOneComplete);
    if (isChapterOne) window.location.replace(fromBank ? bankMap : mapPage);
  });
  const returnPage = replay || chapter >= 3 ? homePage : (isChapterTwo ? chapterOneComplete : (fromBank ? bankMap : mapPage));
  if (launchStory) {
    for (const [target, type] of [[scene, 'cancel'], [scene.querySelector('.opening-scene-nav'), 'submit']]) {
      target.addEventListener(type, event => {
        event.preventDefault();
        leave(returnPage, true);
      });
    }
  }
  window.addEventListener('message', event => {
    if (!deposit.hidden && deposit.dataset.phase === 'open' && event.source === depositFrame.contentWindow &&
        event.data?.type === 'archive-deposit-continue') {
      finishDeposit();
      return;
    }
    if (scene.open && !leaving && !finale.hidden && event.source === finale.contentWindow) {
      if (event.data?.type === 'dossier-rewind') retreat();
      if (event.data?.type !== 'dossier-faded') return;
      finale.hidden = true;
      finale.removeAttribute('src');
      stage.dataset.finale = 'title';
      intertitle.hidden = false;
      finaleTitle = intertitle.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: reducedFinaleMotion.matches ? 1000 : 2300,
        easing: 'ease-in-out'
      });
      focusBeat();
      finaleTitle.finished.then(() => {
        finaleTitle = null;
        stage.dataset.finale = 'complete';
        updateNext();
        focusBeat();
      }, () => {});
      return;
    }
    if (!scene.open || historyDialog.open || leaving || minigame.hidden || event.source !== minigame.contentWindow) return;
    if (minigame.dataset.game === 'customs') {
      if (event.data?.type === 'customs-rewind') retreat();
      if (event.data?.type === 'customs-checked' && beats[index].customsCheck) moveTo(index + 1);
      return;
    }
    if (event.data?.type === 'prologue-rewind') {
      stepWithWheel(-1);
      return;
    }
    if (event.data?.type !== 'prologue-inspected') return;
    moveTo(index + 1);
  });

  let observingMission = false;

  function start(beat = 0) {
    gameSoundtrack.signal('story');
    const savedBeat = Number.isInteger(beat) ? Math.max(firstBeat, Math.min(lastBeat, beat)) : firstBeat;
    index = skipMissingArt(savedBeat);
    leaving = false;
    replayHistory.length = 0;
    lastWheelStep = null;
    clearBackground();
    for (const source of new Set(beats.map(beat => beat.background))) {
      if (source) preloadBackground(source);
    }
    const images = new Set(beats.flatMap(beat => [beat.left, beat.right]));
    for (const source of images) {
      if (source) new Image().src = source;
    }
    const acquired = replay ? [] : caseProgress.record(storyCheckpoint(), beats[index]);
    if (!replay) {
      caseProgress.followMission();
      if (!observingMission) {
        caseProgress.observeMission(updateMissionNotice);
        observingMission = true;
      }
    }
    render(acquired, true);
    scene.showModal();
    sceneMotion.fade(stage, 0, 1, 240);
    focusBeat();
  }

  window.addEventListener('pageshow', event => { if (event.persisted) leaving = false; });

  if (launchStory) {
    const chapterLabel = caseProgress.chapters[chapter].split(' · ')[0];
    document.title = `交子金 · ${chapterLabel}`;
    scene.setAttribute('aria-label', `交子金${chapterLabel}`);
    scene.querySelector('.opening-scene-nav button').textContent = replay || chapter >= 3 ? '返回首页' : '返回街景';
    start(Number(route.get('at')));
  }

  return { start, finishDialogueTyping, replayCheckpoint: () => replay && scene.open ? storyCheckpoint() : null };
})();
