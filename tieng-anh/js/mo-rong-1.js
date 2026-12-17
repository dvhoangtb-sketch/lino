/* HOẠT ĐỘNG MỞ RỘNG lớp 1, 2, 3. Câu chữ do Lino tự viết theo mẫu câu của từng Unit. Cách viết mỗi dòng:

   # unit-1                              bài nào
   ! điều cần nhớ|câu ví dụ              (mục Ghi nhớ)
   ? câu có ___|đúng;sai;sai             (mục Ngữ pháp; đáp án đúng luôn viết đầu, web tự trộn)
   = câu hỏi|trả lời đúng;sai;sai        (mục Hỏi và đáp)
   x câu có [từ sai>từ đúng]             (mục Tìm lỗi sai; chỉ một từ)
   o từ khác loại;từ;từ;từ|vì sao        (mục Từ khác loại)
   d câu / câu / câu / câu               (mục Xếp hội thoại; Mia nói trước, Nam đáp)
   p đoạn văn|T câu đúng;F câu sai       (mục Đọc hiểu) */
window.MORONG = {};
window.MR = (n, text) => {
  const L = MORONG[n] ||= {}; let u = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim(); if (!line) continue;
    if (line.startsWith('# ')) { u = L[line.slice(2)] = { note: [], q: [], a: [], x: [], o: [], d: [], p: [], s: [] }; continue; }
    const k = line[0], [p, q = ''] = line.slice(2).split('|').map(s => s.trim()), list = q.split(';').map(s => s.trim());
    if (k === '!') u.note.push([p, q]);
    else if (k === '?') u.q.push({ s: p, o: list });
    else if (k === '=') u.a.push({ s: p, o: list });
    else if (k === 'x') { const m = /\[([^>]+)>([^\]]+)\]/.exec(p); u.x.push({ s: p.replace(m[0], m[1]), bad: m[1], good: m[2], at: p.slice(0, m.index).split(' ').length - 1, ok: p.replace(m[0], m[2]) }); }
    else if (k === 'o') u.o.push({ o: p.split(';').map(s => s.trim()), why: q });
    else if (k === 'd') u.d.push(p.split(' / '));
    else if (k === 's') for (const y of p.split(';')) { const [w, n] = y.trim().split(':'); u.s.push({ w: w.replace(/-/g, ''), p: w.split('-'), n: +n }); }
    else if (k === 'p') u.p.push({ s: p, t: list.map(s => [s.slice(2), s[0] === 'T']) });
    else throw new Error('mo-rong: dòng lạ: ' + line);
  }
};

