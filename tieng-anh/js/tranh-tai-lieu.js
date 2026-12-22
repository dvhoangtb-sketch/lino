/* HÌNH THẬT TRONG TÀI LIỆU cho các từ đã có từ trước (anh dặn 22/12/2026: lấy hình ở file tài liệu cho chân thật).
   Mỗi mục: từ = tên hình trong img/i/cam-<tên>.webp; bỏ "= tên" khi tên hình trùng với từ. Từ không ghi ở đây giữ hình vẽ cũ vì tài liệu không có hình khớp.
   Chỉ đổi các bài unit-…, bài cam-… đã ghi sẵn hình. File này nạp sau mọi file bài học, trước art.js. */
window.TRANH = (n, text) => {
  const m = {}, dung = new Set(), cu = {};
  for (const x of text.split(';').map(s => s.trim()).filter(Boolean)) { const [en, p] = x.split('=').map(s => s.trim()); m[en] = 'cam-' + (p || en.toLowerCase().replace(/ /g, '-')); }
  for (const u of LOPS[n].units) {
    if (u.id.startsWith('cam-')) continue;
    for (const w of u.w) if (m[w[0]]) { cu[w[3]] ||= m[w[0]]; if (u.pic === w[3]) u.pic = m[w[0]]; w[3] = m[w[0]]; dung.add(w[0]); }
    if (cu[u.pic]) u.pic = cu[u.pic];
  }
  TRANH.thua ||= []; for (const en in m) if (!dung.has(en)) TRANH.thua.push(`lớp ${n}: ${en}`); /* kiem-tra.js báo các từ ghi nhầm */
};

TRANH(1, `bike; book; cake; car; cat; cup; apple; bag=bag-brown; hat; desk; dog; door; duck; milk; pen; pencil; garden; girl; horse; bus; run; sun; lake; leaf; bananas=banana; football; water; water bottle`);

TRANH(2, `pasta; pizza; popcorn; kite; bike; river; rain; zebra; zoo=zoo-monkey; driving=drive; riding=ride; sliding=slide; cake; grapes; fox; jam=jam-jar; juice; volleyball; village; tent; teapot; blanket; shoes`);

TRANH(3, `friend=friends; teacher; ear=ears; eye; nose; hand=hands; cooking=cook; dancing=dance; drawing=draw-house; painting=paint; running=run; singing=sing; swimming=swim; walking=walk;
  school; classroom; library; playground; art room; computer room; gym; music room; stand up; sit down; go out; school bag; book; notebook; pen; pencil; pencil case; ruler; eraser;
  play football; play basketball=basketball; play badminton; play volleyball=volleyball; play table tennis=play-tt; play chess=chess; do word puzzles=word-puzzle; chat with friends=chat; family; cook=chef; doctor; singer;
  house; living room; chair; bed; desk; door; bread; rice; juice; milk; water; cat; dog; bird; toy=toys; car; bus; train; plane; kite;
  reading=read; writing; drawing a picture=draw; listening to music=headphones; watching TV=watch-tv; playing basketball=play-basketball; park; cycling=cycle; flying a kite=fly-kite; playing badminton=badminton-boy; skating; skipping=skip; horse`);

TRANH(4, `o'clock=gio-9; get up; have breakfast=breakfast; go to school; do homework=homework; have dinner=dinner; go to bed; Monday; Tuesday; Wednesday; Thursday; Friday; Saturday; Sunday; study at school=study; listen to music=listen-music; do housework=housework; watch TV;
  January; February; March; April; May; June; July; September; October; November; December; birthday; party; grapes=grapes-plate; jam=jam-jar; juice; lemonade; water;
  cook=cook-girl; swim=swim-red; draw a picture=draw; play the piano=play-piano; play the guitar=play-guitar; ride a bike=ride-bike; ride a horse=ride-horse; roller skate;
  city; town; village; mountains; garden; playground=playground-2; building; computer room=computer-room-2; art; English=english-book; history and geography=history-geography; IT; maths=maths-book; music=music-book; PE; science; Vietnamese=vietnamese-book;
  English teacher; maths teacher; painter; singer; sports day; beach; campsite; countryside; Bangkok; London; Sydney; Tokyo; street; doctor; actor; hospital; farm; cook meals=cook; watch films=watch-film; sunny; rainy=rain; windy; bakery; cinema; sports centre; skirt; T-shirt=t-shirt-red;
  telling a story=evening; putting up a tent=put-up-tent; building a campfire=campfire; dancing around the campfire=campfire-dance; taking a photo=take-photo; help with the cooking=help-cook`);

TRANH(5, `city=city-tall; class; countryside=country-house; dolphin; pink; sandwich; table tennis=tt-table; building=flats; flat; house=house-red; tower; American; Japanese; Malaysian; active; clever; helpful;
  go for a walk=go-walk; play the violin=violin; surf the Internet=surf-internet; water the flowers=water-flowers; firefighter; gardener; reporter; writer; grow flowers; report the news=report-news; teach children=teach; write stories;
  do projects=do-project; play games; read books; solve maths problems=solve-maths; fun; interesting; crayon=crayons; glue stick; pencil sharpener=sharpener; set square; aquarium; campsite; funfair; theatre; dance around=campfire-dance; listen to music=headphones; play chess=play-chess-2; watch the fish=watch-fish;
  pagoda; lake=hoan-kiem; theme park; plant trees=plant-tree; visit the buildings=old-buildings; walk around the lake=walk-lake; eat vegetables=vegetables; by bus=bus; go to the dentist=dentist; bridge=golden-bridge; river; practise swimming=swimming; sing beautifully=sing-stand; run fast=race`);
