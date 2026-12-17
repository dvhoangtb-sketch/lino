/* TIẾNG ANH 3 (Tập 1) — sửa từ, câu, truyện ở đây, không cần đụng file khác.
   Từ:   [tiếng Anh, nghĩa, phiên âm, tên tranh, tuỳ chọn]   (x:1 = từ trừu tượng, không dùng trong trò đoán tranh; say = cách đọc)
   Câu:  [câu tiếng Anh, có *từ để trống* nằm giữa hai dấu sao, nghĩa tiếng Việt]                                             */
{
const units = [
  { id: 'starter', no: 'Starter', vi: 'Số đếm', en: 'Numbers', pic: 'blocks',
    w: [
      ['one', 'số một', '/wʌn/', 'n1'], ['two', 'số hai', '/tuː/', 'n2'], ['three', 'số ba', '/θriː/', 'n3'],
      ['four', 'số bốn', '/fɔː/', 'n4'], ['five', 'số năm', '/faɪv/', 'n5'], ['six', 'số sáu', '/sɪks/', 'n6'],
      ['seven', 'số bảy', '/ˈsevn/', 'n7'], ['eight', 'số tám', '/eɪt/', 'n8'], ['nine', 'số chín', '/naɪn/', 'n9'], ['ten', 'số mười', '/ten/', 'n10']
    ],
    s: [
      ['One, two, *three*, go!', 'Một, hai, ba, bắt đầu!'],
      ['I can see *five* stars.', 'Em nhìn thấy năm ngôi sao.'],
      ['I have *two* books.', 'Em có hai quyển sách.'],
      ["I'm *eight* years old.", 'Em tám tuổi.']
    ] },

  { id: 'unit-1', no: 'Unit 1', vi: 'Chào hỏi', en: 'Hello', pic: 'waving_hand',
    w: [
      ['hello', 'xin chào', '/həˈləʊ/', 'waving_hand'], ['hi', 'chào (thân mật)', '/haɪ/', 'woman_raising_hand', { x: 1 }],
      ['goodbye', 'chào tạm biệt', '/ˌɡʊdˈbaɪ/', 'bye'], ['bye', 'tạm biệt (thân mật)', '/baɪ/', 'bye2', { x: 1 }],
      ['how', 'như thế nào', '/haʊ/', 'how', { x: 1 }], ['fine', 'khoẻ, tốt', '/faɪn/', 'thumbs_up'],
      ['thank you', 'cảm ơn', '/ˈθæŋk juː/', 'folded_hands'], ['I', 'tôi, mình', '/aɪ/', 'me'], ['you', 'bạn', '/juː/', 'you']
    ],
    s: [
      ["*Hello*. I'm Mia.", 'Xin chào. Mình là Mia.'],
      ['*How* are you?', 'Bạn có khoẻ không?'],
      ["I'm *fine*, thank you.", 'Mình khoẻ, cảm ơn bạn.'],
      ['*Goodbye*, Mia and Nam.', 'Chào tạm biệt Mia và Nam.']
    ] },

  { id: 'unit-2', no: 'Unit 2', vi: 'Tên của em', en: 'Our names', pic: 'nametag',
    w: [
      ['name', 'tên', '/neɪm/', 'nametag'], ['what', 'gì, cái gì', '/wɒt/', 'red_question_mark'],
      ['my', 'của tôi', '/maɪ/', 'mybook', { x: 1 }], ['your', 'của bạn', '/jɔː/', 'yourbook', { x: 1 }],
      ['old', '(bao nhiêu) tuổi', '/əʊld/', 'cake']
    ],
    s: [
      ["What's your *name*?", 'Bạn tên là gì?'],
      ["*My* name's Mia.", 'Mình tên là Mia.'],
      ['How *old* are you?', 'Bạn bao nhiêu tuổi?'],
      ["What's *your* name?", 'Bạn tên là gì?'],
      ["I'm eight years *old*.", 'Mình tám tuổi.']
    ] },

  { id: 'unit-3', no: 'Unit 3', vi: 'Bạn bè', en: 'Our friends', pic: 'friends',
    w: [
      ['friend', 'bạn, bạn bè', '/frend/', 'friends'], ['teacher', 'giáo viên', '/ˈtiːtʃə/', 'woman_teacher'],
      ['this', 'đây, cái này', '/ðɪs/', 'this'], ['that', 'kia, cái kia', '/ðæt/', 'that'],
      ['it', 'nó, cái đó', '/ɪt/', 'itbox', { x: 1 }], ['yes', 'đúng, có', '/jes/', 'check_mark_button'], ['no', 'không', '/nəʊ/', 'cross_mark'],
      ['Mr', 'thầy, ông', '/ˈmɪstə/', 'man_teacher', { x: 1, say: 'Mister' }], ['Mrs', 'cô, bà', '/ˈmɪsɪz/', 'woman_office_worker', { x: 1, say: 'Missis' }]
    ],
    s: [
      ['This is my *teacher*.', 'Đây là giáo viên của mình.'],
      ['Is that your *friend*?', 'Kia có phải bạn của cậu không?'],
      ['*Yes*, it is.', 'Đúng rồi.'],
      ["*No*, it isn't.", 'Không phải.'],
      ['*That* is my friend.', 'Kia là bạn của mình.']
    ] },

  { id: 'unit-4', no: 'Unit 4', vi: 'Cơ thể', en: 'Our bodies', pic: 'kidface',
    w: [
      ['face', 'khuôn mặt', '/feɪs/', 'f-face'], ['hair', 'tóc', '/heə/', 'f-hair'], ['ear', 'tai', '/ɪə/', 'ear'],
      ['eye', 'mắt', '/aɪ/', 'f-eye'], ['nose', 'mũi', '/nəʊz/', 'f-nose'], ['mouth', 'miệng', '/maʊθ/', 'f-mouth'],
      ['hand', 'bàn tay', '/hænd/', 'raising_hands'], ['touch', 'chạm vào', '/tʌtʃ/', 'index_pointing_up', { x: 1 }], ['open', 'mở, há (miệng)', '/ˈəʊpən/', 'f-open', { x: 1 }]
    ],
    s: [
      ['Touch your *nose*.', 'Em hãy chạm vào mũi.'],
      ['*Open* your mouth.', 'Em hãy há miệng.'],
      ['This is my *hand*.', 'Đây là bàn tay của mình.'],
      ['*Touch* your hair.', 'Em hãy chạm vào tóc.'],
      ['Is this your *ear*?', 'Đây có phải tai của bạn không?']
    ] },

  { id: 'unit-5', no: 'Unit 5', vi: 'Sở thích', en: 'My hobbies', pic: 'palette',
    w: [
      ['cooking', 'nấu ăn', '/ˈkʊkɪŋ/', 'cooking'], ['dancing', 'nhảy múa', '/ˈdɑːnsɪŋ/', 'dancing'],
      ['drawing', 'vẽ (bút chì)', '/ˈdrɔːɪŋ/', 'memo'], ['painting', 'vẽ, tô màu', '/ˈpeɪntɪŋ/', 'palette'],
      ['running', 'chạy', '/ˈrʌnɪŋ/', 'person_running'], ['singing', 'hát', '/ˈsɪŋɪŋ/', 'singing'],
      ['swimming', 'bơi', '/ˈswɪmɪŋ/', 'swimming'], ['walking', 'đi bộ', '/ˈwɔːkɪŋ/', 'person_walking']
    ],
    s: [
      ['I like *swimming*.', 'Mình thích bơi.'],
      ['My hobby is *singing*.', 'Sở thích của mình là hát.'],
      ['I like *dancing* with friends.', 'Mình thích nhảy múa cùng các bạn.'],
      ["What's your hobby? It's *cooking*.", 'Sở thích của bạn là gì? Là nấu ăn.']
    ] },

  { id: 'unit-6', no: 'Unit 6', vi: 'Trường học', en: 'Our school', pic: 'school',
    w: [
      ['school', 'trường học', '/skuːl/', 'school'], ['classroom', 'lớp học', '/ˈklɑːsruːm/', 'classroom'],
      ['library', 'thư viện', '/ˈlaɪbrəri/', 'books'], ['playground', 'sân chơi', '/ˈpleɪɡraʊnd/', 'playground'],
      ['art room', 'phòng mĩ thuật', '/ˈɑːt ruːm/', 'easel'], ['computer room', 'phòng tin học', '/kəmˈpjuːtə ruːm/', 'laptop'],
      ['gym', 'nhà thể chất', '/dʒɪm/', 'person_lifting_weights'], ['music room', 'phòng âm nhạc', '/ˈmjuːzɪk ruːm/', 'piano']
    ],
    s: [
      ['This is our *school*.', 'Đây là trường của chúng mình.'],
      ["Let's go to the *library*.", 'Chúng mình cùng đến thư viện nhé.'],
      ['Is this our *classroom*?', 'Đây có phải lớp học của chúng mình không?'],
      ["Let's go to the *playground*.", 'Chúng mình cùng ra sân chơi nhé.'],
      ['That is the *music room*.', 'Kia là phòng âm nhạc.']
    ] },

  { id: 'unit-7', no: 'Unit 7', vi: 'Trong lớp', en: 'Classroom instructions', pic: 'classroom',
    w: [
      ['stand up', 'đứng lên', '/ˌstænd ˈʌp/', 'standup'], ['sit down', 'ngồi xuống', '/ˌsɪt ˈdaʊn/', 'sitdown'],
      ['come in', 'đi vào', '/ˌkʌm ˈɪn/', 'comein'], ['go out', 'đi ra ngoài', '/ˌɡəʊ ˈaʊt/', 'goout'],
      ['open the book', 'mở sách ra', '/ˌəʊpən ðə ˈbʊk/', 'open_book'], ['close the book', 'gấp sách lại', '/ˌkləʊz ðə ˈbʊk/', 'closebook'],
      ['speak English', 'nói tiếng Anh', '/ˌspiːk ˈɪŋɡlɪʃ/', 'speak']
    ],
    s: [
      ['*Stand up*, please.', 'Mời em đứng lên.'],
      ['*Sit down*, please.', 'Mời em ngồi xuống.'],
      ['May I *come in*?', 'Em xin phép vào lớp ạ.'],
      ['May I *go out*?', 'Em xin phép ra ngoài ạ.'],
      ['May I *speak English*?', 'Em nói tiếng Anh được không ạ?']
    ] },

  { id: 'unit-8', no: 'Unit 8', vi: 'Đồ dùng học tập', en: 'My school things', pic: 'backpack',
    w: [
      ['school bag', 'cặp sách', '/ˈskuːl bæɡ/', 'backpack'], ['book', 'quyển sách', '/bʊk/', 'book'],
      ['notebook', 'quyển vở', '/ˈnəʊtbʊk/', 'notebook'], ['pen', 'bút mực', '/pen/', 'pen'], ['pencil', 'bút chì', '/ˈpensl/', 'pencil'],
      ['pencil case', 'hộp bút', '/ˈpensl keɪs/', 'pencilcase'], ['ruler', 'thước kẻ', '/ˈruːlə/', 'ruler'], ['eraser', 'cục tẩy', '/ɪˈreɪzə/', 'eraser']
    ],
    s: [
      ['I have a *pen*.', 'Mình có một cây bút mực.'],
      ['Do you have a *ruler*?', 'Bạn có thước kẻ không?'],
      ['This is my *school bag*.', 'Đây là cặp sách của mình.'],
      ['I have a new *notebook*.', 'Mình có một quyển vở mới.'],
      ['Open your *pencil case*.', 'Em hãy mở hộp bút ra.']
    ] },

  { id: 'unit-9', no: 'Unit 9', vi: 'Màu sắc', en: 'Colours', pic: 'rainbow',
    w: [
      ['red', 'màu đỏ', '/red/', 'c-red'], ['orange', 'màu cam', '/ˈɒrɪndʒ/', 'c-orange'], ['yellow', 'màu vàng', '/ˈjeləʊ/', 'c-yellow'],
      ['green', 'màu xanh lá cây', '/ɡriːn/', 'c-green'], ['blue', 'màu xanh da trời', '/bluː/', 'c-blue'], ['brown', 'màu nâu', '/braʊn/', 'c-brown'],
      ['black', 'màu đen', '/blæk/', 'c-black'], ['white', 'màu trắng', '/waɪt/', 'c-white'], ['colour', 'màu sắc', '/ˈkʌlə/', 'rainbow', { x: 1 }]
    ],
    s: [
      ['What *colour* is it?', 'Nó màu gì?'],
      ['My pen is *blue*.', 'Bút của mình màu xanh da trời.'],
      ['The school bag is *green*.', 'Cái cặp sách màu xanh lá cây.'],
      ['They are *yellow* pencils.', 'Đó là những cây bút chì màu vàng.'],
      ["It's a *red* book.", 'Đó là quyển sách màu đỏ.']
    ] },

  { id: 'unit-10', no: 'Unit 10', vi: 'Giờ ra chơi', en: 'Break time activities', pic: 'soccer_ball',
    w: [
      ['play football', 'chơi bóng đá', '/ˌpleɪ ˈfʊtbɔːl/', 'soccer_ball'], ['play basketball', 'chơi bóng rổ', '/ˌpleɪ ˈbɑːskɪtbɔːl/', 'basketball'],
      ['play badminton', 'chơi cầu lông', '/ˌpleɪ ˈbædmɪntən/', 'badminton'], ['play volleyball', 'chơi bóng chuyền', '/ˌpleɪ ˈvɒlibɔːl/', 'volleyball'],
      ['play table tennis', 'chơi bóng bàn', '/ˌpleɪ ˈteɪbl tenɪs/', 'tabletennis'], ['play chess', 'chơi cờ', '/ˌpleɪ ˈtʃes/', 'chess'],
      ['do word puzzles', 'giải ô chữ', '/ˌduː ˈwɜːd pʌzlz/', 'puzzle_piece'], ['chat with friends', 'trò chuyện cùng bạn', '/ˌtʃæt wɪð ˈfrendz/', 'chat']
    ],
    s: [
      ['I *play chess* at break time.', 'Mình chơi cờ vào giờ ra chơi.'],
      ["Let's *play badminton* now.", 'Chúng mình chơi cầu lông ngay nhé.'],
      ['I *chat with friends* at break time.', 'Mình trò chuyện cùng bạn vào giờ ra chơi.'],
      ['Do you *play football* at school?', 'Bạn có chơi bóng đá ở trường không?']
    ] }
];

/* TRUYỆN — lời thoại: [người nói, câu, nghĩa]. Câu hỏi: [câu hỏi, [các lựa chọn], vị trí đáp án đúng tính từ 0] */
const stories = [
  { id: 'truyen-1', unit: 'Unit 1', t: 'Hello, Lino!', scene: 'gate',
    l: [
      ['Mia', "Hello! I'm Mia.", 'Xin chào! Mình là Mia.'],
      ['Lino', "Hi, Mia. I'm Lino.", 'Chào Mia. Mình là Lino.'],
      ['Mia', 'How are you, Lino?', 'Bạn có khoẻ không, Lino?'],
      ['Lino', "I'm fine, thank you.", 'Mình khoẻ, cảm ơn bạn.'],
      ['Nam', "Hello, Lino! I'm Nam.", 'Chào Lino! Mình là Nam.'],
      ['Lino', 'Hi, Nam! How are you?', 'Chào Nam! Bạn có khoẻ không?'],
      ['Nam', "Fine, thank you. Let's go to school!", 'Mình khoẻ, cảm ơn bạn. Cùng đến trường nào!'],
      ['Lino', 'Yes! Goodbye, Mum!', 'Vâng! Con chào mẹ ạ!']
    ],
    q: [['“How are you?” — “I\'m ___, thank you.”', ['fine', 'name', 'Mia'], 0], ['Who says “Hello! I\'m Mia.”?', ['Nam', 'Lino', 'Mia'], 2], ['“Hello” means …', ['tạm biệt', 'xin chào', 'cảm ơn'], 1]] },

  { id: 'truyen-2', unit: 'Unit 2', t: 'The red hat', scene: 'hat',
    l: [
      ['Mia', "Hello. What's your name?", 'Xin chào. Bạn tên là gì?'],
      ['Lino', "My name's Lino.", 'Mình tên là Lino.'],
      ['Mia', "Lino? L, I, N, O?", 'Lino à? L, I, N, O hả?'],
      ['Lino', "Yes! What's your name?", 'Đúng rồi! Bạn tên là gì?'],
      ['Mia', "My name's Mia. How old are you?", 'Mình tên là Mia. Bạn bao nhiêu tuổi?'],
      ['Lino', "I'm eight years old.", 'Mình tám tuổi.'],
      ['Mia', "I'm eight, too!", 'Mình cũng tám tuổi!'],
      ['Lino', 'Look! This is my red hat!', 'Nhìn này! Đây là chiếc mũ đỏ của mình!']
    ],
    q: [['“What\'s your name?” — “My ___ is Lino.”', ['old', 'name', 'hat'], 1], ['How old is Lino?', ['six', 'ten', 'eight'], 2], ['Lino has a ___ hat.', ['red', 'blue', 'green'], 0]] },

  { id: 'truyen-3', unit: 'Unit 3', t: 'Is that Nam?', scene: 'far',
    l: [
      ['Lino', 'Mia, is that your friend?', 'Mia ơi, kia có phải bạn của cậu không?'],
      ['Mia', 'Yes, it is. That is Nam.', 'Đúng rồi. Kia là Nam.'],
      ['Lino', 'Hello, Nam!', 'Chào Nam!'],
      ['Tom', "I'm not Nam. I'm Tom!", 'Mình không phải Nam. Mình là Tom!'],
      ['Mia', 'Oh! Sorry, Tom.', 'Ôi! Xin lỗi Tom nhé.'],
      ['Lino', 'Is that Nam?', 'Kia có phải Nam không?'],
      ['Mia', "No, it isn't. That is my teacher!", 'Không phải. Kia là thầy giáo của mình!'],
      ['Lino', 'Oh, hello, Mr Long!', 'Ôi, em chào thầy Long ạ!']
    ],
    q: [['Is Tom Nam?', ["No, he isn't.", 'Yes, he is.'], 0], ['Mr Long is a ___.', ['friend', 'teacher', 'school'], 1], ['“That is my friend.” “That” means …', ['đây', 'kia', 'không'], 1]] },

  { id: 'truyen-4', unit: 'Unit 4', t: 'Lino says!', scene: 'says',
    l: [
      ['Lino', 'Lino says: touch your ears!', 'Lino bảo: chạm vào tai!'],
      ['Mia', 'OK! My ears!', 'Được! Tai của mình đây!'],
      ['Lino', 'Lino says: touch your nose!', 'Lino bảo: chạm vào mũi!'],
      ['Nam', 'Ha ha! My nose!', 'Ha ha! Mũi của mình đây!'],
      ['Lino', 'Open your mouth!', 'Há miệng ra!'],
      ['Nam', 'Aaaah!', 'Aaaa!'],
      ['Mia', 'No, Nam! Not “Lino says”!', 'Không được, Nam ơi! Có nghe “Lino bảo” đâu!'],
      ['Nam', 'Oh no! Close my mouth!', 'Ôi không! Ngậm miệng lại thôi!']
    ],
    q: [['Lino says: touch your ___!', ['ears', 'hands', 'hair'], 0], ['Who opens his mouth?', ['Mia', 'Lino', 'Nam'], 2], ['“Nose” means …', ['mắt', 'mũi', 'miệng'], 1]] },

  { id: 'truyen-5', unit: 'Unit 5', t: 'What is your hobby?', scene: 'art',
    l: [
      ['Lino', "What's your hobby, Mia?", 'Sở thích của bạn là gì, Mia?'],
      ['Mia', "It's painting. I like painting!", 'Là vẽ tranh. Mình thích vẽ tranh!'],
      ['Lino', 'And you, Nam?', 'Còn bạn thì sao, Nam?'],
      ['Nam', 'I like singing. La la la!', 'Mình thích hát. La la la!'],
      ['Mia', "What's your hobby, Lino?", 'Sở thích của bạn là gì, Lino?'],
      ['Lino', 'I like dancing. One, two, three!', 'Mình thích nhảy múa. Một, hai, ba!'],
      ['Mia', 'Look! I can paint you!', 'Nhìn này! Mình vẽ bạn được đấy!'],
      ['Lino', "Wow! That's me!", 'Ồ! Là mình đấy!']
    ],
    q: [["Mia's hobby is ___.", ['painting', 'running', 'cooking'], 0], ['Who likes singing?', ['Mia', 'Nam', 'Lino'], 1], ['Lino likes ___.', ['swimming', 'walking', 'dancing'], 2]] },

  { id: 'truyen-6', unit: 'Unit 6', t: 'Where is the music?', scene: 'music',
    l: [
      ['Nam', 'This is our school, Lino.', 'Đây là trường của chúng mình, Lino ạ.'],
      ['Lino', 'Is this the library?', 'Đây có phải thư viện không?'],
      ['Nam', "Yes, it is. Let's be quiet.", 'Đúng rồi. Mình giữ trật tự nhé.'],
      ['Lino', 'I can hear music!', 'Mình nghe thấy tiếng nhạc!'],
      ['Nam', "Let's go to the music room!", 'Cùng đến phòng âm nhạc nào!'],
      ['Lino', 'Mia! Is that you?', 'Mia! Có phải bạn không?'],
      ['Mia', "Yes! Let's sing!", 'Đúng rồi! Cùng hát nào!'],
      ['Nam', 'I like our school!', 'Mình thích trường của chúng mình!']
    ],
    q: [['Lino and Nam go to the ___ room.', ['art', 'music', 'computer'], 1], ['Who is in the music room?', ['Mia', 'Mr Long', 'Tom'], 0], ['“Library” means …', ['sân chơi', 'lớp học', 'thư viện'], 2]] },

  { id: 'truyen-7', unit: 'Unit 7', t: 'Come in, Lino!', scene: 'class',
    l: [
      ['Lino', 'Good morning, Mr Long. May I come in?', 'Em chào thầy Long. Em xin phép vào lớp ạ.'],
      ['Mr Long', 'Yes, you can. Come in, Lino.', 'Được. Em vào đi, Lino.'],
      ['Lino', 'Thank you. May I sit down?', 'Em cảm ơn thầy. Em ngồi được không ạ?'],
      ['Mr Long', 'Yes. Sit down, please.', 'Được. Mời em ngồi xuống.'],
      ['Mr Long', 'Open your book, please.', 'Em mở sách ra nhé.'],
      ['Lino', 'Oh no! This is my lunch box!', 'Ôi không! Đây là hộp cơm của em!'],
      ['Mia', 'Ha ha! Here is a book, Lino.', 'Ha ha! Sách đây, Lino ơi.'],
      ['Lino', 'Thank you, Mia!', 'Cảm ơn Mia!']
    ],
    q: [['“May I come in?” — “___, you can.”', ['No', 'Yes', 'Book'], 1], ['Mr Long says: “___ your book, please.”', ['Open', 'Close', 'Stand'], 0], ['Lino has a ___.', ['lunch box', 'pen', 'ruler'], 0]] },

  { id: 'truyen-8', unit: 'Unit 8', t: 'Do you have a pen?', scene: 'desk',
    l: [
      ['Nam', 'Lino, do you have a pen?', 'Lino ơi, bạn có bút mực không?'],
      ['Lino', 'Yes, I do. I have a pen.', 'Có. Mình có một cây bút mực.'],
      ['Nam', 'Do you have a ruler?', 'Bạn có thước kẻ không?'],
      ['Lino', 'Yes, I do. And an eraser!', 'Có. Có cả cục tẩy nữa!'],
      ['Nam', 'Do you have a pencil case?', 'Bạn có hộp bút không?'],
      ['Lino', "No, I don't. I have a hat!", 'Không có. Mình có mũ!'],
      ['Nam', 'A pen, a ruler, in the hat?', 'Bút với thước, để trong mũ á?'],
      ['Lino', 'Yes! This is my pencil hat!', 'Đúng rồi! Đây là mũ bút của mình!']
    ],
    q: [['Lino has a pen and a ___.', ['ruler', 'notebook', 'book'], 0], ['Do you have a pencil case? — “No, I ___.”', ['do', "don't", 'have'], 1], ["Where is Lino's pen?", ['In the hat', 'In the book', 'In the school'], 0]] },

  { id: 'truyen-9', unit: 'Unit 9', t: 'What colour is it?', scene: 'paint',
    l: [
      ['Mia', 'Look at my school bag!', 'Nhìn cặp sách của mình này!'],
      ['Lino', 'What colour is it?', 'Nó màu gì?'],
      ['Mia', "It's blue. I like blue.", 'Màu xanh da trời. Mình thích màu xanh da trời.'],
      ['Lino', 'What colour are your pencils?', 'Những cây bút chì của bạn màu gì?'],
      ['Mia', "They're green and yellow.", 'Chúng màu xanh lá cây và màu vàng.'],
      ['Nam', 'And what colour is Lino?', 'Thế Lino màu gì?'],
      ['Mia', 'Lino is red!', 'Lino màu đỏ!'],
      ['Lino', 'Yes! Red is my colour!', 'Đúng rồi! Đỏ là màu của mình!']
    ],
    q: [["Mia's school bag is ___.", ['red', 'black', 'blue'], 2], ['The pencils are green and ___.', ['yellow', 'white', 'brown'], 0], ['What colour is Lino?', ['green', 'red', 'orange'], 1]] },

  { id: 'truyen-10', unit: 'Unit 10', t: "Let's play!", scene: 'yard',
    l: [
      ['Nam', "It's break time! Let's play!", 'Đến giờ ra chơi rồi! Cùng chơi nào!'],
      ['Mia', 'I play badminton at break time.', 'Mình chơi cầu lông vào giờ ra chơi.'],
      ['Nam', 'I play football. And you, Lino?', 'Mình chơi bóng đá. Còn bạn, Lino?'],
      ['Lino', 'I play football, too!', 'Mình cũng chơi bóng đá!'],
      ['Nam', 'OK! One, two, three, go!', 'Được! Một, hai, ba, bắt đầu!'],
      ['Mia', "Nam! That isn't the ball!", 'Nam ơi! Đó không phải quả bóng!'],
      ['Nam', 'Oh! Sorry, Lino!', 'Ôi! Xin lỗi Lino nhé!'],
      ['Lino', "Ha ha! I'm round, too!", 'Ha ha! Mình cũng tròn mà!']
    ],
    q: [['Mia plays ___ at break time.', ['chess', 'badminton', 'football'], 1], ['Who plays football?', ['Nam and Lino', 'Mia', 'Mr Long'], 0], ['“Break time” means …', ['giờ ngủ', 'giờ học', 'giờ ra chơi'], 2]] }
];
/* truyện của bài nào thì gắn với bài đó */
stories.forEach(s => { s.us = [s.unit.toLowerCase().replace(' ', '-')]; s.ten = {}; });
LOPS[3] = { units, stories };
}