MR(1, `
# unit-1
! Giới thiệu tên mình: Hi, I'm + tên.|Hi, I'm Mia.
? Hi, ___ Nam.|I'm;is;my
? I have a ___.|ball;bye;hi
? This is ___ bike.|my;I;am
= Hi, I'm Mia.|Hi, Mia. I'm Nam.;Bye, ball.;A red bike.
= Bye, Nam!|Bye, Mia!;My book.;I'm a ball.
o bye;ball;bike;book|bye là lời chào, ba từ kia là đồ vật
# unit-2
! Nói mình có gì: I have a + đồ vật.|I have a cat.
? I ___ a car.|have;am;is
? I have ___ cup.|a;my a;two
= What's this?|It's a cake.;I'm a cake.;Bye, cake.
o cat;cup;car;cake|cat là con vật
# unit-3
! Giới thiệu đồ của mình: This is my + đồ vật.|This is my hat.
? This ___ my bag.|is;am;have
? This is ___ apple.|my;I;me
= Is this your hat?|Yes, it's my hat.;Yes, I'm a hat.;Bye, hat.
o apple;bag;hat;can|apple là thứ ăn được
# unit-4
! Nói đây là cái gì, con gì: This is a + tên.|This is a duck.
? This is ___ dog.|a;my a;I
? ___ is a door.|This;I;Hi
= What's this?|It's a duck.;I'm fine.;Bye, duck.
o desk;dog;duck;cat|desk là đồ vật, ba từ kia là con vật
o duck;desk;door;bag|duck là con vật
# unit-5
! Nói mình thích ăn, uống gì: I like + món.|I like chicken.
? I ___ milk.|like;am;is
? I like ___.|fish;hi;bye
= Do you like chips?|Yes, I like chips.;I'm chips.;This is my hat.
o milk;chips;chicken;fish|milk để uống, ba món kia để ăn
# unit-6
! Nói màu đứng trước đồ vật: It's a red + đồ vật.|It's a red pen.
? It's a ___ pencil.|red;pen;bell
? ___ a red bell.|It's;I'm;My
= What colour is the pen?|It's red.;It's a pen.;I'm six.
o red;pen;pencil;bell|red là màu sắc
# unit-7
! Nói có cái gì ở đó: There's a + tên.|There's a garden.
? ___ a goat.|There's;I'm;Hi
? There's ___ gate.|a;my a;two
= What's in the garden?|There's a goat.;I'm a garden.;Bye, gate.
o goat;garden;gate;door|goat là con vật
# unit-8
! Câu mời chạm vào bộ phận cơ thể: Touch your + bộ phận.|Touch your hand.
? ___ your head.|Touch;Is;Have
? Look ___ the horse.|at;in;is
= Touch your hair.|OK! This is my hair.;I like milk.;Bye, horse.
o horse;hair;hand;head|horse là con vật, ba từ kia là bộ phận cơ thể
# unit-9
! Từ hai thứ trở lên thì thêm s: one pot, two pots.|How many pots? Two.
? How many ___? Two.|clocks;clock;a clock
? One mop, two ___.|mops;mop;a mop
= How many locks?|Two locks.;A red lock is.;I'm a lock.
o two;pots;mops;locks|two là số đếm
# unit-10
! Chỉ vật hoặc người ở xa: That's a + tên.|That's a monkey.
? ___ a mouse.|That's;I'm;Two
? That's ___ mother.|my;a my;I
= What's that?|That's a monkey.;I'm fine.;Two monkeys bye.
o mango;monkey;mouse;horse|mango là quả, ba từ kia là con vật
# unit-11
! Nói bạn ấy đang làm gì: She's + từ có đuôi ing.|She's running.
? She's ___ to the bus.|running;run;runs a
? Look ___ the sun.|at;on;is
= Look! What's that?|That's a truck.;I'm a truck.;Two run.
o sun;bus;truck;car|sun ở trên trời, ba từ kia là xe
# unit-12
! Mời bạn nhìn cái gì: Look at the + tên.|Look at the lake.
? Look at ___ lion.|the;a the;is
? ___ at the leaf.|Look;Have;Like
= Look at the lion!|Oh, it's big!;I'm a lemon.;Bye, two.
o lion;leaf;lemons;lake|lion là con vật
# unit-13
! Nói bạn ấy đang ăn gì: She's having… (bạn gái), He's having… (bạn trai).|He's having noodles.
? She's ___ bananas.|having;have;is
? Nam is a boy. ___ having nuts.|He's;She's;It
= What's Mia having?|She's having noodles.;He's a noodle.;I'm nuts.
o monkey;noodles;nuts;bananas|monkey là con vật, ba từ kia là đồ ăn
# unit-14
! Nói mình nhìn thấy gì: I can see a + tên.|I can see a tiger.
? I can ___ a turtle.|see;sees;is
? I ___ see a top.|can;am;have
= What can you see?|I can see a tiger.;I like milk.;My name's Nam.
o top;tiger;turtle;lion|top là đồ chơi, ba từ kia là con vật
# unit-15
! Mời bạn chỉ vào đâu: Point to your + bộ phận.|Point to your face.
? Point ___ your foot.|to;in;is
? This is my ___.|father;point;to
= Who's this?|This is my father.;It's a foot.;Two faces.
o football;face;foot;hand|football là đồ chơi, ba từ kia là bộ phận cơ thể
# unit-16
! Hỏi có bao nhiêu: How many + từ có s.|How many windows can you see?
? Wash your ___, please.|hands;waters;window
? How many ___ can you see?|windows;window;water
= How many windows can you see?|I can see two windows.;I like water.;Wash your hands.
o wash;water;window;water bottle|wash là việc làm, ba từ kia là đồ vật
`);

