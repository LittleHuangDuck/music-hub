/* 音乐空间 Music Hub — 内容数据
 * 所有歌单、专栏、资源都在这里维护。欢迎通过 Pull Request 增改。
 */
(function () {
  "use strict";

  const stations = [
    {
      id: "jazz",
      name: "雨夜爵士",
      en: "RAINY JAZZ",
      bpm: 76,
      accent: "#ffb454",
      desc: "电钢琴、刷子鼓与一点窗外雨声。四小节一轮，即兴从不重复。",
      tags: ["慢拍", "电钢", "雨声"]
    },
    {
      id: "ambient",
      name: "深海低频",
      en: "DEEP CURRENT",
      bpm: 50,
      accent: "#7fc8ff",
      desc: "长音铺底、稀疏钟琴与低频潮汐，适合把房间的灯调暗一点。",
      tags: ["长音", "钟琴", "无拍"]
    },
    {
      id: "synth",
      name: "日落合成器",
      en: "SUNSET SYNTH",
      bpm: 104,
      accent: "#ff7aa8",
      desc: "四四拍、锯齿波与 City Pop 和弦，沿着海岸线一直向前开。",
      tags: ["City Pop", "四四拍", "合成器"]
    }
  ];

  const playlists = [
    {
      id: "rain-jazz",
      no: "01",
      title: "雨天，窗，和一杯冷掉的咖啡",
      en: "RAIN / WINDOW / COLD COFFEE",
      tags: ["爵士", "氛围", "低保真"],
      cover: "rain",
      accent: "#ffb454",
      note: "适合：独处 · 读书 · 看雨",
      desc: "雨声是最好的降噪。把节奏放慢，让钢琴、贝斯和铜管在玻璃上慢慢晕开。",
      tracks: [
        { t: "Feather", a: "Nujabes", y: "2005", note: "爵士嘻哈的温柔底色，钢琴采样像雨滴落在铁皮屋顶。" },
        { t: "Almost Blue", a: "Chet Baker", y: "1987", note: "小号与人声都带着微醺的克制，适合雨下到一半的时候。" },
        { t: "Peace Piece", a: "Bill Evans", y: "1958", note: "一段可以无限循环的钢琴冥想，像窗外的雨没有尽头。" },
        { t: "Merry Christmas Mr. Lawrence", a: "坂本龍一", y: "1983", note: "主题旋律一起，房间就安静下来。" },
        { t: "Blue in Green", a: "Miles Davis", y: "1959", note: "调式爵士的标准答案，留白比音符更动人。" },
        { t: "The Nearness of You", a: "Norah Jones", y: "2004", note: "慵懒的嗓音把时间拉长，咖啡凉了也没关系。" },
        { t: "In a Sentimental Mood", a: "Duke Ellington & John Coltrane", y: "1962", note: "两支大师的呼吸交错，像雨和风一起穿过窗缝。" },
        { t: "The Girl from Ipanema", a: "Stan Getz & João Gilberto", y: "1964", note: "一点点阳光，提醒你雨季之后还有夏天。" }
      ]
    },
    {
      id: "city-pop",
      no: "02",
      title: "城市夜行：霓虹与合成器",
      en: "NIGHT DRIVE IN NEON",
      tags: ["City Pop", "合成器", "放克"],
      cover: "city",
      accent: "#ff7aa8",
      note: "适合：夜路 · 兜风 · 加班回家",
      desc: "从东京的霓虹街角到加州海岸线，把车窗摇下、音量推高。",
      tracks: [
        { t: "Plastic Love", a: "Mariya Takeuchi", y: "1984", note: "被算法重新发现的都市传说，前奏一响就是霓虹夜景。" },
        { t: "Sparkle", a: "山下达郎", y: "1982", note: "吉他与铜管的切分像高速路上一盏盏掠过的路灯。" },
        { t: "Ride on Time", a: "山下达郎", y: "1980", note: "夏日、海岸、刚刚好的速度感。" },
        { t: "Stay with Me", a: "松原みき", y: "1979", note: "放克贝斯与清亮歌声，City Pop 的教科书开场。" },
        { t: "Midnight Pretenders", a: "亜蘭知子", y: "1983", note: "更暗一点、更慢一点，午夜之后的部分。" },
        { t: "Last Summer Whisper", a: "杏里", y: "1982", note: "海风味的和声，适合在红灯前暂停。" },
        { t: "Remember Summer Days", a: "杏里", y: "1982", note: "轻快里带一点怀念，像假期最后一天。" },
        { t: "Vampires", a: "The Midnight", y: "2016", note: "新一代合成器浪潮对八十年代的深情回信。" },
        { t: "Running in the Night", a: "FM-84 feat. Ollie Wride", y: "2016", note: "把音量再推高一点，让合成器铺满整条街。" }
      ]
    },
    {
      id: "focus-flow",
      no: "03",
      title: "专注流：只有节拍，没有歌词",
      en: "DEEP WORK, NO WORDS",
      tags: ["器乐", "电子", "IDM"],
      cover: "focus",
      accent: "#d8ff4f",
      note: "适合：写作 · 编程 · 画图 · 做方案",
      desc: "不抢注意力，却让思路保持流动。写给需要一段不被打断的时间。",
      tracks: [
        { t: "Kiara", a: "Bonobo", y: "2010", note: "弦乐采样与缓拍的完美平衡，思路会自己找到出口。" },
        { t: "Awake", a: "Tycho", y: "2011", note: "像清晨的第一束光，温柔地把注意力打开。" },
        { t: "A Walk", a: "Tycho", y: "2011", note: "有前进感却不催促，适合进入状态的第二十分钟。" },
        { t: "Weightless", a: "Marconi Union", y: "2012", note: "为放松而作的声音，心率会跟着慢下来。" },
        { t: "Sunset Lover", a: "Petit Biscuit", y: "2015", note: "明亮的合成器与海边落日，写东西时听刚刚好。" },
        { t: "Intro", a: "The xx", y: "2009", note: "极简的吉他与鼓机，留出大片思考空间。" },
        { t: "Kerala", a: "Bonobo", y: "2016", note: "复杂的采样拼贴，却在表面保持克制。" },
        { t: "Strobe", a: "deadmau5", y: "2009", note: "十分钟的渐进式电子，适合一口气完成一个章节。" }
      ]
    },
    {
      id: "road-sunset",
      no: "04",
      title: "公路尽头的日落",
      en: "ROAD TO THE SUNSET",
      tags: ["独立摇滚", "民谣", "公路"],
      cover: "road",
      accent: "#ff8a3d",
      note: "适合：公路 · 旅行 · 傍晚",
      desc: "不赶路，只赶在太阳落山前，把喜欢的歌听完。",
      tracks: [
        { t: "Dreams", a: "Fleetwood Mac", y: "1977", note: "公路电影的开场：鼓点一起，风就从车窗灌进来。" },
        { t: "平凡之路", a: "朴树", y: "2014", note: "所有出发和回来，都在这几句副歌里。" },
        { t: "秦皇岛", a: "万能青年旅店", y: "2010", note: "小号响起的那一段，像夕阳突然从云层里漏出来。" },
        { t: "Vienna", a: "Billy Joel", y: "1977", note: "慢一点也没关系，路口总是在下一个转弯出现。" },
        { t: "The Night They Drove Old Dixie Down", a: "The Band", y: "1969", note: "老故事、旧公路与一支会讲故事的乐队。" },
        { t: "This Must Be the Place (Naive Melody)", a: "Talking Heads", y: "1983", note: "迷路也没关系，听完这首歌再决定往哪开。" },
        { t: "Knockin' on Heaven's Door", a: "Bob Dylan", y: "1973", note: "一把吉他，一条没有尽头的路。" },
        { t: "再见杰克", a: "痛仰", y: "2008", note: "在太阳彻底落下去之前，再大声唱一遍。" }
      ]
    },
    {
      id: "east-sample",
      no: "05",
      title: "东方采样：旧唱片里的新声音",
      en: "SAMPLE THE EAST",
      tags: ["华语", "采样", "民乐"],
      cover: "east",
      accent: "#e8d7b8",
      note: "适合：寻找采样 · 写歌 · 怀旧",
      desc: "把老唱片、戏曲、民乐与五声音阶拆开，再拼成此刻的新鲜节拍。",
      tracks: [
        { t: "夜上海", a: "周璇", y: "1947", note: "老上海的空气感，是所有东方采样故事的序章。" },
        { t: "给我一个吻", a: "张露", y: "1954", note: "摇曳的爵士大乐队，适合切成一段俏皮的 loop。" },
        { t: "甜蜜蜜", a: "邓丽君", y: "1979", note: "旋律的柔与咬字的清，是华语流行最温暖的母本。" },
        { t: "男儿当自强", a: "林子祥", y: "1991", note: "大鼓与唢呐的爆发力，放进任何节拍里都站得住。" },
        { t: "沧海一声笑", a: "许冠杰", y: "1990", note: "五声音阶的江湖气，一句就能撑起整首歌的骨架。" },
        { t: "一生所爱", a: "卢冠廷", y: "1995", note: "前奏的萧声一出来，旧时光就自己走回来。" },
        { t: "高山流水", a: "管平湖（古琴）", y: "传统曲目", note: "听古琴的留白与泛音，学会在编曲里删掉多余的音。" },
        { t: "十面埋伏", a: "刘德海（琵琶）", y: "传统曲目", note: "轮指像鼓点、像雨、也像一场没有退路的叙事。" }
      ]
    },
    {
      id: "four-am-code",
      no: "06",
      title: "凌晨四点，写代码的人",
      en: "FOUR A.M. COMMITS",
      tags: ["氛围", "电子", "深夜"],
      cover: "code",
      accent: "#6fe7a8",
      note: "适合：深夜 · 调试 · 失眠",
      desc: "没有鼓点催你，只有缓慢展开的合成器、钢琴和环境噪音。",
      tracks: [
        { t: "An Ending (Ascent)", a: "Brian Eno", y: "1983", note: "像升空，也像终于放下一个改了三小时的 bug。" },
        { t: "1/1", a: "Brian Eno", y: "1978", note: "音符很少，但它们之间的空间足够装下一整个夜晚。" },
        { t: "Avril 14th", a: "Aphex Twin", y: "2001", note: "两分钟的钢琴，干净得像刚刷新的编辑器。" },
        { t: "Says", a: "Nils Frahm", y: "2013", note: "钢琴与合成器的拥抱，适合在深夜慢慢展开。" },
        { t: "Near Light", a: "Ólafur Arnalds", y: "2011", note: "弦乐与钢琴的微光，给屏幕补一点温度。" },
        { t: "Hoppípolla", a: "Sigur Rós", y: "2005", note: "听不懂歌词也没关系，它本来就是说给夜晚听的。" },
        { t: "Music for Airports 2/1", a: "Brian Eno", y: "1978", note: "氛围音乐的起点之一，学会允许声音只是存在。" },
        { t: "Svefn-g-englar", a: "Sigur Rós", y: "1999", note: "像在深海做梦，闹钟响之前最后一首。" }
      ]
    }
  ];

  const articles = [
    {
      id: "rain-jazz-essay",
      category: "乐评",
      title: "为什么我们总在雨天听爵士？",
      dek: "不是雨选择了爵士，而是爵士早就懂得如何与雨相处。",
      date: "2026.12.12",
      read: "6 分钟",
      author: "小煌鸭",
      art: "rain",
      accent: "#ffb454",
      tags: ["爵士", "雨", "聆听"],
      body: `
        <p class="lead">雨落下来的时候，城市的音量被悄悄拧小。我们开始听见平时忽略的东西：窗框的震动、远处的车、以及自己心里那点没说出口的慢。</p>
        <p>爵士乐恰好懂得这种“慢”。它不是把每个音都弹满，而是留出空隙，让鼓刷擦过军鼓的沙沙声、低音提琴手指离弦后的余震，都有地方落下。那些空隙和雨声很像：没有台词，却一直在说话。</p>
        <h3>雨声，是天然的节奏组</h3>
        <p>雨点落在不同的表面，会得到不同的音色：落在铁皮上是高频的碎响，落在树叶上是柔软的白噪音，落在积水里则是突然的、扩散开的低频。爵士鼓手用鼓刷、镲片和轻踩的底鼓，模拟的正是这种不规则的律动。它不要求你跟着点头，只邀请你待在里面。</p>
        <blockquote>雨不需要被解决，它只是在场。<cite>—— 编辑部手记</cite></blockquote>
        <p>这也是为什么 Bill Evans 的《Peace Piece》适合雨天：一段几乎不变化的和声，在反复中慢慢显形。Chet Baker 的小号则更直接，带着一点犹豫和克制，像有人站在窗边，想说什么又没说。</p>
        <h3>一点不吵的即兴</h3>
        <p>很多人以为爵士是复杂的，其实它最动人的部分往往很简单：乐手们在同一个和声框架里，彼此听、彼此让。今天弹什么音不重要，重要的是此刻房间里有什么。雨天的爵士歌单不需要“最佳版本”，它只需要陪你把一杯咖啡放凉。</p>
        <p>如果今晚正好下雨，可以从 <strong>Nujabes 的《Feather》</strong> 开始——它的钢琴采样像雨滴落在铁皮屋顶；然后让 <strong>Miles Davis 的《Blue in Green》</strong> 把房间继续调暗。音量不用大，刚好盖过雨声就好。</p>
      `
    },
    {
      id: "city-pop-dusk",
      category: "札记",
      title: "合成器里的城市：City Pop 的黄昏与霓虹",
      dek: "从山下达郎的吉他切分，到 YouTube 算法里的复兴。",
      date: "2026.12.09",
      read: "7 分钟",
      author: "小煌鸭",
      art: "city",
      accent: "#ff7aa8",
      tags: ["City Pop", "日本音乐", "合成器"],
      body: `
        <p class="lead">City Pop 是新干线窗外一闪而过的广告牌，是海边公路上的敞篷车，也是泡沫经济年代对“明天会更好”的笃定。</p>
        <p>它诞生于七十年代末的日本：美国的 AOR、放克、Disco、Boogie 被日本音乐人拆开重组，再配上日语歌词与都市生活。山下达郎的吉他切分、杏里的和声、松原みき的放克贝斯，共同搭起了一种听起来永远在夏天、永远在路上的声音。</p>
        <h3>为什么是“城市”</h3>
        <p>Country、Folk 属于山与海，而 City Pop 属于高楼、霓虹、百货公司与深夜电台。歌词里常常是海边、假日、电话与没说出口的爱，编曲却极其讲究：合成器垫底，铜管与弦乐在高处闪光，贝斯负责让身体先于情绪动起来。</p>
        <blockquote>它唱的不是现实的东京，是一个被霓虹灯照亮的、永远停在黄昏的东京。<cite>—— 编辑部手记</cite></blockquote>
<p>其中最有名的“复活”故事是 Mariya Takeuchi 的《Plastic Love》。这首 1984 年的歌在多年后经由 YouTube 的推荐与无数 DJ、剪辑者的再传播，成为全球年轻人认识 City Pop 的入口。采样、slowed re-edit、future funk 把它的前奏变成了新的共同记忆。</p>
        <h3>今天的我们听的是什么</h3>
        <p>当代的 City Pop 复兴并不只是怀旧。The Midnight、FM-84 这些乐队把八十年代的合成器音色和更现代的电子制作结合，制造出一种“从未存在过的过去”。它让人安心，因为它承诺过一些事情：夏天不会结束，喜欢的人会在下一个路口出现。</p>
        <p>想进入这个世界，可以先听 <strong>山下达郎的《Sparkle》</strong> 与 <strong>杏里的《Last Summer Whisper》</strong>，再沿着我们第 02 张歌单往夜色深处走。</p>
      `
    },
    {
      id: "listening-room",
      category: "札记",
      title: "歌单不是列表，是一条情绪曲线",
      dek: "从第一首到最后一首，编排本身就是作品。",
      date: "2026.12.05",
      read: "5 分钟",
      author: "小煌鸭",
      art: "vinyl",
      accent: "#d8ff4f",
      tags: ["歌单", "编辑", "方法"],
      body: `
        <p class="lead">把喜欢的歌丢进一个列表很容易；让它们按顺序发生，才是做歌单真正有趣的部分。</p>
        <p>一条好的歌单应当有自己的呼吸：开头是邀请，中段是展开，高潮不必最响，但必须是最“对”的那一刻，结尾则要留出让情绪慢慢落地的空间。它可以只服务一个场景——通勤、做饭、写报告——但场景越具体，选歌反而越自由。</p>
        <h3>先写一句话，再选歌</h3>
        <p>在打开曲库之前，先用一句话描述这条歌单：“下雨天，坐在窗边，看一本书，偶尔抬头看外面。”这句话会成为你的筛子。它帮你拒绝那些“很喜欢但在这里不对”的歌，也提醒你：歌单的主角是那个正在听的人，而不是你的品味。</p>
        <h3>能量曲线，而不是曲风堆叠</h3>
        <p>把歌按能量从 1 到 10 排一遍，你会很快看出问题：连续三首 8 分的歌会让人疲劳，而两首 3 分之后突然跳到 9 分，则像一个没有铺垫的玩笑。更自然的做法是让能量缓慢爬升，在七成处给出一次峰值，再用两首低能量但余味很长的歌收尾。</p>
        <blockquote>结尾不是“没歌了”，而是把窗帘重新拉开。<cite>—— 编辑部手记</cite></blockquote>
        <p>转场也值得细想：前一首的最后一个音，最好能接住后一首的第一个音——不一定是调性上的，也可以是音色、节奏或情绪。多听几遍完整顺序，比单独听每首歌更重要。</p>
        <p>最后，给歌单起一个能让人看见画面的名字。比如“雨天，窗，和一杯冷掉的咖啡”，比“雨天爵士精选”多了一点温度，也多了一点你的存在。</p>
      `
    },
    {
      id: "808-to-bedroom",
      category: "指南",
      title: "从 808 到卧室：一张专辑的诞生",
      dek: "写歌不需要昂贵设备，你需要的是做决定的方法。",
      date: "2026.11.28",
      read: "8 分钟",
      author: "小煌鸭",
      art: "studio",
      accent: "#ff8a3d",
      tags: ["制作", "编曲", "发布"],
      body: `
        <p class="lead">一张专辑的距离，往往不是从“不会”到“会”，而是从“再改改”到“就这样吧”。</p>
        <p>卧室制作最大的敌人不是设备，而是无限的可能性。电脑里躺着几百个未完成的工程，每个都差一点点。要把它们变成作品，需要一套清晰的取舍流程。</p>
        <h3>1. 先用 60 秒证明它值得</h3>
        <p>用最简单的钢琴或吉他弹唱，录下一个 60 秒的 demo：主歌一句、副歌一句、再回到主歌。如果这 60 秒能让人记住，编曲才值得投入。不要用音色和混响去救一首没有骨架的歌。</p>
        <h3>2. 编曲就是做减法</h3>
        <p>每一段只安排一个“主角”：主歌可以是人声与贝斯，副歌让鼓和合成器进来，桥段则留白。把“还可以再加点什么”换成“这里可以拿掉什么”。当每个声部都有明确的职责，混音会变得容易得多。</p>
        <blockquote>完成比完美重要，但“完成”不是草草结束，而是你知道每个决定为什么停在这里。<cite>—— 编辑部手记</cite></blockquote>
        <h3>3. 用耳朵，而不是用眼睛混音</h3>
        <p>先让音量平衡对上你的直觉，再处理低频和高频的冲突。经常把音量调小听，如果小音量下依然能听清每个部分，混音基本就成立了。记得在手机、耳机、音箱上各听一遍——不用追求每个设备都完美，只要没有哪个设备上明显坏掉。</p>
        <h3>4. 发布是一次练习</h3>
        <p>选一个日子，把歌上传、写好文案、发出链接。第一张作品不会定义你，但它会告诉你：原来我真的可以做完。BandLab、Audacity 和 Vital 这样的免费工具已经足够开始，剩下的只需要你今天打开工程文件。</p>
        <p>发布之后，回到第一首歌，开始做第二张。你会发现自己进步得比想象中快。</p>
      `
    },
    {
      id: "quiet-violence-ambient",
      category: "乐评",
      title: "安静的暴力：氛围音乐如何占据你的房间",
      dek: "Brian Eno 说，氛围音乐必须能被忽略，也必须能被认真听。",
      date: "2026.11.21",
      read: "6 分钟",
      author: "小煌鸭",
      art: "sea",
      accent: "#7fc8ff",
      tags: ["氛围", "Brian Eno", "声音设计"],
      body: `
        <p class="lead">它不抓你的肩膀，不催你点头，也不在副歌处等你。它只是把空气换了一种质地。</p>
        <p>氛围音乐（Ambient Music）这个词真正进入大众视野，要归功于 Brian Eno。他在七十年代末提出：氛围音乐应当能够容纳多种层次的聆听注意力，既可以被忽略，也可以被认真听。1978 年的《Ambient 1: Music for Airports》把钢琴、人声与合成器拆成循环的碎片，让它们像光线一样在空间里缓慢移动。</p>
        <h3>家具音乐与机场</h3>
        <p>更早的源头可以追溯到 Erik Satie 的“家具音乐”——他设想一种像家具一样摆在房间里的音乐，不要求你坐下听完。到了 Eno 这里，这个想法与磁带循环、延迟和空间感结合，变成了一种新的声音类型：它不解决问题，只改变问题所在的空间。</p>
        <blockquote>氛围音乐必须能够容纳多种层次的聆听注意力，而不强加其中任何一种；它必须既可以被忽略，也可以很有趣。<cite>—— Brian Eno，1978</cite></blockquote>
        <p>Aphex Twin 的《Selected Ambient Works Volume II》把它推向更幽暗、更私人化的方向；后来 Ólafur Arnalds、Nils Frahm 与 Hania Rani 又把钢琴、弦乐和电子处理揉在一起，让“氛围”不再只是 synth pad，而是一种观看世界的方式。</p>
        <h3>在注意力稀缺的时代</h3>
        <p>今天我们把氛围音乐用作工作背景、睡前白噪音，或者在通勤地铁里隔绝世界的薄墙。它安静，却并非无害——它会重新安排你对时间的感受，让一个小时像一刻钟那样滑过去，也会让某个普通午后突然有了重量。</p>
        <p>下次放起一张氛围专辑时，可以试着把灯关掉，只留一盏台灯。你会发现它并不是“什么都没发生”，而是发生得非常慢。</p>
      `
    }
  ];

  const resources = [
    {
      id: "ableton-music",
      kind: "learn",
      name: "Ableton Learning Music",
      desc: "在浏览器里直接玩节奏、旋律、和声与编曲，交互式入门乐理与音乐制作。",
      tags: ["交互", "乐理", "编曲"],
      url: "https://learningmusic.ableton.com/",
      badge: "免费",
      featured: true
    },
    {
      id: "ableton-synths",
      kind: "learn",
      name: "Ableton Learning Synths",
      desc: "用可视化方式理解振荡器、滤波器与包络，零基础也能学会合成器。",
      tags: ["合成器", "交互", "零基础"],
      url: "https://learningsynths.ableton.com/",
      badge: "免费"
    },
    {
      id: "hooktheory",
      kind: "learn",
      name: "Hooktheory",
      desc: "用真实歌曲分析和弦进行与旋律走向，适合想写歌但不知道从哪开始的人。",
      tags: ["和弦", "写歌", "分析"],
      url: "https://www.hooktheory.com/",
      badge: "部分免费"
    },
    {
      id: "musictheory",
      kind: "learn",
      name: "musictheory.net",
      desc: "经典乐理课程与练习工具，从五线谱、音程到和弦，循序渐进。",
      tags: ["乐理", "练习", "五线谱"],
      url: "https://www.musictheory.net/",
      badge: "免费"
    },
    {
      id: "chrome-music-lab",
      kind: "learn",
      name: "Chrome Music Lab",
      desc: "Google 的交互音乐实验合集，适合放松、教学，也适合找一点灵感。",
      tags: ["实验", "交互", "教学"],
      url: "https://musiclab.chromeexperiments.com/",
      badge: "免费",
      featured: true
    },
    {
      id: "tonejs",
      kind: "tool",
      name: "Tone.js",
      desc: "在浏览器里做音乐应用的 Web Audio 框架，本页的生成式电台也受益于它的思路。",
      tags: ["Web Audio", "编程", "框架"],
      url: "https://tonejs.github.io/",
      badge: "开源"
    },
    {
      id: "vital",
      kind: "tool",
      name: "Vital",
      desc: "免费且强大的波表合成器，做出现代电子音色的捷径。",
      tags: ["合成器", "波表", "插件"],
      url: "https://vital.audio/",
      badge: "免费"
    },
    {
      id: "surge-xt",
      kind: "tool",
      name: "Surge XT",
      desc: "开源混合合成器，预设丰富，适合探索合成器设计。",
      tags: ["合成器", "开源", "插件"],
      url: "https://surge-synthesizer.github.io/",
      badge: "开源"
    },
    {
      id: "audacity",
      kind: "tool",
      name: "Audacity",
      desc: "免费开源的音频编辑器，剪辑、降噪、录制的万能起点。",
      tags: ["录音", "剪辑", "开源"],
      url: "https://www.audacityteam.org/",
      badge: "开源"
    },
    {
      id: "bandlab",
      kind: "tool",
      name: "BandLab",
      desc: "浏览器里的免费 DAW 与协作平台，不用安装就能开始录歌。",
      tags: ["DAW", "协作", "在线"],
      url: "https://www.bandlab.com/",
      badge: "免费"
    },
    {
      id: "freesound",
      kind: "sample",
      name: "Freesound",
      desc: "海量 Creative Commons 授权音效与采样，下载前记得看清许可。",
      tags: ["采样", "音效", "CC 授权"],
      url: "https://freesound.org/",
      badge: "免费",
      featured: true
    },
    {
      id: "bandcamp-daily",
      kind: "inspire",
      name: "Bandcamp Daily",
      desc: "Bandcamp 的编辑专栏，挖掘世界各地的新声音与小厂牌。",
      tags: ["专栏", "发现", "独立"],
      url: "https://daily.bandcamp.com/",
      badge: "免费"
    },
    {
      id: "nts",
      kind: "inspire",
      name: "NTS Radio",
      desc: "伦敦在线电台，地下音乐、混音与深夜节目，永远有没听过的声音。",
      tags: ["电台", "混音", "发现"],
      url: "https://www.nts.live/",
      badge: "免费",
      featured: true
    },
    {
      id: "radio-garden",
      kind: "inspire",
      name: "Radio Garden",
      desc: "转动地球收听全球各地电台，最适合漫无目的地听。",
      tags: ["电台", "世界", "随机"],
      url: "https://radio.garden/",
      badge: "免费"
    },
    {
      id: "everynoise",
      kind: "inspire",
      name: "Every Noise at Once",
      desc: "用散点图探索几千种曲风，点进去就能直接试听。",
      tags: ["曲风", "地图", "发现"],
      url: "https://everynoise.com/",
      badge: "免费"
    },
    {
      id: "musicbrainz",
      kind: "community",
      name: "MusicBrainz",
      desc: "开放音乐百科全书，查专辑版本、艺人信息与 Credits 的好来源。",
      tags: ["数据库", "开放数据", "百科"],
      url: "https://musicbrainz.org/",
      badge: "开源"
    },
    {
      id: "discogs",
      kind: "community",
      name: "Discogs",
      desc: "唱片目录与二手市场，查版本、看封面、淘黑胶。",
      tags: ["唱片", "黑胶", "目录"],
      url: "https://www.discogs.com/",
      badge: "免费"
    },
    {
      id: "rym",
      kind: "community",
      name: "RateYourMusic",
      desc: "全球乐迷的专辑评分与榜单，挖宝和吵架都很好用。",
      tags: ["评分", "榜单", "社区"],
      url: "https://rateyourmusic.com/",
      badge: "免费"
    }
  ];

  const kinds = [
    { id: "all", label: "全部" },
    { id: "learn", label: "乐理" },
    { id: "tool", label: "工具" },
    { id: "sample", label: "采样" },
    { id: "inspire", label: "灵感" },
    { id: "community", label: "资料库" }
  ];

  const trackCount = playlists.reduce(function (sum, p) { return sum + p.tracks.length; }, 0);

  window.MUSIC_HUB_DATA = {
    stations: stations,
    playlists: playlists,
    articles: articles,
    resources: resources,
    kinds: kinds,
    stats: {
      playlists: playlists.length,
      tracks: trackCount,
      articles: articles.length,
      resources: resources.length,
      stations: stations.length
    }
  };
})();
