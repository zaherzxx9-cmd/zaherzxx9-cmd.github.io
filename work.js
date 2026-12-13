// Every project on the site lives here. To add Nadina files: put them in media/ and fill `cover` and `gallery`.
// c: the mood colour of the project on the black home page
// group: 'work' (real work, shown first) or 'fun' (clearly marked as a joke or a test)
const WORK = [
  { id:'posters', c:'#2f55ff', group:'work', kind:'Nadina', title:'Match posters', color:'#2b3fe6', fan:['r3','r1','asia'], line:'Full time posters for the Nadina show on MBC.', tools:'Photoshop', three:true,
    lab:{ mode:'open', title:'Pull it apart', text:'Scroll to open the Photoshop file. This is its real layers panel.', files:['asia','r3','r1','r2','r4','news'] }, gallery:['psd/asia.webp','psd/r3.webp','psd/r1.webp','psd/r2.webp','psd/r4.webp','psd/news.webp'] },
  { id:'guests', c:'#12b981', group:'work', kind:'Nadina', title:'Guest artwork', color:'#0f7a5c', fan:['g5','g4'], line:'The guests of each episode, ready for any number of chairs.', tools:'Photoshop',
    lab:{ mode:'open', title:'One file, any guest list', text:'Layouts for three, four, five and six guests live in the same file. Scroll to open it.', files:['g4','g5'] }, gallery:['psd/g4.webp','psd/g5.webp'] },
  { id:'vertical', c:'#16b8ff', group:'work', kind:'Nadina', title:'Vertical cuts', cover:'vertical-loop.mp4', full:'vertical-full.mp4', tall:true, line:'Broadcast segments rebuilt for phones, with the table and the call on screen together.', tools:'Premiere', gallery:[] },
  { id:'presets', c:'#8a4dff', group:'work', kind:'Nadina', title:'Daily templates', color:'#5a35b8', iso:['asia-bg','asia-photo','asia-ghost','asia-score','asia-logo'], line:'Files built to be opened every match night and finished fast.', tools:'Photoshop',
    lab:{ mode:'daily', title:'New match, same file', text:'Change the photo, the clubs, the score and the round. The rest is already done.', files:['r1','r2','r3','asia','r4'] }, gallery:[] },
  { id:'nearby', c:'#2fae6a', group:'work', kind:'Ad', title:'Nearby', cover:'nearby-loop.mp4', full:'nearby-full.mp4', tall:true, line:'Three ads for a coffee shop, from the wall that says SOON to opening night.', tools:'Premiere', had:'A very low budget', made:'A 35 second story', gallery:[],
    // films: f = full video, p = its picture, tx = small silent loop in media/tx for the 3D phone, t = title
    films:[{f:'nearby-full.mp4',p:'nearby-loop.jpg',tx:'nearby',t:'The night operation'},{f:'nearby-shop.mp4',p:'nearby-shop.jpg',tx:'nearby-shop',t:'We closed, we opened'},{f:'nearby-soon.mp4',p:'nearby-soon.jpg',tx:'nearby-soon',t:'Soon'}] },
  { id:'feed', c:'#4f9a76', group:'work', kind:'Design', title:'Nearby on Instagram', fan:['../feed/1-3','../feed/1-1','../feed/1-2'], line:'Twelve posts that join into four wide pictures and tell one story.', tools:'12 posts, 4 rows', gallery:[] },
  { id:'themes', c:'#e8a33a', group:'work', kind:'Live', title:'Stream themes', cover:'elden-start.jpg', line:'One look for each game, with a start screen, a game screen and a chat screen.', tools:'OBS, HTML', gallery:['elden-play.jpg','elden-chat.jpg','dying-start.jpg','dying-play.jpg','dying-chat.jpg','fifa-start.jpg','fifa-play.jpg','fifa-chat.jpg'] },
  { id:'stream', c:'#ff8a1f', group:'work', kind:'App', title:'Stream', cover:'app/stream-home.webp', pos:'62% 0', line:'A desktop app that prepares the stream, checks it and collects the clips.', tools:'Built with Claude', gallery:[] },
  { id:'money', c:'#e0603a', group:'work', kind:'App', title:'Maali', cover:'money-icon.jpg', line:'A private phone app for debts, goals and monthly bills.', tools:'Built with Claude', gallery:[] },
  { id:'tv', c:'#1fc7c0', group:'work', kind:'App', title:'TV home', cover:'tv-night.jpg', line:'A calmer home screen for an Android TV.', tools:'Built with Claude', gallery:['tv-najdi.jpg'] },
  { id:'gta', c:'#ff2f92', group:'fun', kind:'Joke', title:'Me in GTA', cover:'gta-loop.mp4', full:'gta-full.mp4', line:'I put myself in a crime movie to open a stream. The shots are AI generated and nobody should take it seriously.', tools:'AI video, cut to the song', gallery:[] },
  { id:'imagined', c:'#ff2a2a', group:'fun', kind:'AI test', title:'Imagined', cover:'imagined-loop.mp4', full:'imagined-full.mp4', line:'A test to see how far AI footage could go.', tools:'Firefly, Claude', had:'A low budget', made:'A one minute film', gallery:[] },
  { id:'never', c:'#e07a50', group:'fun', kind:'AI test', title:'Never sleeps', cover:'never-loop.mp4', full:'never-full.mp4', line:'A motion ad written entirely in code.', tools:'Claude', had:'A low budget', made:'A 43 second ad', gallery:[] },
];