MR(2, `
# unit-1
! Khen món ăn ngon: The + món + is yummy.|The pizza is yummy.
? The pasta ___ yummy.|is;am;are
? The popcorn is ___.|yummy;a yummy;papaya
= Do you like the pizza?|Yes, it's yummy!;Yes, I'm a pizza.;It's a bike.
x The papaya [am>is] yummy.
o papaya;pasta;pizza;popcorn|papaya là quả
# unit-2
! Hỏi bạn ấy có đang làm không: Is she / Is he + từ đuôi ing?|Is she flying a kite? Yes, she is.
? Is she ___ a kite?|flying;fly;flies
? He's ___ a bike.|riding;ride;rides
= Is he riding a bike?|Yes, he is.;Yes, I am.;Yes, it's a bike.
x She's [play>playing] with a kitten.
o bike;kitten;koala;dog|bike là xe, ba từ kia là con vật
# unit-3
! Rủ bạn cùng làm: Let's + việc làm.|Let's look at the sea.
? ___ look at the sail.|Let's;Is;She
? Let's look ___ the sand.|at;to;in
= Let's look at the sea.|OK, let's go!;I'm the sea.;It's eleven.
x Let's [looking>look] at the sail.
o saw;sand;sea;sail|saw là dụng cụ, ba từ kia ở bãi biển
# unit-4
! Hỏi đáp về thứ nhìn thấy: What can you see? I can see…|I can see a river.
? What ___ you see?|can;is;are
? I can see ___ rainbow.|a;an;two
= What can you see?|I can see a road.;Yes, I can.;It's my road you.
x I can [sees>see] the rain.
o road;rain;rainbow;sun|road là đường đi, ba từ kia ở trên trời
# unit-5
! Đang làm việc gì: He's / She's + từ đuôi ing.|She's colouring a square.
? What is he ___?|doing;do;does
? She's ___ a queen.|drawing;draw;draws
= What is she doing?|She's colouring a square.;She's a question.;Yes, she is a doing.
x He's [answer>answering] a question.
o queen;square;quiz;question|queen là người
# unit-6
! an đứng trước a, e, i, o, u: an ox, an axe. Còn lại dùng a: a fox.|Is there an ox? Yes, there is.
? Is there ___ ox?|an;a;two
? Is there ___ box?|a;an;some a
? No, there ___.|isn't;is;am
= Is there a fox?|Yes, there is.;Yes, it's there a.;Yes, I am.
x Is there [a>an] axe?
o box;fox;ox;goat|box là đồ vật, ba từ kia là con vật
# unit-7
! Nhờ bạn đưa đồ, nhớ nói please: Pass me the…, please.|Pass me the jam, please.
? ___ me the juice, please.|Pass;Is;Like
? Pass ___ the jelly, please.|me;I;my
= Pass me the jam, please.|Here you are.;I'm a jam.;It's fourteen.
x Pass [my>me] the jacket, please.
o jacket;jam;jelly;juice|jacket là áo để mặc
# unit-8
! Hỏi bạn làm được không: Can you…? Yes, I can. / No, I can't.|Can you draw a van? Yes, I can.
? Can you ___ a village?|draw;drawing;draws
? No, I ___.|can't;can;not
= Can you draw a violin?|Yes, I can.;Yes, I am.;Yes, it is.
x Can you [drawing>draw] a van?
o van;volleyball;football;ball|van là xe, ba từ kia là bóng
# unit-9
! Nói mình muốn gì: I want some + đồ.|I want some yogurt.
? What ___ you want?|do;is;are
? I want ___ yams.|some;a;an
= What do you want?|I want some yogurt.;Yes, I do want you.;I'm yogurt.
x I [wants>want] some yellow beans.
o yo-yos;yams;yogurt;yellow beans|yo-yos là đồ chơi, ba từ kia ăn được
# unit-10
! Hỏi bạn có thích không: Do you like…? Yes, I do. / No, I don't.|Do you like the zoo? Yes, I do.
? ___ you like the zebra?|Do;Are;Is
? No, I ___.|don't;not;am
= Do you like the zoo?|Yes, I do.;Yes, I am.;Yes, it's a zip.
x [Are>Do] you like the zebu?
o zip;zebra;zebu;tiger|zip là khoá kéo, ba từ kia là con vật
# unit-11
! Nhiều người đang làm: They're + từ đuôi ing.|They're riding bikes.
? ___ sliding.|They're;They;Them
? They're ___ cars.|driving;drive;drives
= What are they doing?|They're hiking.;She's a car.;Yes, they can.
x They're [ride>riding] bikes.
o playground;riding;sliding;driving|playground là nơi chốn, ba từ kia là việc đang làm
# unit-12
! Một thứ dùng is, nhiều thứ dùng are: The cake is… The grapes are…|The grapes are on the table.
? The cake ___ on the table.|is;are;am
? The grapes ___ on the table.|are;is;am
? The cup is ___ the table.|on;at to;of
= Where's the cake?|It's on the table.;They're on the baby.;I'm on the cake.
x The grapes [is>are] on the table.
o baby;cake;grapes;pasta|baby là em bé, ba từ kia là đồ ăn
# unit-13
! Hỏi số nào: What number is it? It's + số.|What number is it? It's eleven.
? What ___ is it? It's fifteen.|number;colour;name
? It's ___. (14)|fourteen;thirteen;fifteen
? Twelve, ___, fourteen.|thirteen;eleven;fifteen
= What number is it?|It's thirteen.;It's a number my.;I'm a maths.
x What number [are>is] it?
o table;eleven;thirteen;fifteen|table là đồ vật, ba từ kia là số
# unit-14
! Hỏi tuổi người khác: How old is your…? He's… (nam), She's… (nữ).|How old is your sister? She's eleven.
? How ___ is your brother?|old;many;number
? This is my sister. ___ eleven.|She's;He's;They
= How old is your brother?|He's fourteen.;She's my mother.;It's a brother.
x This is my father. [She's>He's] tall.
o fourteen;brother;sister;father|fourteen là số, ba từ kia là người trong nhà
# unit-15
! Hỏi nhiều đồ ở đâu: Where are the + từ có s?|Where are the shoes? Over there.
? Where ___ the shirts?|are;is;am
? ___ are the shorts?|Where;Who;How old
= Where are the shoes?|Over there.;They're yummy.;Yes, they can.
x Where [is>are] the shoes?
o sharks;shirts;shorts;shoes|sharks là con vật, ba từ kia để mặc
# unit-16
! Chỉ chỗ: in (trong), on (trên), near (gần).|The turtle is near the tent.
? The teapot is ___ the table.|on;is;at to
? Is the blanket ___ the tent?|near;nears;and
= Is the turtle in the tent?|No, it isn't.;No, they can't.;No, I don't.
x The blanket [are>is] in the tent.
o turtle;tent;teapot;blanket|turtle là con vật, ba từ kia là đồ cắm trại
`);

