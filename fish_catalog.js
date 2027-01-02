// 萌寵家事大冒險 - 100 種魚類與水中生物圖鑑資料庫 & 可愛插畫 SVG 產生器
(function (global) {
  const FISH_CATEGORIES = [
    { id: "fresh",  name: "淡水溪流", icon: "🏞️", bg: "from-emerald-100 to-teal-50",   badge: "bg-emerald-100 text-emerald-700" },
    { id: "reef",   name: "珊瑚熱帶", icon: "🐠", bg: "from-sky-100 to-cyan-50",       badge: "bg-sky-100 text-sky-700" },
    { id: "ocean",  name: "蔚藍大洋", icon: "🌊", bg: "from-blue-100 to-indigo-50",    badge: "bg-blue-100 text-blue-700" },
    { id: "invert", name: "蝦蟹軟體", icon: "🦀", bg: "from-amber-100 to-orange-50",   badge: "bg-amber-100 text-amber-700" },
    { id: "deep",   name: "深海夢幻", icon: "🌌", bg: "from-purple-100 to-fuchsia-50", badge: "bg-purple-100 text-purple-700" }
  ];

  // [id, cat, name, rarity(1-5), minCm, maxCm, shape, c1, c2, pattern, fact]
  // shape: tropical, goldfish, long, shark, ray, seahorse, puffer, octopus, jelly, crab, shell, deep
  // pattern: stripe, spots, grad, belly, glow, ring, crown
  const RAW_FISH = [
    // ===== 1. 淡水溪流與池塘 (#001 ~ #020) =====
    ["f001","fresh","錦鯉",2,25,75,"goldfish","#F97316","#FFFFFF","spots","錦鯉身上像水彩畫一樣有紅白黑花紋，在日本被當作帶來好運的幸運魚，可以活好幾十年喔！"],
    ["f002","fresh","蘭壽金魚",2,8,18,"goldfish","#EF4444","#FEF08A","belly","圓滾滾沒有背鰭的可愛金魚，游起來屁股會左右搖擺，好像在水裡跳搖擺舞！"],
    ["f003","fresh","孔雀魚",1,3,6,"tropical","#38BDF8","#F472B6","grad","尾巴像孔雀開屏一樣五彩繽紛！牠們是直接生出小魚寶寶的卵胎生魚類喔！"],
    ["f004","fresh","泰國鬥魚",2,5,8,"tropical","#6366F1","#EC4899","grad","披著華麗長裙的帥氣魚兒！公鬥魚會吐出泡泡築成『泡泡巢』來照顧魚寶寶呢！"],
    ["f005","fresh","大肚魚",1,2,5,"tropical","#A3E635","#ECFCCB","belly","肚子圓圓小小隻，最愛吃水裡的蚊子幼蟲（孑孓），是保護大家不被蚊子咬的小英雄！"],
    ["f006","fresh","台灣櫻花鉤吻鮭",4,20,38,"tropical","#FB7185","#CBD5E1","spots","台灣高山清澈冷溪裡的國寶魚！身體兩側有像小橢圓印章一樣的可愛斑點喔！"],
    ["f007","fresh","台灣溪哥",1,8,16,"tropical","#60A5FA","#FDE047","stripe","喜歡住在大石頭多的清澈溪流，繁殖季節公魚會換上超鮮豔的藍綠配黃色婚姻衣！"],
    ["f008","fresh","苦花魚",2,15,32,"tropical","#94A3B8","#E2E8F0","belly","有個超美的名字叫『水中螢火蟲』！因為牠翻身吃石頭上青苔時，銀白肚子會一閃一閃發亮！"],
    ["f009","fresh","吳郭魚",1,18,40,"tropical","#64748B","#CBD5E1","stripe","超疼小孩的魚爸爸魚媽媽！遇到危險時會把小魚寶寶含在嘴巴裡保護起來喔！"],
    ["f010","fresh","大鯉魚",1,25,65,"goldfish","#D97706","#FDE68A","belly","嘴角有兩對可愛的小鬍鬚，可以用鬍鬚在泥巴裡摸索尋找好吃的小點心！"],
    ["f011","fresh","小鯽魚",1,12,26,"goldfish","#9CA3AF","#F3F4F6","belly","個性溫和又強壯的池塘居民，就算冬天水變得冰冰涼涼，也能在池底安穩休息！"],
    ["f012","fresh","滑溜泥鰍",1,10,20,"long","#92400E","#FDE68A","spots","身上滑溜溜的很難抓！更神奇的是牠除了用鰓呼吸，還能吞一口空氣用腸子幫忙呼吸喔！"],
    ["f013","fresh","大鬍子土虱",2,25,55,"long","#475569","#94A3B8","belly","嘴巴周圍長滿了超長觸鬚，像裝了雷達一樣，就算在黑漆漆的泥水裡也能找到食物！"],
    ["f014","fresh","日本鰻魚",3,35,85,"long","#334155","#E2E8F0","belly","超級旅行家！小時候在深海出生，長大會千里迢迢游回河川裡生活，力氣大到還能爬濕滑石頭！"],
    ["f015","fresh","七星鱸魚",2,22,55,"tropical","#0EA5E9","#E0F2FE","spots","背上有像星星一樣的小黑點，游泳速度超快，是河川出海口的大胃王獵手！"],
    ["f016","fresh","清香香魚",3,14,25,"tropical","#84CC16","#FEF9C3","belly","身上真的會散發出淡淡的西瓜與小黃瓜清香喔！只住在非常乾淨的溪流裡！"],
    ["f017","fresh","紅蓮燈魚",1,3,5,"tropical","#2563EB","#EF4444","stripe","身體上半部發著霓虹藍光、下半部是鮮紅色，一群一起游就像水裡閃亮的小流星！"],
    ["f018","fresh","淡水神仙魚",2,10,16,"tropical","#FACC15","#1E293B","stripe","身體扁扁的像優雅的三角形小風箏，游起來慢慢的非常有氣質！"],
    ["f019","fresh","七彩神仙魚",3,12,20,"tropical","#06B6D4","#F43F5E","stripe","圓圓扁扁像彩繪圓盤，身上有藍紅交織的波浪紋，被稱作熱帶魚裡的美麗皇后！"],
    ["f020","fresh","大象鼻魚",4,12,24,"long","#4B5563","#A78BFA","glow","下巴長得像大象長鼻子一樣！牠會發出微弱的小電流，像雷達一樣探測周圍的環境喔！"],

    // ===== 2. 珊瑚礁與熱帶海 (#021 ~ #040) =====
    ["f021","reef","彩虹小丑魚",1,6,11,"tropical","#F97316","#FFFFFF","stripe","身上有神奇黏液保護，躲在有毒的海葵觸手裡也不會受傷，海葵就像牠最安全的小房子！"],
    ["f022","reef","藍倒吊",2,12,26,"tropical","#2563EB","#FACC15","stripe","亮藍色身體配上鮮黃色小尾巴，就是電影《海底總動員》裡可愛健忘的多莉喔！"],
    ["f023","reef","黃三角倒吊",2,10,18,"tropical","#FACC15","#FEF08A","grad","全身像檸檬一樣亮黃色，最愛啃食珊瑚礁上的海藻，是珊瑚礁最勤勞的除草小幫手！"],
    ["f024","reef","人字蝴蝶魚",2,10,20,"tropical","#FEF08A","#1E293B","stripe","尾巴旁邊有一個像眼睛的大黑點，可以騙過大魚，讓敵人搞不清楚哪邊才是牠的頭！"],
    ["f025","reef","華麗獅子魚",3,18,35,"tropical","#EF4444","#FFFFFF","stripe","張開像羽毛扇子般的超大魚鰭，看起來超威風！但背鰭尖尖的帶有毒刺，只能用眼睛欣賞喔！"],
    ["f026","reef","氣鼓鼓刺河豚",2,15,35,"puffer","#F59E0B","#FEF3C7","spots","遇到危險會大口喝水，瞬間膨脹成一顆長滿小刺的圓球，大魚看到就咬不下去啦！"],
    ["f027","reef","黃色箱河豚",3,8,20,"puffer","#FACC15","#1E293B","spots","身體方方正正像一顆裝滿黑點的小骰子！游泳時小鰭快速拍動，看起來像水下小直升機！"],
    ["f028","reef","捲尾小海馬",3,6,16,"seahorse","#F59E0B","#FDE68A","spots","最特別的是由『海馬爸爸』懷孕生寶寶喔！尾巴還能捲在海草上，才不會被海水沖走！"],
    ["f029","reef","夢幻葉海龍",4,20,35,"seahorse","#10B981","#FEF08A","grad","全身長滿像海草葉子一樣的裝飾，飄在水裡就像一片真的海草，超級會玩躲貓貓！"],
    ["f030","reef","害羞花園鰻",2,20,38,"long","#F8FAFC","#F97316","spots","整群把下半身藏在白沙裡，只露出細細的頭隨水流搖晃，一被嚇到就會『咻』全縮進沙裡！"],
    ["f031","reef","小蝦虎魚",1,4,9,"tropical","#F472B6","#FEF08A","spots","跟視力不好的槍蝦是超棒室友！槍蝦負責挖沙洞蓋房子，蝦虎魚負責站崗放哨！"],
    ["f032","reef","醫生清潔魚",2,6,11,"tropical","#38BDF8","#1E293B","stripe","海底診所的溫柔小醫生！大魚會乖乖排隊張大嘴巴，讓牠幫忙清理牙齒跟身上的小寄生蟲！"],
    ["f033","reef","彩虹鸚哥魚",2,25,50,"tropical","#14B8A6","#F472B6","grad","嘴巴硬得像鸚鵡嘴，會啃珊瑚吃藻類再便便出細白沙！睡覺還會吐泡泡睡袋把自己包起來！"],
    ["f034","reef","小丑砲彈魚",3,18,36,"tropical","#1E293B","#FACC15","spots","肚子上有超顯眼的白色大圓點和鮮黃嘴巴，像穿著波卡圓點時裝的小丑明星！"],
    ["f035","reef","皇帝神仙魚",3,22,40,"tropical","#1D4ED8","#FACC15","stripe","小時候是深藍白圈圈圖案，長大竟然大變身成金黃配藍條紋，就像魔術師換衣服！"],
    ["f036","reef","斑點石斑魚",2,30,75,"tropical","#B45309","#FDE68A","spots","喜歡躲在珊瑚礁石縫裡等美食經過，嘴巴超級大，一吸就把獵物咻一下吸進去！"],
    ["f037","reef","綠海鰻",3,50,120,"long","#65A30D","#D9F99D","spots","長得像海底小恐龍，常常張開嘴巴看起來很兇，其實只是在用力呼吸啦！"],
    ["f038","reef","藍魔鬼雀鯛",1,5,8,"tropical","#0284C7","#7DD3FC","grad","全身閃著寶石般的電光藍，雖然小小隻但膽子超大，會勇敢守護自己的小珊瑚地盤！"],
    ["f039","reef","迷幻青蛙魚",4,5,8,"tropical","#06B6D4","#F97316","stripe","身上有像霓虹塗鴉般的橘藍綠花紋，是全世界少數能自己製造出『真藍色』色素的魚喔！"],
    ["f040","reef","偽裝比目魚",2,20,45,"ray","#A16207","#FEF3C7","spots","小時候兩隻眼睛在兩邊，長大竟然會搬家到同一側！平貼在沙地上變色，根本找不到牠！"],

    // ===== 3. 蔚藍大洋與巨魚 (#041 ~ #060) =====
    ["f041","ocean","黑鮪魚",4,80,220,"shark","#1E3A8A","#CBD5E1","belly","大海裡的超級跑車！游泳速度跟汽車一樣快，為了持續呼吸，牠一輩子都在不停游泳喔！"],
    ["f042","ocean","雨傘旗魚",4,100,260,"shark","#0369A1","#E0F2FE","stripe","背鰭張開像一把超帥氣的大雨傘，尖尖的長嘴還能幫忙劈開海水，時速超過 100 公里！"],
    ["f043","ocean","黃金鬼頭刀",3,60,140,"tropical","#10B981","#FACC15","grad","額頭高高方方的超有特色！在海裡閃耀著翡翠綠跟亮黃金色，超級喜歡追著飛魚跑！"],
    ["f044","ocean","滑翔小飛魚",2,18,32,"tropical","#38BDF8","#F8FAFC","belly","胸鰭張開像一對大翅膀！被大魚追時會加速衝出海面，在空中滑翔好幾十公尺遠喔！"],
    ["f045","ocean","銀亮秋刀魚",1,22,34,"long","#64748B","#F1F5F9","belly","身體細長亮晶晶的像一把銀色小武士刀，秋天時最肥美，所以叫做秋刀魚！"],
    ["f046","ocean","花腹鯖魚",1,24,40,"tropical","#0284C7","#E2E8F0","stripe","背上有波浪狀的深藍虎斑紋，喜歡成千上萬隻一起排隊游泳，看起來超壯觀！"],
    ["f047","ocean","洄游大鮭魚",2,45,95,"tropical","#FB7185","#94A3B8","belly","擁有超強記憶力！在大海長大後，靠著聞水的味道，可以準確游回自己出生的那條小河！"],
    ["f048","ocean","呆萌曼波魚",4,90,240,"puffer","#94A3B8","#F8FAFC","belly","又叫翻車魚，看起來像只有大頭沒有尾巴！最喜歡側躺在水面上曬太陽做日光浴喔！"],
    ["f049","ocean","優雅鬼蝠魟",4,120,350,"ray","#1E293B","#F8FAFC","belly","張開寬寬的大翅膀在海裡優雅拍動，就像在藍色天空裡飛翔的大海燕子！"],
    ["f050","ocean","溫柔大鯨鯊",5,250,600,"shark","#334155","#E0F2FE","spots","全世界最大的魚！背上佈滿像星空一樣的白點，雖然體型巨大但個性超溫柔，只吃微小浮游生物！"],
    ["f051","ocean","威風大白鯊",4,180,450,"shark","#475569","#F8FAFC","belly","牙齒像鋸子一樣銳利，而且掉了一顆後面馬上會有新牙齒補上，一輩子會換好幾千顆牙！"],
    ["f052","ocean","酷炫雙髻鯊",4,140,320,"shark","#64748B","#E2E8F0","belly","頭長得像一把 T 字形大槌子，眼睛長在左右兩端，視野幾乎 360 度完全沒有死角！"],
    ["f053","ocean","海洋虎鯨",5,220,550,"shark","#0F172A","#FFFFFF","spots","黑白配色超帥氣的海洋明星！非常聰明又重視家人，整個家族會用專屬的『方言』聊天喔！"],
    ["f054","ocean","微笑海豚",4,150,300,"shark","#60A5FA","#E0F2FE","belly","總是帶著可愛微笑！睡覺時會讓一半大腦睡覺、另一半大腦清醒，才不會忘記浮上來換氣！"],
    ["f055","ocean","雪白小白鯨",5,180,380,"shark","#F8FAFC","#BAE6FD","grad","全身雪白、額頭圓滾滾軟ＱＱ的，很會發出像小鳥一樣清脆的歌聲，被叫做『海中金絲雀』！"],
    ["f056","ocean","巨無霸藍鯨",5,400,999,"shark","#2563EB","#93C5FD","spots","地球史上最大的動物！光是牠的舌頭就跟一頭大象一樣重，但最愛吃的是迷你小磷蝦喔！"],
    ["f057","ocean","斑紋虎鯊",3,150,360,"shark","#78716C","#F5F5F4","stripe","小時候身上有像小老虎一樣的深色條紋，好奇心很重，什麼奇怪的東西都想咬一口看看！"],
    ["f058","ocean","長鼻劍魚",3,120,280,"shark","#1D4ED8","#DBEAFE","belly","上顎像一把筆直的長寶劍，而且眼睛旁邊有特別的保暖器官，讓牠在冷冷的深海也看得超清楚！"],
    ["f059","ocean","條紋石鯛",2,25,55,"tropical","#E2E8F0","#0F172A","stripe","身上有七條超俐落的黑白斑馬條紋，牙齒硬到可以輕鬆咬開貝殼跟海膽！"],
    ["f060","ocean","亮銀白帶魚",2,60,140,"long","#CBD5E1","#FFFFFF","grad","全身像鋁箔紙一樣閃亮亮的！平常竟然是頭朝上、尾巴朝下『站著』在水裡游泳喔！"],

    // ===== 4. 蝦蟹貝殼與軟體好友 (#061 ~ #080) =====
    ["f061","invert","聰明小章魚",2,18,45,"octopus","#F43F5E","#FDA4AF","spots","超級天才！有 3 顆心臟和 9 個大腦（每隻腳都有一個小腦袋），還會自己轉開玻璃瓶蓋呢！"],
    ["f062","invert","閃電藍環章魚",4,8,15,"octopus","#FDE047","#2563EB","ring","小小一隻但生氣時會亮出超酷的螢光藍圈圈警告大家：『我有劇毒，千萬別摸我喔！』"],
    ["f063","invert","變色小花枝",2,15,35,"octopus","#FB923C","#FEF3C7","stripe","海底變色龍！皮膚可以在一秒內變出波浪跑馬燈圖案來催眠獵物或隱身躲藏！"],
    ["f064","invert","火箭小透抽",2,18,38,"octopus","#F472B6","#FCE7F3","grad","身體像流線型小火箭，把水從漏斗用力噴出去就能像噴射機一樣快速倒退飛走！"],
    ["f065","invert","深海大王烏賊",5,180,480,"octopus","#DC2626","#FCA5A5","glow","眼睛長得跟籃球一樣大！是真實存在深海裡的傳說巨獸，連抹香鯨都跟牠交過手喔！"],
    ["f066","invert","夢幻粉紅水母",2,10,28,"jelly","#F472B6","#FBCFE8","glow","身體 95% 都是水，沒有骨頭也沒有腦袋，卻能像芭蕾舞者一樣在海裡優雅開合漂浮！"],
    ["f067","invert","四葉草海月水母",2,12,26,"jelly","#BAE6FD","#FFFFFF","ring","透明的傘蓋中間有四個像幸運草一樣的圓圈圈，那其實是牠可愛的小胃喔！"],
    ["f068","invert","許願幸運海星",2,10,24,"shell","#F59E0B","#FEF08A","spots","五隻手臂的尾端都有感光小眼睛！如果不小心斷了一隻手臂，還能慢慢再長出一隻新的！"],
    ["f069","invert","圓刺小海膽",2,6,14,"shell","#581C87","#C084FC","spots","全身長滿像小針一樣的刺，其實牠是靠細細的小管足慢慢爬行，最愛吃香噴噴的昆布！"],
    ["f070","invert","軟Q小海參",1,12,28,"long","#78350F","#D6D3D1","spots","海底最棒的吸塵器！每天吞進沙子把裡面的營養吃掉，再排出乾乾淨淨的細沙保護海洋！"],
    ["f071","invert","換殼寄居蟹",1,5,12,"crab","#EA580C","#FED7AA","spots","因為屁股軟軟的需要找空貝殼當房子！長大時還會跟朋友排隊，按照大小順序一起換大房子！"],
    ["f072","invert","揮手招潮蟹",1,3,7,"crab","#EF4444","#FECACA","belly","公螃蟹有一隻超級巨大的大螯，會在泥灘上不停上下揮動，好像在說『哈囉～快來看我！』"],
    ["f073","invert","霸氣帝王蟹",4,40,95,"crab","#DC2626","#FDBA74","spots","住在冰冷的深海裡，腳張開比大西瓜還寬！數數看，其實牠露在外面走路的腳只有 6 隻喔！"],
    ["f074","invert","紅袍大龍蝦",3,25,60,"crab","#B91C1C","#FDE047","stripe","有著兩根比身體還長的觸鬚當探測器！遇到危險時會用力甩尾巴，咻一下向後彈射逃跑！"],
    ["f075","invert","跳跳小草蝦",1,10,20,"crab","#059669","#A7F3D0","stripe","穿著墨綠條紋衣的小蝦米，白天喜歡鑽進沙子裡睡午覺，晚上才出來開派對找宵夜！"],
    ["f076","invert","櫻花小蝦",2,3,6,"crab","#FB7185","#FFE4E6","glow","小小透明的粉紅身體裡藏著好多發光點，成群在海裡就像飄落的浪漫櫻花瓣！"],
    ["f077","invert","躲沙小文蛤",1,4,8,"shell","#D6D3D1","#78716C","stripe","會伸出白白胖胖的『斧足』，幾秒鐘就能咻一下把自己挖洞埋進沙灘裡藏起來！"],
    ["f078","invert","拍手小干貝",2,8,15,"shell","#F97316","#FFEDD5","stripe","扇子形狀的殼超級漂亮！而且牠竟然會把殼一開一合『拍手噴水』，像蝴蝶一樣在海裡飛游！"],
    ["f079","invert","閃亮珍珠貝",4,10,18,"shell","#E0E7FF","#F472B6","glow","當小小沙粒跑進殼裡不舒服時，貝殼就會分泌亮晶晶的珍珠質把它包起來，變成圓潤珍珠！"],
    ["f080","invert","活化石鸚鵡螺",4,14,24,"shell","#F59E0B","#FEF3C7","stripe","在地球上住了 5 億年比恐龍還古老！殼裡面像潛水艇一樣有一格格氣室，能控制浮起來或沉下去！"],

    // ===== 5. 深海奇觀與夢幻神獸 (#081 ~ #100) =====
    ["f081","deep","提燈鮟鱇魚",3,20,55,"deep","#312E81","#FDE047","glow","頭頂垂著一顆會自己發亮的小燈籠！在伸手不見五指的深海裡，靠燈籠吸引好奇的小魚靠近！"],
    ["f082","deep","長帶皇帶魚",4,150,420,"long","#E2E8F0","#EF4444","stripe","頭頂有鮮紅色的長冠毛，身體像一條銀色長緞帶，因為長得像龍，古人常把牠當成海龍王！"],
    ["f083","deep","委屈水滴魚",3,18,32,"puffer","#FBCFE8","#F472B6","belly","在深海裡其實長得很正常，但一離開高壓深海，軟軟果凍般的身體就會塌下來，變成超好笑的委屈臉！"],
    ["f084","deep","透明桶眼魚",4,10,18,"deep","#1E3A8A","#34D399","glow","整顆頭頂像透明玻璃罩一樣！裡面那兩顆綠油油發亮的球其實是牠可以向上旋轉的大眼睛！"],
    ["f085","deep","小飛象章魚",4,15,28,"octopus","#F9A8D4","#FCE7F3","belly","頭頂長著一對像小飛象一樣的大耳朵鰭，拍動耳朵在深海裡慢悠悠飛翔，萌翻全世界！"],
    ["f086","deep","遠古腔棘魚",5,90,170,"deep","#1E40AF","#93C5FD","spots","大家原本以為牠跟恐龍一起滅絕了，結果後來在深海奇蹟發現！魚鰭像四隻小腳一樣可以划動！"],
    ["f087","deep","披風吸血烏賊",4,18,32,"octopus","#7F1D1D","#38BDF8","glow","名字聽起來可怕，其實只吃飄落的海洋小碎屑！遇到敵人會噴出像星星一樣的藍色發光黏液！"],
    ["f088","deep","大嘴巨口鯊",5,200,480,"shark","#334155","#94A3B8","glow","非常稀有的神秘大鯊魚！嘴巴張開超大，裡面有一圈會發光的銀色嘴唇，專門吸引小蝦游進來！"],
    ["f089","deep","毛茸茸雪人蟹",4,10,18,"crab","#F8FAFC","#BAE6FD","grad","兩隻大螯長滿雪白毛茸茸的絲，看起來像小雪人！牠會在毛上『種』好吃的微生物來當點心！"],
    ["f090","deep","星辰翻車魚寶寶",3,5,12,"puffer","#7DD3FC","#FEF08A","spots","剛出生的曼波魚寶寶只有米粒大，全身長滿像小星星一樣可愛的尖刺，跟長大差了十萬八千里！"],
    ["f091","deep","冰海小天使",4,2,5,"jelly","#E0F2FE","#F472B6","glow","住在冰冷北極海的透明小精靈，揮動兩片像小翅膀的鰭在水中飛舞，肚子裡還閃著粉紅小心臟！"],
    ["f092","deep","彩虹獨角鯨",5,200,450,"shark","#A5F3FC","#F472B6","glow","北極海裡的真實獨角獸！長長螺旋狀的『角』其實是牠向左上方長出來的一顆超長門牙喔！"],
    ["f093","deep","黃金錦鯉王",5,45,95,"goldfish","#FACC15","#FEF08A","crown","傳說中全身散發純金光芒的夢幻大錦鯉！據說釣到牠的小朋友，一整天都會有超級好運氣！"],
    ["f094","deep","水晶星光水母",4,15,35,"jelly","#C084FC","#67E8F9","glow","像水晶吊燈一樣在深海裡閃耀七彩霓虹光，其實很多深海生物真的會用生物螢光互相溝通喔！"],
    ["f095","deep","星光皇家海馬",4,12,24,"seahorse","#818CF8","#FDE047","crown","戴著閃亮小星冠的夢幻海馬，每次搖動捲捲尾巴，水裡就會冒出一串亮晶晶的星塵泡泡！"],
    ["f096","deep","七彩龍王魚",5,50,110,"tropical","#EC4899","#38BDF8","crown","魚鱗像彩虹寶石一樣會隨陽光變色，游過的地方還會留下一道細細的夢幻彩虹水波！"],
    ["f097","deep","泡泡河豚王",4,22,42,"puffer","#38BDF8","#FDE047","crown","會吹出大大彩虹泡泡的可愛河豚國王，生氣鼓起來時圓滾滾的，反而讓大家更想戳戳牠！"],
    ["f098","deep","月光銀翼飛魚",4,28,50,"tropical","#C7D2FE","#FDE68A","glow","只有在月光閃耀的水面才會現身！展開半透明銀色翅膀躍出水面時，就像一顆滑過夜空的流星！"],
    ["f099","deep","人魚之心珍珠貝",5,16,28,"shell","#F472B6","#FEF08A","crown","裡面藏著一顆粉紅愛心形狀的發光珍珠！傳說是海洋小人魚最喜歡收藏的夢幻寶物！"],
    ["f100","deep","傳說七彩神龍魚",5,120,300,"long","#F59E0B","#EC4899","crown","圖鑑第 100 號終極傳說神獸！乘著彩虹浪花從池底躍出，只有最有耐心的釣魚大師才遇得到！"]
  ];

  // 轉成完整物件（含權重、經驗、幸運金幣、可愛台詞）
  const RARITY_CFG = {
    1: { weight: 28, exp: 5,  coins: 0, label: "常見" },
    2: { weight: 20, exp: 7,  coins: 0, label: "普通" },
    3: { weight: 13, exp: 9,  coins: 1, label: "稀有" },
    4: { weight: 7,  exp: 12, coins: 1, label: "超稀有" },
    5: { weight: 3,  exp: 18, coins: 2, label: "傳說級" }
  };

  const FISH_CATALOG = RAW_FISH.map((row, idx) => {
    const [id, cat, name, rarity, minCm, maxCm, shape, c1, c2, pattern, fact] = row;
    const rc = RARITY_CFG[rarity] || RARITY_CFG[1];
    return {
      num: idx + 1,
      code: `#${String(idx + 1).padStart(3, "0")}`,
      id,
      cat,
      name,
      rarity,
      rarityLabel: rc.label,
      weight: rc.weight,
      exp: rc.exp,
      coins: rc.coins,
      minCm,
      maxCm,
      shape,
      c1,
      c2,
      pattern,
      fact
    };
  });

  // 真實生態魚類照片呈現器（載入 ./fish_img/fXXX.webp，若圖片載入失敗自動退回 SVG 備援）
  function renderFishIllustrationSVG(fish, sizePx = 96) {
    if (!fish) return "";
    const w = Math.round(sizePx);
    const h = Math.round(sizePx * 0.76);
    const radius = sizePx >= 110 ? "rounded-2xl" : "rounded-xl";
    const border = sizePx >= 110 ? "border-4 border-white shadow-lg" : "border-2 border-white shadow-sm";
    return `
      <div class="inline-flex items-center justify-center overflow-hidden bg-gradient-to-b from-sky-100 to-cyan-50 ${radius} ${border} select-none"
           style="width:${w}px; height:${h}px;">
        <img src="./fish_img/${fish.id}.webp"
             alt="${fish.name}"
             loading="lazy"
             decoding="async"
             draggable="false"
             class="w-full h-full object-contain pointer-events-none" />
      </div>
    `;
  }

  function renderFishFallbackSVG(fish, sizePx = 96) {
    if (!fish) return "";
    const { shape, c1, c2, pattern, id } = fish;
    const gid = `fg_${id}_${Math.floor(Math.random() * 9999)}`;

    const crownSvg = pattern === "crown"
      ? `<path d="M50,18 L55,28 L63,20 L67,29 L73,20 L70,32 L51,32 Z" fill="#FACC15" stroke="#D97706" stroke-width="2" stroke-linejoin="round" />`
      : "";
    const glowFilter = pattern === "glow"
      ? `<circle cx="60" cy="48" r="36" fill="${c2}" opacity="0.22" />`
      : "";
    const eye = (cx, cy, r = 5.2) => `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.5"/>
      <circle cx="${cx + 1.2}" cy="${cy - 0.5}" r="${(r * 0.55).toFixed(1)}" fill="#0F172A"/>
      <circle cx="${cx + 2.2}" cy="${cy - 1.8}" r="${(r * 0.22).toFixed(1)}" fill="#FFFFFF"/>
    `;
    const blush = (cx, cy) => `<ellipse cx="${cx}" cy="${cy}" rx="4.5" ry="2.6" fill="#FB7185" opacity="0.45"/>`;

    let body = "";
    if (shape === "tropical" || shape === "goldfish") {
      const isRound = shape === "goldfish";
      const rx = isRound ? 30 : 32;
      const ry = isRound ? 24 : 21;
      const tail = isRound
        ? `<path d="M32,48 C18,32 10,36 14,48 C10,60 18,64 32,48 Z" fill="${c2}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
           <path d="M28,48 C14,26 4,34 12,48 C4,62 14,70 28,48 Z" fill="${c1}" opacity="0.7" stroke="#1E293B" stroke-width="1.8"/>`
        : `<path d="M32,48 L12,30 C16,42 16,54 12,66 Z" fill="${c2}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>`;
      const dorsal = isRound
        ? `<path d="M46,27 Q62,16 74,28" fill="${c2}" stroke="#1E293B" stroke-width="2"/>`
        : `<path d="M42,30 Q60,12 80,31 Z" fill="${c2}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>`;
      let pat = "";
      if (pattern === "stripe") {
        pat = `<path d="M52,29 Q56,48 52,67" stroke="${c2}" stroke-width="6.5" fill="none" stroke-linecap="round"/>
               <path d="M68,29 Q72,48 68,67" stroke="${c2}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      } else if (pattern === "spots") {
        pat = `<circle cx="48" cy="44" r="4.5" fill="${c2}"/><circle cx="62" cy="54" r="4" fill="${c2}"/><circle cx="56" cy="37" r="3.5" fill="${c2}"/>`;
      } else if (pattern === "belly") {
        pat = `<path d="M38,54 Q62,72 86,54 Q62,62 38,54 Z" fill="${c2}" opacity="0.9"/>`;
      }
      body = `
        ${tail}${dorsal}
        <ellipse cx="62" cy="48" rx="${rx}" ry="${ry}" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.4"/>
        ${pat}
        <path d="M58,52 Q48,60 54,66 Q65,62 64,53" fill="${c2}" stroke="#1E293B" stroke-width="1.8"/>
        ${eye(78, 43)}${blush(74, 52)}
        <path d="M84,53 Q88,55 91,51" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
      `;
    } else if (shape === "puffer") {
      body = `
        <path d="M24,48 L10,38 L14,48 L10,58 Z" fill="${c2}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="60" cy="48" r="28" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.5"/>
        <path d="M36,56 Q60,76 84,56 Q60,66 36,56 Z" fill="${c2}" opacity="0.88"/>
        ${pattern === "spots" ? `<circle cx="44" cy="38" r="3.5" fill="${c2}"/><circle cx="58" cy="30" r="3.2" fill="${c2}"/><circle cx="48" cy="54" r="3" fill="${c2}"/>` : ""}
        <path d="M54,20 L58,13 L62,20 M72,24 L78,18 L79,26 M40,26 L34,20 L43,23 M84,38 L92,36 L86,44" stroke="#1E293B" stroke-width="1.8" fill="${c1}" stroke-linejoin="round"/>
        ${eye(74, 42, 5.8)}${blush(70, 52)}
        <circle cx="84" cy="50" r="3.2" fill="#FB7185" stroke="#1E293B" stroke-width="1.6"/>
      `;
    } else if (shape === "shark") {
      body = `
        <path d="M30,48 L10,28 C16,42 16,54 10,66 Z" fill="${c1}" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M54,28 L66,10 L74,29 Z" fill="${c1}" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M26,48 C34,28 74,24 98,46 C86,66 42,66 26,48 Z" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.5"/>
        <path d="M38,54 Q66,64 94,49 Q70,54 38,54 Z" fill="${c2}"/>
        ${pattern === "spots" ? `<circle cx="50" cy="40" r="3.2" fill="${c2}"/><circle cx="62" cy="36" r="2.8" fill="${c2}"/><circle cx="72" cy="40" r="2.6" fill="${c2}"/>` : ""}
        ${pattern === "stripe" ? `<path d="M52,32 L50,46 M62,30 L60,46 M72,32 L70,44" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>` : ""}
        ${eye(82, 42, 4.8)}${blush(78, 50)}
        <path d="M82,53 Q89,56 95,50" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
      `;
    } else if (shape === "long") {
      body = `
        <path d="M14,56 C26,34 44,68 62,44 C76,26 88,36 98,44 C90,56 76,58 64,62 C44,70 28,50 14,56 Z" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
        ${pattern === "spots" ? `<circle cx="38" cy="50" r="3" fill="${c2}"/><circle cx="56" cy="52" r="3" fill="${c2}"/><circle cx="74" cy="44" r="3" fill="${c2}"/>` : ""}
        ${pattern === "stripe" ? `<path d="M30,44 Q52,32 76,34" stroke="${c2}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ""}
        ${eye(86, 42, 4.5)}${blush(83, 49)}
      `;
    } else if (shape === "ray") {
      body = `
        <path d="M30,52 Q14,66 8,78" fill="none" stroke="${c1}" stroke-width="4" stroke-linecap="round"/>
        <path d="M24,48 C34,20 76,18 96,48 C76,78 34,76 24,48 Z" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.4"/>
        ${pattern === "spots" ? `<circle cx="48" cy="42" r="3.5" fill="${c2}"/><circle cx="62" cy="56" r="3.5" fill="${c2}"/><circle cx="54" cy="54" r="2.8" fill="${c2}"/>` : ""}
        ${eye(74, 41, 4.5)}${eye(74, 55, 4.5)}
        <path d="M84,45 Q88,48 84,51" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
      `;
    } else if (shape === "seahorse") {
      body = `
        <path d="M62,20 C76,20 82,32 72,42 C64,50 74,62 66,74 C58,84 44,80 46,70 C48,64 56,66 54,72" fill="none" stroke="${c1}" stroke-width="14" stroke-linecap="round"/>
        <path d="M62,20 C76,20 82,32 72,42 C64,50 74,62 66,74 C58,84 44,80 46,70 C48,64 56,66 54,72" fill="none" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M74,28 L88,30 L74,35 Z" fill="${c1}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
        <path d="M52,38 Q42,46 54,54" fill="${c2}" stroke="#1E293B" stroke-width="2"/>
        ${eye(68, 28, 4.4)}${blush(66, 35)}
      `;
    } else if (shape === "octopus") {
      body = `
        <path d="M36,56 C24,66 22,78 32,78 M46,60 C38,72 42,82 50,78 M60,62 C58,74 64,84 70,78 M74,60 C82,72 88,78 82,82 M84,54 C94,62 96,74 88,74"
              fill="none" stroke="${c1}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="60" cy="40" r="24" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.4"/>
        ${pattern === "ring" ? `<circle cx="46" cy="34" r="4.5" fill="none" stroke="${c2}" stroke-width="2.5"/><circle cx="72" cy="30" r="4" fill="none" stroke="${c2}" stroke-width="2.5"/>` : ""}
        ${eye(51, 42, 5)}${eye(69, 42, 5)}${blush(45, 50)}${blush(75, 50)}
        <path d="M56,50 Q60,54 64,50" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
      `;
    } else if (shape === "jelly") {
      body = `
        <path d="M40,52 Q36,68 42,82 M52,54 Q56,70 50,84 M66,54 Q62,70 68,84 M78,52 Q84,68 76,82"
              fill="none" stroke="${c2}" stroke-width="4" stroke-linecap="round"/>
        <path d="M28,52 C28,22 92,22 92,52 C82,58 72,50 60,56 C48,50 38,58 28,52 Z" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.2"/>
        ${pattern === "ring" ? `<circle cx="52" cy="36" r="4" fill="none" stroke="#FFFFFF" stroke-width="2"/><circle cx="68" cy="36" r="4" fill="none" stroke="#FFFFFF" stroke-width="2"/>` : ""}
        ${eye(51, 42, 4.2)}${eye(69, 42, 4.2)}${blush(46, 48)}${blush(74, 48)}
      `;
    } else if (shape === "crab") {
      body = `
        <path d="M36,56 L18,64 M38,62 L22,74 M84,56 L102,64 M82,62 L98,74" stroke="${c1}" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M36,44 C22,34 18,22 28,18 C34,16 36,24 30,28 C38,28 42,36 42,42" fill="${c1}" stroke="#1E293B" stroke-width="2.2"/>
        <path d="M84,44 C98,34 102,22 92,18 C86,16 84,24 90,28 C82,28 78,36 78,42" fill="${c1}" stroke="#1E293B" stroke-width="2.2"/>
        <ellipse cx="60" cy="54" rx="26" ry="18" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.4"/>
        ${eye(50, 44, 4.8)}${eye(70, 44, 4.8)}${blush(44, 54)}${blush(76, 54)}
        <path d="M55,56 Q60,60 65,56" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>
      `;
    } else if (shape === "shell") {
      body = `
        <path d="M60,18 C86,18 96,42 86,66 L60,78 L34,66 C24,42 34,18 60,18 Z" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M60,22 L60,72 M46,26 L54,70 M74,26 L66,70" stroke="${c2}" stroke-width="2.2" opacity="0.7"/>
        ${pattern === "glow" || pattern === "crown" ? `<circle cx="60" cy="52" r="9" fill="#FFFFFF" stroke="#F472B6" stroke-width="2"/>` : `${eye(51, 48, 4.4)}${eye(69, 48, 4.4)}`}
      `;
    } else {
      // deep（發光深海魚含小燈籠）
      body = `
        <path d="M68,28 Q84,8 94,24" fill="none" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="95" cy="27" r="6" fill="#FEF08A" stroke="#F59E0B" stroke-width="1.6"/>
        <circle cx="95" cy="27" r="10" fill="#FEF08A" opacity="0.35"/>
        <path d="M30,48 L12,34 L16,48 L12,62 Z" fill="${c1}" stroke="#1E293B" stroke-width="2.2"/>
        <ellipse cx="60" cy="48" rx="30" ry="23" fill="url(#${gid})" stroke="#1E293B" stroke-width="2.4"/>
        ${eye(74, 42, 5.4)}
        <path d="M72,56 Q82,58 88,52" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      `;
    }

    return `
      <svg width="${sizePx}" height="${Math.round(sizePx * 0.84)}" viewBox="0 0 120 96" class="overflow-visible select-none drop-shadow-sm">
        <defs>
          <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${c1}" />
            <stop offset="100%" stop-color="${c2}" />
          </linearGradient>
        </defs>
        ${glowFilter}
        ${body}
        ${crownSvg}
      </svg>
    `;
  }

  global.FISH_CATEGORIES = FISH_CATEGORIES;
  global.FISH_CATALOG = FISH_CATALOG;
  global.renderFishIllustrationSVG = renderFishIllustrationSVG;
  global.renderFishCartoonSVG = renderFishFallbackSVG;
})(window);
