// The Photoshop files that open up on the site. Images: media/psd/<file>-<key>.webp, finished poster: media/psd/<file>.webp
// Each layer is [key, name of the group in the PSD, what it does], from back to front.
const RESULT=[['bg','BG','The blue background of the show'],['photo','Group 1','The match photo. Photos from past matches stay in here'],['ghost','Layer 4','A blue fade that clears room for the score'],['fx','Effects','Eight layers of colour, grain and shadow'],['title','نهاية المباراة','Full time, the league and the round'],['score','النتيجة','The score, typed as live text'],['clubs','فرق','Both clubs. The other badges wait here, hidden'],['logo','LOCK UP','Show, channel and league logos']];
const guest=n=>[['bg','BG','The blue background of the show'],['title','ضيوف البرنامج','The title sits behind the host'],['host','IMG_5918','The host, cut out and faded at the bottom'],...Array.from({length:n},(_,i)=>['card'+(i+1),'0'+(n==4?[3,2,4,5]:[1,2,3,4,5])[i],'One guest, one group: frame, photo and name']),['name','timing','Host name, date and time'],['stars','نجوم','Three stars from the logo'],['logo','LOCK UP','Show and channel logos']];
const FILES={
  asia:{tab:'Nassr 2-1 Sadd',total:125,groups:9,lock:'mbc',layers:RESULT},
  r3:{tab:'Nassr 1-0 Qadsiah',total:111,groups:9,lock:'rsl',layers:RESULT},
  r1:{tab:'Ettifaq 1-4 Ittihad',total:108,groups:9,lock:'rsl',layers:RESULT},
  r2:{tab:'Khaleej 4-2 Hazem',total:115,groups:9,lock:'rsl',layers:RESULT},
  r4:{tab:'Kazma 1-2 Ettifaq',total:135,groups:9,lock:'mbc',layers:RESULT},
  news:{tab:'Transfer news',total:36,groups:8,layers:[['bg','BG','A dark base that catches the fade'],['photo','Pic','The photo, masked at the bottom'],['shadow','Shadow','The same photo again, used as a soft shadow'],['fx','Effects','Colour, grain and shadow'],['text','TEXT','The headline, as live text'],['stars','النجوم','Stars that mark the headline'],['logo','LOCK UP','Show and channel logos']]},
  g4:{tab:'Four guests',total:292,groups:52,layers:guest(4)},
  g5:{tab:'Five guests',total:292,groups:52,layers:guest(5)},
};