MR(3, `
# starter
! Từ hai thứ trở lên thì thêm s: one book, two books.|I have two books.
? One, two, ___.|three;four;ten
? I can see five ___.|stars;star;a star
? I'm eight ___ old.|years;year;number
= How old are you?|I'm eight years old.;I have eight.;It's eight books.
x I have two [book>books].
o book;one;six;ten|book là đồ vật, ba từ kia là số
# unit-1
! Chào và hỏi thăm: How are you? I'm fine, thank you.|I'm fine, thank you.
? How ___ you?|are;is;am
? I ___ Mia.|am;is;are
? I'm ___, thank you.|fine;how;bye
= How are you?|I'm fine, thank you.;I'm Nam you.;Goodbye, how.
= Goodbye, Mia.|Bye, Nam.;Hello, fine.;I'm eight.
x How [is>are] you?
o goodbye;hello;hi;good morning|goodbye nói khi chia tay, ba lời kia nói khi gặp
d Hello. I'm Mia. / Hi, Mia. I'm Nam. / How are you, Nam? / I'm fine, thank you.
p Hi! I'm Lino. I'm a clock. This is Mia. Mia is fine today.|T Lino is a clock.;F Mia is a clock.;T Mia is fine.
# unit-2
! my = của tôi, your = của bạn. What's = What is.|What's your name? My name's Mia.
? What's ___ name?|your;you;I
? ___ name's Nam.|My;I;Me
? How old ___ you?|are;is;am
= What's your name?|My name's Mia.;I'm eight years old.;I'm fine, thank you.
= How old are you?|I'm nine years old.;My name's old.;It's my name.
x What's [you>your] name?
x I'm eight [year>years] old.
o name;my;your;his|name là tên, ba từ kia nghĩa là "của ai"
d Hi! What's your name? / My name's Nam. / How old are you, Nam? / I'm eight years old.
p Hello! My name's Mia. I'm eight years old. My friend is Nam. Nam is nine years old.|T Mia is eight years old.;F Nam is eight years old.;T Nam is Mia's friend.
# unit-3
! this chỉ người, vật ở gần; that chỉ người, vật ở xa.|This is my teacher. That is my friend.
? ___ is my teacher. (ở gần)|This;That;They
? Is that your friend? Yes, it ___.|is;isn't;are
? Is this Mr Long? No, it ___.|isn't;is;am
= Is that your teacher?|Yes, it is.;Yes, I am.;Yes, you are.
= Who's that?|That's my friend Nam.;It's blue.;I'm fine.
x This [are>is] my friend.
x Is that Mrs Hoa? Yes, it [isn't>is].
o this;friend;teacher;pupil|this không chỉ người, ba từ kia chỉ người
d Nam, this is my friend Tom. / Hi, Tom. Nice to meet you. / Is that your teacher, Nam? / Yes, it is. That's Mr Long.
p This is my friend Tom. He is eight. That is our teacher, Mrs Hoa. She is very nice.|T Tom is my friend.;F Mrs Hoa is eight.;T Mrs Hoa is a teacher.
# unit-4
! Câu bảo bạn làm bắt đầu bằng việc làm: Touch… Open…|Open your mouth.
? ___ your nose.|Touch;Is;Am
? ___ your mouth, please.|Open;Nose;This
? Is this your ___?|ear;open;touch
= Is this your hand?|Yes, it is.;Yes, I am.;Yes, they do.
= What's this?|It's my nose.;I'm a nose.;Touch my.
x [Touching>Touch] your hair.
x This is [you>your] eye.
o open;nose;ear;eye|open là việc làm, ba từ kia là bộ phận cơ thể
d Let's play! Touch your nose. / Is this my nose? / No, it isn't. It's your ear! / Oh! This is my nose.
p Look at Lino. He has a big face. He has two eyes and a mouth. He has no hair!|T Lino has a big face.;T Lino has two eyes.;F Lino has long hair.
# unit-5
! Sau like, việc làm thêm đuôi ing: swim thành swimming.|I like swimming.
? I like ___.|dancing;dance a;dances
? What's ___ hobby?|your;you;I
? My hobby ___ cooking.|is;are;am
= What's your hobby?|It's drawing.;I'm eight.;Yes, I do hobby.
= I like swimming. And you?|I like running.;I'm a swimming.;It's my pen.
x I like [sing>singing].
x My hobby [are>is] painting.
o friend;cooking;singing;walking|friend là người, ba từ kia là sở thích
d What's your hobby, Nam? / It's drawing. What's your hobby? / My hobby is singing. Listen! / Wow! You sing well.
p My name's Nam. My hobby is drawing. My sister likes dancing. My mother likes cooking. Her cake is yummy.|T Nam likes drawing.;F Nam's sister likes cooking.;T Nam's mother likes cooking.
# unit-6
! our = của chúng tôi. Rủ bạn đi đâu: Let's go to the…|This is our school.
? Let's ___ to the library.|go;going;goes
? This is ___ classroom.|our;we;us
? Is this our gym? No, it ___.|isn't;is;aren't
= Let's go to the playground.|OK, let's go!;I'm a playground.;It's eight.
= Is this the music room?|Yes, it is.;Yes, I am.;Yes, we can it.
x Let's [goes>go] to the art room.
x Is [that's>that] our library?
o teacher;gym;library;classroom|teacher là người, ba từ kia là phòng ở trường
d Is this our classroom? / No, it isn't. It's the library. / Oh! Let's go to our classroom. / OK. It's over there.
p This is our school. It is big. We have a library and a music room. I like the playground. My friends like the gym.|T The school is big.;T The school has a library.;F I like the gym.
# unit-7
! Xin phép cô: May I…? Cô đồng ý: Yes, you can. Không được: No, you can't.|May I come in? Yes, you can.
? May I ___ out?|go;going;goes
? ___ down, please.|Sit;Stand;Come
? ___ I speak Vietnamese? No, you can't.|May;Am;Is
= May I come in?|Yes, you can.;Yes, I am.;Yes, it is.
= Open the book, please.|Yes, Miss.;It's a blue.;I'm a book.
x May I [opening>open] the book?
x Stand [down>up], please.
o classroom;stand up;sit down;come in|classroom là nơi chốn, ba cụm kia là lời bảo làm
d May I come in, please? / Yes, you can. Sit down, please. / May I open the book? / Yes. Open your book, please.
p It is eight o'clock. The teacher says, "Stand up, please." We stand up. The teacher says, "Sit down, please." We sit down and open the book.|T We stand up.;F We go out.;T We open the book.
# unit-8
! Hỏi bạn có đồ gì không: Do you have a…? Yes, I do. / No, I don't.|Do you have a ruler? Yes, I do.
? I ___ a notebook.|have;has;am
? ___ you have a pen?|Do;Are;Is
? Do you have ___ eraser?|an;a;two
= Do you have a ruler?|No, I don't.;No, I'm not.;No, it isn't.
= Where's your pen?|It's in my pencil case.;Yes, I do.;I'm eight.
x I [has>have] a school bag.
x Do you have [a>an] eraser?
o school;pen;ruler;eraser|school là nơi chốn, ba từ kia là đồ dùng học tập
d Do you have a pencil, Nam? / Yes, I do. Here you are. / Thank you. Do you have an eraser? / No, I don't. Sorry!
p This is my school bag. I have two books, a notebook and a pencil case. I have three pencils. I don't have a ruler.|T I have two books.;F I have three rulers.;T I have a pencil case.
# unit-9
! Một đồ dùng It's, nhiều đồ dùng They're.|They're yellow pencils.
? What ___ is it?|colour;name;old
? The pens ___ blue.|are;is;am
? It's a ___ book.|red;book red;reds
= What colour is it?|It's green.;It's a colour.;They're five.
= What colour are the rulers?|They're orange.;It's a ruler.;I'm orange.
x The pencils [is>are] black.
x What colour [are>is] it?
o ruler;red;blue;brown|ruler là đồ vật, ba từ kia là màu
d Do you have a pen? / Yes, I do. / What colour is it? / It's blue.
p Look at my school things. My school bag is green. My pens are blue and black. My notebook is yellow. I like yellow.|T The school bag is green.;F The notebook is red.;T I like yellow.
# unit-10
! Hỏi giờ ra chơi bạn làm gì: What do you do at break time? I play…|I play chess at break time.
? I play football ___ break time.|at;in to;of
? ___ play basketball.|Let's;Is;Am
? Do you ___ chess?|play;playing;plays
= What do you do at break time?|I chat with friends.;It's a break.;I'm ten.
= Let's play table tennis.|Great! Let's go.;It's red.;Yes, it is a tennis.
x I [plays>play] volleyball at break time.
x Let's [playing>play] badminton.
o break time;football;volleyball;basketball|break time là giờ ra chơi, ba từ kia là môn bóng
d What do you do at break time, Nam? / I play football. And you? / I do word puzzles. / Let's do word puzzles now!
p It is break time. Nam and Tom play football. Mia does word puzzles. Lino chats with friends. They are very happy.|T Nam plays football.;F Mia plays chess.;T Lino chats with friends.
# unit-11
! Nam dùng he, nữ dùng she. Hỏi tuổi: How old is he? How old is she?|How old is he? He's thirteen.
? ___ this? It's my sister.|Who's;What;How
? This is my mother. ___ is thirty.|She;He;It
? How old ___ your brother?|is;are;am
? Seventeen, ___, nineteen.|eighteen;sixteen;twenty
= Who's that?|It's my father.;He's twenty.;It's a chair.
= How old is your sister?|She's fifteen.;He's my brother.;She's my sister.
x How old [are>is] your father?
x This is my brother. [She>He] is twelve.
o twenty;father;sister;mother|twenty là số, ba từ kia là người trong nhà
d Who's that, Nam? / It's my brother. / How old is he? / He's thirteen years old.
p This is a photo of my family. That is my father. This is my mother. My sister is twelve. My brother is sixteen.|T My sister is twelve.;F My brother is twelve.;T The photo is of my family.
# unit-12
! his = của anh ấy, her = của cô ấy. Nghề nghiệp có a đứng trước.|What's her job? She's a singer.
? What's ___ job? He's a cook.|his;he;him
? She's ___ nurse.|a;an;the a
? Is she a doctor? No, she ___.|isn't;is;aren't
= What's his job?|He's a driver.;She's a driver.;He's fifteen.
= Is she a farmer?|Yes, she is.;Yes, he is.;Yes, I do.
x My mother is [an>a] nurse.
x What's [she>her] job?
o kitchen;cook;farmer;nurse|kitchen là căn phòng, ba từ kia là nghề
d Is that your mother, Mia? / Yes, it is. / What's her job? / She's a doctor.
p My name's Tom. My father is a driver. He has a big truck. My mother is a nurse. My sister is eighteen. She is a singer.|T Tom's father is a driver.;F Tom's mother is a singer.;T Tom's sister is eighteen.
# unit-13
! Một thứ: Where's the…? It's… Nhiều thứ: Where are the…? They're…|Where are the chairs? They're in the kitchen.
? Where ___ the books?|are;is;am
? The lamp is ___ the table.|on;in the;of
? The table is ___ the living room.|in;on the;at to
= Where's the chair?|It's here.;They're here.;Yes, it is.
= Where are the lamps?|They're in the bedroom.;It's in the bedroom.;She's in the bedroom.
x Where [is>are] the chairs?
x The books are [in>on] the table.
o lamp;kitchen;bedroom;bathroom|lamp là đồ vật, ba từ kia là phòng trong nhà
d Where's my book? / Is it in the living room? / No, it isn't. / Look! It's on the chair.
p This is my house. The living room is big. The table is in the kitchen. The chairs are in the kitchen too. The lamp is in my bedroom.|T The table is in the kitchen.;F The lamp is in the living room.;T The living room is big.
# unit-14
! There's a + một thứ. There are + nhiều thứ.|There are two windows in the room.
? There ___ a bed in the room.|is;are;am
? There ___ two doors.|are;is;am
? The desk is ___.|new;a new;news
= Is the room big?|Yes, it is.;Yes, they are.;Yes, I am.
= How many windows are there?|There are two.;They're old.;It's a window.
x There [is>are] three chairs.
x There's a [windows>window] in the room.
o door;big;small;old|door là đồ vật, ba từ kia tả đồ vật
d Is this your bedroom, Nam? / Yes, it is. There are two beds. / Are the beds new? / No, they're old. The desk is new.
p This is my bedroom. It is small. There is a bed and a desk. The bed is old, but the desk is new. There are two windows.|T The bedroom is small.;F The desk is old.;T There are two windows.
# unit-15
! Mời lịch sự: Would you like some…? Yes, please. / No, thanks.|Would you like some milk? Yes, please.
? Would you ___ some beans?|like;likes;liking
? What would you like to ___? Some juice.|drink;eat;rice
? I'd like ___ rice.|some;a;two
= Would you like some fish?|Yes, please.;Yes, I am.;Yes, it is.
= What would you like to eat?|I'd like some chicken.;I'd like some water.;No, I don't to.
x Would you like [a>some] bread?
x What would you like to [eat>drink]? I'd like some milk.
o milk;meat;bread;rice|milk để uống, ba từ kia để ăn
d Would you like some rice? / Yes, please. / What would you like to drink? / I'd like some water.
p It is dinner time. Mia would like some rice and fish. Nam would like some meat and beans. Lino would like some juice. Mum has some eggs too.|T Mia would like some fish.;F Nam would like some juice.;T There are some eggs.
# unit-16
! any dùng trong câu hỏi, some dùng trong câu kể.|Do you have any dogs? I have some birds.
? Do you have ___ rabbits?|any;a;an
? I have ___ goldfish.|some;any;an
? How ___ cats do you have?|many;old;any
= Do you have any pets?|Yes, I do.;Yes, I am.;Yes, they are.
= How many parrots do you have?|I have two.;I'm two.;They're green.
x How many [dog>dogs] do you have?
x Do you have [a>any] birds?
o some;cat;parrot;rabbit|some nghĩa là "một vài", ba từ kia là con vật
d Do you have any pets, Nam? / Yes, I do. I have some goldfish. / How many goldfish do you have? / I have five.
p Tom has many pets. He has two dogs, a cat and some goldfish. The dogs are brown. The cat is white. He doesn't have any birds.|T Tom has two dogs.;F The cat is brown.;F Tom has some birds.
# unit-17
! He, She đi với has. I, You, We, They đi với have.|She has a teddy bear. They have two planes.
? He ___ a car.|has;have;is
? They ___ some ships.|have;has;are
? She has two ___.|kites;kite;a kite
= What toys does she have?|She has a train.;They have a train.;She's a train.
= Do they have any trucks?|Yes, they do.;Yes, they are.;Yes, he is.
x She [have>has] a teddy bear.
x They [has>have] two buses.
o teddy bear;bus;truck;train|teddy bear là gấu bông, ba từ kia là xe, tàu
d Look at Tom's toys! / Wow! He has three cars. / Does he have a plane? / Yes. And he has a big ship.
p Mia has a kite and two teddy bears. Nam has a train and some cars. They have many toys. They play in the living room.|T Mia has two teddy bears.;F Nam has a kite.;T They play in the living room.
# unit-18
! Việc đang làm ngay lúc này: I'm + từ đuôi ing.|I'm reading a book.
? What are you ___?|doing;do;does
? I'm ___ TV.|watching;watch;watches
? I ___ writing.|am;is;are
= What are you doing?|I'm drawing a picture.;I'm nine.;Yes, I do.
= Are you listening to music?|Yes, I am.;Yes, I do.;Yes, it is.
x I'm [read>reading] a book.
x What [is>are] you doing?
o notebook;reading;writing;drawing|notebook là đồ vật, ba từ kia là việc đang làm
d Hi, Nam. What are you doing? / I'm watching TV. And you? / I'm drawing a picture. / Can I see it? It's great!
p It is Sunday. I am at home. I am writing in my notebook. My sister is reading. My brother is playing basketball. Lino is listening to music.|T I am writing.;F My sister is playing basketball.;T Lino is listening to music.
# unit-19
! Hỏi bạn ấy đang làm gì: What's he doing? / What's she doing?|What's she doing? She's skipping.
? What's he ___?|doing;do;did
? She's ___ in the park.|skating;skate;skates
? He's ___ a kite.|flying;fly;flies
= What's he doing?|He's cycling.;She's cycling.;He's ten.
= Where's Mia?|She's in the park.;She's skipping a.;It's the park.
x She [are>is] skipping.
x He's [play>playing] badminton.
o park;skating;skipping;cycling|park là nơi chốn, ba từ kia là hoạt động
d Where's Tom? / He's in the park. / What's he doing? / He's flying a kite.
p My friends are in the park. Nam is flying a kite. Mia is skipping. Tom and Lino are playing badminton. The sun is yellow and the kite is red.|T Mia is skipping.;F Nam is playing badminton.;T The kite is red.
# unit-20
! Con vật đang làm gì: What's the + con vật + doing? It's + từ đuôi ing.|What's the monkey doing? It's climbing.
? What can you ___?|see;sees;seeing
? The monkey is ___.|swinging;swing;swings
? I can see ___ elephant.|an;a;two
= What can you see?|I can see a tiger.;I can a tiger.;Yes, I can it.
= What's the parrot doing?|It's counting.;I'm counting.;They're two.
x I can [saw>see] two peacocks.
x What's the horse [do>doing]?
o climbing;tiger;horse;monkey|climbing là việc đang làm, ba từ kia là con vật
d We're at the zoo! What can you see? / I can see two monkeys. / What are they doing? / They're swinging. Look!
p We are at the zoo. I can see an elephant and two tigers. The elephant is big. The monkey is climbing a tree. The parrot is counting, "One, two, three!"|T The elephant is big.;F The tiger is climbing a tree.;T The parrot is counting.
`);
