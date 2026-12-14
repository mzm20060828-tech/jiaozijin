const noteMuseum = "中国国家博物馆";
const officialRmb = "https://www.locpg.gov.cn/2022-06/07/c_1211652651.htm";
const rmbCredit = "中央人民政府驻香港特别行政区联络办公室公开票样";

const noteGroups = [
  {
    title: "宋金元明",
    cards: [
      {
        id: "jiaozi", title: "北宋交子", year: "11世纪", era: "北宋", kind: "旧版拓存",
        image: "jiaozi.png", credit: "辽宁省博物馆藏，国家民委网站刊载",
        source: "https://www.neac.gov.cn/seac/c103391/202312/1169354.shtml",
        history: "四川商人以纸券代替沉重的铁钱，交易时可以凭券支付或换钱。北宋朝廷后来在成都设立交子务，接管发行。这幅图是交子旧版拓存。",
      },
      {
        id: "huizi", title: "南宋会子", year: "1160年起", era: "南宋", kind: "铜钞版",
        image: "huizi.jpg", credit: noteMuseum,
        source: "https://www.chnmuseum.cn/zp/zpml/hb/202202/t20220228_253802.shtml",
        history: "会子是南宋广泛使用的纸币，由设在临安的会子机构发行。图中是印钞用的铜版，票面位置上的面额和料号可用活字更换。",
      },
      {
        id: "jurchen", title: "贞祐宝券", year: "1215年起", era: "金", kind: "伍贯铜钞版",
        image: "jin.jpg", credit: "上海博物馆",
        source: "https://www.shanghaimuseum.net/mu/frontend/pg/article/id/CI00000598",
        history: "金朝推行贞祐宝券，是宋金并立时纸币流通的例子。这块钞版上的文字是反刻的。宝券印出来后，可以按票面规定到指定地点兑换现钱。",
      },
      {
        id: "zhongtong", title: "中统元宝交钞", year: "1260年起", era: "元代前期", kind: "纸币实物",
        image: "zhongtong.jpg", credit: "中国钱币博物馆藏，光明日报刊载",
        source: "https://cbgc.scol.com.cn/news/4418972",
        history: "忽必烈在中统元年发行中统元宝交钞。元朝把官钞推广到广阔的统治区域，纸币在交易和征收中都发挥了作用。",
      },
      {
        id: "zhiyuan", title: "至元通行宝钞", year: "1287年起", era: "元", kind: "贰贯实物",
        image: "zhiyuan.jpg", credit: noteMuseum,
        source: "https://www.chnmuseum.cn/zp/zpml/hb/202208/t20220804_256875.shtml",
        history: "至元钞是元代长期使用的纸币。改革时规定一贯至元钞折合五贯中统钞。看票面上半部，面额下面画着两贯钱，两旁还有八思巴字。",
      },
      {
        id: "ming", title: "大明通行宝钞", year: "1375年起", era: "明", kind: "纸币实物",
        image: "ming.jpg", credit: noteMuseum,
        source: "https://www.chnmuseum.cn/zp/zpml/201812/t20181218_25374.shtml",
        history: "明初发行大明通行宝钞，与铜钱并行。一贯钞在制度上合一千文。票面画出串钱，把抽象的纸币面额变成了看得见的铜钱数量。",
      },
    ],
  },
  {
    title: "清代",
    cards: [
      {
        id: "guanpiao", title: "户部官票", year: "1854年票", era: "清", kind: "伍拾两实物",
        image: "guanpiao.jpg", credit: noteMuseum,
        source: "https://www.chnmuseum.cn/zp/zpml/hb/202106/t20210610_250284.shtml",
        history: "咸丰年间，清廷发行以银两计价的户部官票。这张票写着伍拾两。与以制钱计价的大清宝钞放在一起看，可以发现当时两种计价单位并行。",
      },
      {
        id: "qing", title: "大清宝钞", year: "1854年票", era: "清", kind: "五百文实物",
        image: "qing.jpg", credit: noteMuseum,
        source: "https://www.chnmuseum.cn/zp/zpml/hb/202106/t20210610_250285.shtml",
        history: "大清宝钞以制钱计价。这张票写着五百文，同期的户部官票则用银两，两种钞票可以从票面的单位直接区分。",
      },
      {
        id: "bank", title: "中国通商银行拾两银票", short: "通商银行银票", year: "1898年票", era: "晚清", kind: "拾两实物",
        image: "bank.jpg", credit: noteMuseum,
        source: "https://www.chnmuseum.cn/zp/zpml/hb/202106/t20210617_250384.shtml",
        history: "中国通商银行开业后发行银行兑换券。这张票面写有光绪二十四年、拾两和“凭票即付”，反映了晚清商业银行的兑付业务。",
      },
    ],
  },
  {
    title: "民国与边区",
    cards: [
      {
        id: "commercial", title: "中国通商银行拾圆券", short: "通商银行拾圆券", year: "1932年版", era: "民国", kind: "拾圆实物",
        image: "commercial.jpg", credit: "Coinstiger 纸币藏品照片，项目已有素材",
        source: "https://currency.ha.com/itm/world-currency/china-commercial-bank-of-china-shanghai-5-10-dollars-1511920-61932-pick-3b-15-two-examples-pmg-very-good-10-very-f-total-2/a/64168-89024.s",
        history: "这张上海地名券以银圆计价，正面有外滩与财神图案。与晚清同一家银行的拾两银票相对照，可以看到银两和银圆两种票面单位，以及印刷风格的变化。",
      },
      {
        id: "fabi", title: "中央银行法币", year: "1936年票", era: "民国", kind: "壹百圆实物",
        image: "fabi.jpg", credit: "中央银行发行，扫描由 Wikimedia Commons 收录",
        source: "https://commons.wikimedia.org/wiki/File:Republic_of_China_former_Currency,_100_yuan_CNC_Front.jpg",
        history: "1935年法币改革后，指定银行发行的纸币成为法定货币，银元退出原先的货币角色。这张是中央银行在改革后印制的壹百圆券。",
      },
      {
        id: "border", title: "陕甘宁边区银行券", short: "陕甘宁边币", year: "1941年票", era: "陕甘宁边区", kind: "伍圆实物",
        image: "border.png", credit: "Wikimedia Commons 收录的陕甘宁边区银行伍圆券",
        source: "https://commons.wikimedia.org/wiki/File:5_Yuan_-_Kansu-Ninghsia_Border_Area_Bank_(1941)_01.png",
        history: "陕甘宁边区银行于1941年开始发行边币，用于边区交易和财政。边币和法币曾在同一历史时期发行，流通范围和发行机构各有不同。",
      },
      {
        id: "gold", title: "中央银行金圆券", short: "金圆券", year: "1948年起", era: "民国", kind: "壹百圆实物",
        image: "gold.jpg", credit: "Banknote.ws 扫描，Wikimedia Commons 收录",
        source: "https://commons.wikimedia.org/wiki/File:100_Yuan_(Gold),_Central_Bank_of_China_(1948)_01.jpg",
        history: "1948年国民政府推出金圆券，以三百万法币折抵一金圆。币值此后仍然迅速下跌，1949年又推出以银元计价的银元券。",
      },
    ],
  },
  {
    title: "人民币五套",
    cards: [
      {
        id: "rmb1", title: "第一套人民币", year: "1948年起", era: "人民币", kind: "10元票样",
        image: "rmb1.png", credit: rmbCredit, source: officialRmb,
        history: "1948年12月1日，中国人民银行成立并发行第一套人民币。全套共有12种面额、62种版别，部分票面取材于当时的生产和建设。",
      },
      {
        id: "rmb2", title: "第二套人民币", year: "1955年起", era: "人民币", kind: "10元票样",
        image: "rmb2.png", credit: rmbCredit, source: officialRmb,
        history: "1955年发行第二套人民币，一元新币折合第一套人民币一万元。新券设有分、角、元，方便按更小单位计价。",
      },
      {
        id: "rmb3", title: "第三套人民币", year: "1962年起", era: "人民币", kind: "10元票样",
        image: "rmb3.png", credit: rmbCredit, source: officialRmb,
        history: "第三套人民币于1962年开始发行，票面题材大量取自当时的劳动与生产。图中10元券的主景是人民代表走出人民大会堂。",
      },
      {
        id: "rmb4", title: "第四套人民币", year: "1987年起", era: "人民币", kind: "50元票样",
        image: "rmb4.png", credit: rmbCredit, source: officialRmb,
        history: "第四套人民币于1987年开始发行，增加了50元和100元面额。图中50元券正面以工人、农民和知识分子为主景。",
      },
      {
        id: "rmb5", title: "第五套人民币", year: "1999年起", era: "人民币", kind: "100元票样",
        image: "rmb5.png", credit: rmbCredit, source: officialRmb,
        history: "第五套人民币于1999年开始发行，面额体系加入20元，取消2元。100元券的正面是毛泽东头像，背面主景是人民大会堂。",
      },
    ],
  },
];
