/* ================= v4.11 THE NURSE'S OFFICE =================
 * NURSE_TXT is the one place all of the v4.11 dialogue lives (draft for Ernest's review; the same lines are in
 * NURSE_LINES.md). Each line is [speaker, text, options]: speaker 'ryo' / 'aoi' / 'nurse' / 'bully1'.. or '' for the
 * narrator; options { hype: 1 } = Ryo fired up. {P} = the partner's name (whoever you are not playing), {ME} = yours. */
var NURSE_NAME = 'Shiraishi-sensei';
var NURSE_TXT = {
  // 1) the opening, right after Ryo spots Gouki (replaces Aoi explaining the relays; she only just got here)
  aoiStop: {
    fierce: [["ryo", "East along the plaza, past the pool. Red cross on the door. Move.", { mood: 'neutral' }],
    ["@pan"],
    ["aoi", "Ota first. I\u2019m not letting him go gray again while you chase Gouki.", { mood: 'neutral' }],
    ["ryo", "Fine. But Gouki\u2019s mine.", {"hype": 1, mood: 'neutral' }]],
    strategic: [
    ['ryo', 'East along the plaza, past the pool. Red cross on the door. Move.', { mood: 'neutral' }],
    ['@pan'],
    ['aoi', 'Ota first. And nurses see everyone who gets hurt.', { mood: 'neutral' }],
    ['ryo', '{brisk}So she\u2019s seen who else came in purple.{/brisk}', { mood: 'neutral' }],
    ['aoi', '{brisk}A lead, and Ota safe. One stop.{/brisk}', { mood: 'neutral' }]],
    balanced: [
    ['ryo', 'East along the plaza, past the pool. Red cross on the door. Move.', { mood: 'neutral' }],
    ['@pan'],
    ['aoi', 'Ota first. He\u2019s the one we got out.', { mood: 'neutral' }],
    ['ryo', 'Fine. Then Gouki. Before he hurts anyone else.', { mood: 'neutral' }],
    ['aoi', 'And we work out how before you start swinging.', { mood: 'neutral' }]]
  },
    // 2) before the nurse: the first look at the gym crowd or a corner boss (Aoi notices the drift, doesn't explain it)
  drift: {
    fierce: [
    ['aoi', 'There they go again. Every one of them, drifting toward the gym.', { mood: 'neutral' }],
    ['ryo', 'So I go up the middle and hit whatever\u2019s pulling them. Simple.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'That gets us overwhelmed. You don\u2019t get to gamble my life with yours. Nurse first. South, by the pool.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'There they go again. Every one of them, drifting toward the gym.', { mood: 'neutral' }],
    ['ryo', 'Same line every time. Nobody\u2019s pushing them.', { mood: 'neutral' }],
    ['aoi', '{brisk}Something\u2019s reeling them in.{/brisk} We find the reel after the nurse. South, by the pool.', { mood: 'neutral' }]],
    balanced: [
    ['aoi', 'There they go again. Every one of them, drifting toward the gym.', { mood: 'neutral' }],
    ['ryo', '{slow}They don\u2019t even know they\u2019re walking.{/slow} I\u2019m stopping it.', { mood: 'neutral' }],
    ['aoi', 'Not while Ota\u2019s still shaking. Nurse first, Kazan. South, by the pool.', { mood: 'neutral' }]]
  },
    // 3) first visit: the hallway, the door, the nurse cornered by three bullies
  enter1: [['', '<strong>The Nurse\u2019s Office</strong><p>A stool lies on its side. The clinic door hangs forced off its latch. Three students with blank, purple-lit eyes have Shiraishi-sensei by the wrists, dragging her toward the hall.</p>'],
    ['bully1', 'Door\u2019s open now, Sensei. You\u2019re coming up to the gym.', { mood: 'angry' }],
    ['nurse', 'Let go of me! I kept the clinic shut\u2014I\u2019m not going up there!', { mood: 'sad' }],
    ['bully2', 'Nobody stays behind closed doors. G\u014dki wants everyone on the court.', { mood: 'neutral' }],
    ['bully4', 'Look who walked in. The delinquent and a new girl.', { mood: 'neutral' }], /* GG-412 (Ernest approved) */
    ['ryo', 'Hands off the nurse! Three of you dragging her out? That\u2019s low, even for this school.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'Sensei, get behind the desk. We\u2019ll handle this.', { mood: 'neutral' }],
    ['bully1', 'Wrong office, Kazan. You\u2019re both coming up to the gym too.', { mood: 'neutral' }],
    ['ryo', 'Nah. Right office. Wrong day for you.', { hype: 1, mood: 'neutral' }]],
  // 4) after the fight (v4.14): she is shaken and has no idea what is going on; she only saw Mizuno with the same eyes as the
  // attackers and says where he is; Aoi wants to question him; then she heals Ryo's hand. Nothing about other relays, Gouki or the crowd.
  /* v6.7.39: Locked Nurse's Office post-fight rewrite (unified lines 10-25; smog combo inside after line 15; q_mb_lib starts on exit) */
  after1: [['@cin', 'smoke'],
    ['nurse', 'Their eyes\u2026 What was that?', { mood: 'sad' }],
    ['', '<p class="dim">The nurse looks at Ryo, then at Aoi.</p>'],
    ['nurse', 'Good, you found him.', { mood: 'happy' }],
    ['@fn', function (next) { nurseReveal(next); }],
    ['aoi', 'Didn\u2019t waste any time.', { mood: 'neutral' }],
    ['', '<p class="dim">Aoi nods at the bed.</p>'],
    ['aoi', 'And you\u2014you got behind the door before the pull took you.', { mood: 'neutral' }],
    ['nurse', 'I locked the clinic doors as soon as I heard the screaming. The deadbolt held\u2014until they forced my latch.', { mood: 'sad' }],
    ['@fn', function (next) { if (!SAVE.sc.ch1SmogCombo && typeof playGymSmogCombo === 'function') { SAVE.sc.ch1SmogCombo = 1; save(); playGymSmogCombo(function () { W.dlg = true; next(); }); } else next(); }],
    ['', '<p class="dim">The clinic ceiling speaker crackles to life.</p>'],
    ['gouki', 'Two students who didn\u2019t bend\u2026 How fascinating. Let\u2019s see how long that lasts. Every wing on this campus is sealed behind my smog now\u2014every one except the Library. Mizuno is already lining the next batch up for me. Come save them, Kazan\u2014or listen to how quiet that building gets.', { pa: 1, mood: 'calm' }],
    ['ryo', 'He\u2019s toying with us. Turning the whole school into his game.', { mood: 'angry' }],
    ['aoi', 'Let him play. There are still students breathing in that library\u2014we don\u2019t leave them to him.', { mood: 'neutral' }],
    ['ryo', 'Lock the door behind us, Sensei. You\u2019ll be safe in here.', { mood: 'neutral' }],
    ['nurse', 'I will. And listen\u2014if either of you gets hurt out there, get back here and tap me. There are plenty of supplies here, and anything I hear goes straight on the board.', { mood: 'neutral' }],
    ['nurse', 'One more thing\u2014there\u2019s a training room next door, it\u2019s unlocked. If you need a minute to sharpen up before you head out into that smog, use it.', { mood: 'neutral' }],
    ['ryo', 'Training? Now? G\u014dki\u2019s counting down the clock on those students in the library\u2014we don\u2019t have time for drills.', { mood: 'angry' }],
    ['aoi', 'And if we walk in half-ready and drop, nobody walks out of that library. One minute to sharpen up\u2014or we hand him the whole school. Your call.', { mood: 'neutral' }]],
  after1b: { fierce: [], strategic: [], balanced: [] },
  back: ['Door\u2019s locked behind you. Sit if you need patching up.', 'Back again? Let me see.', 'Quietly, please. Someone\u2019s sleeping it off behind the curtain.'],
  wake0: [['{P}', '{ME}. Hey. Wake up. I got you to the nurse\u2019s office\u2026 but we\u2019re not alone.'], // v4.12: knocked out before you ever met her
    ['', '<p>Three students with blank, purple-lit eyes have the school nurse backed against the medicine cabinet.</p>']],
  wake: [['nurse', 'Easy. Stay down a second.', { mood: 'sad' }], ['{P}', 'You went down hard. I carried you in.']],
  /* v4.37a (Ernest t898u): after you get out of the bed and walk over to her */
  wake2: [['nurse', 'Up already? Let me look at you.', { mood: 'neutral' }], ['nurse', 'You\u2019ll live. I patched up the bruises.', { mood: 'happy' }], ['nurse', 'Your pride is your own problem.', { mood: 'neutral' }]],
  /* v6.5.37: energy blackout at the cot. Aoi/Ryo only; do not reuse wake2 fight-KO words. */
  wakeEnergy: [['aoi', 'Kazan. Hey. Stay with me. I got you back to the office.', { mood: 'neutral' }], ['ryo', 'That pull. It all came down at once.', { mood: 'neutral' }], ['aoi', 'We walked too far in. Next time we stay on the open path.', { mood: 'neutral' }]],
  // 6) the chalkboard (later visits): one line per relay still standing, then Gouki
  board: { get mb_lib() { return mzUi('Library (west): Mizuno. Heavy books, quiet tricks. Don\u2019t let him read your next move.', 'Library (west): save the students.'); },
    mb_art: 'Art & Music Wing (north-east): Kurosawa Mai. She fights to a beat. Break the rhythm.',
    mb_cafe: 'Cafeteria (south-west): Kurata. Hit his tray every turn, or he eats it.',
    mb_field: 'Sports Storehouse (south-east): Bando. Hit him every turn or he takes the lane fee.',
    gouki: 'Gym doors (north): Gouki. Anyone still holding a corner may fight at his side.',
    none: 'Nothing new yet. I\u2019ll write down anything I hear.',
    clear: 'All four corners are quiet. Gouki is alone at the gym doors. Be careful.',
    done: 'The school is quiet. Thank you, both of you.' },
  // 7) the room's other spots
  spot: { cabinet: 'Medicine cabinet. Bandages, ice packs, a lot of labels in very neat handwriting.',
    vend: 'The drink machine in the corner is sold out. Every single slot.',
    curtain: 'The top cot, behind the folding rail. If you get knocked out, this is where you wake up.',
    get cot() { return (SAVE.sc && SAVE.sc.otaBed && !(typeof otaLeftBed === 'function' && otaLeftBed())) ? 'Ota\u2019s still gray. But he\u2019s breathing steady now. Let him rest.' : (SAVE.sc && SAVE.sc.otaBed) ? 'This was Ota\u2019s cot. He was getting better\u2026 he never stood a chance.' : 'The lower cot. Empty.'; },
    stool: 'You set the stool upright. It wobbles and tips over again.' }
};
SCENES.drift = NURSE_TXT.drift; SCENES.nurse1 = NURSE_TXT.enter1; SCENES.nurse2 = NURSE_TXT.after1; SCENES.nurse3 = NURSE_TXT.after1b; SCENES.nurse4 = []; /* v4.14: the lines come from healedLines() */ SCENES.reveal = NURSE_TXT.reveal;
/* v6.5.35: NURSE_TXT.aoiStop is path-keyed; scene('after') appends nurseTxt('aoiStop') at play time */
PT.nurse = 'nurse_fig';
/* v6564-nurse: nametag is "Nurse" until she says her name; then the intro card, then Shiraishi-sensei. */
function nurseKnown() { try { return !!(SAVE && SAVE.sc && (SAVE.sc.nurseName || SAVE.sc.nurse)); } catch (eK) { return false; } }
function nurseLabel() { return nurseKnown() ? NURSE_NAME : 'Nurse'; }
function nurseSyncName() {
  NM.nurse = nurseLabel();
  try { if (typeof CXD !== 'undefined' && CXD.nurse) CXD.nurse.n = NM.nurse; } catch (eC) {}
  try { if (typeof CX_CAST !== 'undefined') CX_CAST.forEach(function (e) { if (e && e.id === 'nurse') e.n = NM.nurse; }); } catch (eH) {}
}
function nursePtUrl(mood) { var u = (typeof ptPaintUrl === 'function') && ptPaintUrl('nurse', mood || 'neutral'); return u || (typeof IMG !== 'undefined' && IMG.nurse_fig) || ''; }
function nurseReveal(done) {
  SAVE.sc = SAVE.sc || {};
  var first = !SAVE.sc.nurseName;
  SAVE.sc.nurseName = 1;
  try { save(); } catch (eS) {}
  nurseSyncName();
  var skip = !!(typeof root !== 'undefined' && root.FFF_SKIP_INTRO);
  charIntro('nurse', done, (first && !skip) ? { force: 1 } : {});
}
NM.nurse = 'Nurse';
var _nurseLoad = load;
load = function () { var r = _nurseLoad.apply(this, arguments); try { nurseSyncName(); } catch (eN) {} return r; };
/* ================= v4.13 BOND DECISIONS =================
 * Aoi's calls. Each decision picks (or switches) the Bond path: Fierce = Ember Breaker, Strategic = Detention Slip,
 * Balanced = Hundred Fist Barrage (STORY.bond*). A decision counts once; later wins feed the current path. The first one
 * comes in the aftermath of the scripted courtyard fights; then the nurse's plan, then one after each relay boss. */
var BOND_Q = {
  first: { q: '<b>Aoi asks</b><p>\u201cKazan, there\u2019s too many of them!\u201d</p>', /* sun3-ch1 (Ernest t3233u): the choice happens as the crowd pours out */
    o: { fierce: ['Stand and fight', 'Fierce path'], strategic: ['Read the numbers. Fall back.', 'Strategic path'], balanced: ['Grab the three', 'Compassionate path'] } },
  mini: { q: '<b>Aoi\u2019s call</b><p>The relay is coming to. What now?</p>',
    o: { fierce: ['Shake them awake for answers', 'Fierce'], strategic: ['Search the room for clues', 'Strategic'], balanced: ['Make sure they\u2019re okay first', 'Compassionate'] } } };
BOND_Q.mini_mb_cafe = { q: '<b>Aoi asks</b><p>He\u2019s reaching for seconds. What do you do?</p>', o: { fierce: ['Knock it out of his hand', 'Fierce'], strategic: ['Swap it for clean bread', 'Strategic'], balanced: ['Talk him out of it', 'Compassionate'] } }; // v4.40
BOND_Q.mini_mb_field = { q: '<b>Aoi asks</b><p>Gouki\u2019s crack has him by the feet. What do you do?</p>', o: { fierce: ['It was me. Get up', 'Fierce'], strategic: ['Read his stride. Find the gap', 'Strategic'], balanced: ['It\u2019s over, Bando. Stop running', 'Compassionate'] } }; /* v4.47 #15; sun3-dread-race: BOND_CHOICES_PLAN 3.4 (approved t3407s13200) */
BOND_Q.mini_mb_art = { q: '<b>Aoi asks</b><p>The monitor has him cornered.</p>', o: { fierce: ['Charge in, fist first', 'Fierce'], strategic: ['Slip past to the stage door', 'Strategic'], balanced: ['Draw them to you', 'Compassionate'] } }; // v4.37c; v4.42 #6 (Ernest): the redone scene
var BOND_TXT = {
  first: { _door: 1, /* sun3-ch1 (Ernest t3233u, t3237u, t3238u): picked as the crowd pours out of the gym. Each path acts; Ota (half-gray) goes WITH them
     * ("He's fading. Nurse's office."), then @cin escape (the run to the nurse's door, Ota between them), his color comes back at the door,
     * then the lines about the three taken back, Aoi stays (patch6: no burned-hand talk; Ota is the reason) */
    fierce: [["@fn", opnFaceFoes],
    ["ryo", "{shout}Then come on!{/shout} Who\u2019s first?", { "hype": 1, mood: 'angry' }],
    ["", "<p class=\"dim\">Ryo plants his feet. The fire climbs back over his knuckles.</p>"],
    ["aoi", "{fast}Hey! What are you doing?{/fast}", { mood: 'angry' }],
    ["aoi", "Look at Ota. {fast}He\u2019s fading.{/fast}{p} Nurse\u2019s office. {shout}Now!{/shout}", { mood: 'angry' }],
    ["", "<p class=\"dim\">She hauls Ryo off by the collar. He gets an arm under Ota on the way, and they run with him between them.</p>"],
    ["@cin", "escape"],
    ["@fn", opnOtaWake],
    ["ota", "\u2026Kazan? I\u2019m\u2026 I\u2019m okay. I think I\u2019m okay.", { mood: 'sad' }],
    ["ryo", "One. We got one out.{p} {slow}They took the other three back.{/slow} I could\u2019ve handled those guys.", { mood: 'angry' }],
    ["aoi", "You\u2019d be in there with them.{p} We get them back. With you in one piece.", { mood: 'neutral' }],
    ["ryo", "I\u2019m still going after Gouki.", { mood: 'neutral' }],
    ["aoi", "I know.{p} {slow}That\u2019s what worries me.{/slow}{p} \u2026I\u2019m coming. Somebody has to keep you from burning up.", { mood: 'neutral' }]],
    strategic: [["ryo", "Ten. Twelve. More behind them.{p} {fast}We can\u2019t hold this.{/fast} And Ota\u2019s fading.", { mood: 'neutral' }],
    ["aoi", "Then he comes with us. Nurse\u2019s office.{p} {brisk}Your instinct, my count.{/brisk}{p} {fast}Three. Go!{/fast}", { mood: 'neutral' }],
    ["", "<p class=\"dim\">They hook Ota\u2019s arms over their shoulders and run.</p>"],
    ["@cin", "escape"],
    ["@fn", opnOtaWake],
    ["ota", "\u2026Kazan? I\u2019m\u2026 I\u2019m okay. I think I\u2019m okay.", { mood: 'sad' }],
    ["ryo", "He\u2019s back. {slow}The other three aren\u2019t.{/slow} They dragged them inside.", { mood: 'neutral' }],
    ["aoi", "He\u2019s feeding on them. He won\u2019t let go of them now.", { mood: 'neutral' }],
    ["ryo", "Then we find out how he\u2019s pulling them, and cut it.", { mood: 'neutral' }],
    ["aoi", "{brisk}Then we cut it. Together. My count.{/brisk}", { mood: 'neutral' }]],
    balanced: [["ryo", "{shout}Ota!{/shout}", { mood: 'angry' }],
    ["", "<p class=\"dim\">Ryo gets Ota up first, an arm across his shoulders. Then he turns back for the three boys on the pavement.</p>"],
    ["ryo", "{shout}Tanaka!{/shout} I\u2019m not leaving them here.", { mood: 'angry' }],
    ["aoi", "You can\u2019t carry them and fight.{p} {fast}He\u2019s fading.{/fast} Nurse\u2019s office. {shout}Move!{/shout}", { mood: 'angry' }],
    ["", "<p class=\"dim\">She takes Ota\u2019s other arm and pulls them both away.</p>"],
    ["@cin", "escape"],
    ["@fn", opnOtaWake],
    ["ota", "\u2026Kazan? I\u2019m\u2026 I\u2019m okay. I think I\u2019m okay.", { mood: 'sad' }],
    ["ryo", "{slow}We got you.{/slow}{p} But they took the other three back. I was right there.", { mood: 'sad' }],
    ["aoi", "Then we get them back.", { mood: 'neutral' }],
    ["ryo", "{slow}I\u2019m not leaving him to pull more people in.{/slow}", { mood: 'neutral' }],
    ["aoi", "Neither am I.", { mood: 'neutral' }]] },
    mini_mb_art: { /* route matrix: locked path, then the answer */ _mx: 1,
  fierce: {
    fierce: [
    ['ryo', 'Go. Get out of here.', { hype: 1, mood: 'neutral' }],
    ['', '<p class="dim">The first-year bolts. Kurosawa\u2019s drumbeat thuds through the hall. The pack turns on Ryo.</p>'],
    ['aoi', 'They move to her beat. {fast}Here they come, Kazan!{/fast}', { mood: 'neutral' }],
    ['ryo', '{fast}Then I break the beat. Cover me.{/fast}', { mood: 'neutral' }],
    ['aoi', 'I\u2019ve got you. Don\u2019t outrun me.', { mood: 'neutral' }]],
    balanced: [
    ['ryo', 'You. Nurse\u2019s office. You\u2019re safe there.', { mood: 'neutral' }],
    ['aoi', 'Kurosawa\u2019s drums can\u2019t reach there. We\u2019ll check on you after.', { mood: 'neutral' }],
    ['ryo', 'Happy? He\u2019s out of it. Now we finish this.', { mood: 'neutral' }],
    ['aoi', 'Good. Now the pack. Stay with me, Kazan.', { mood: 'neutral' }],
    ['', '<p class="dim">The first-year hurries off toward the nurse.</p>']],
    strategic: [
    ['', '<p class="dim">The pack turns to the noise. The first-year slips out, calling back.</p>'],
    ['', '<p class="dim">\u201cKurosawa fights to the drum. Break her rhythm!\u201d</p>'],
    ['aoi', 'Break her rhythm. He gave us the plan. Don\u2019t throw it away.', { mood: 'neutral' }],
    ['ryo', 'Don\u2019t make me regret listening.', { mood: 'neutral' }]] },
  balanced: {
    fierce: [
    ['ryo', 'Go. Get out of here.', { hype: 1, mood: 'neutral' }],
    ['', '<p class="dim">The first-year bolts. Kurosawa\u2019s drumbeat thuds through the hall. The pack turns on Ryo.</p>'],
    ['aoi', 'They move to her beat. {fast}Here they come, Kazan!{/fast}', { mood: 'neutral' }],
    ['ryo', 'He\u2019s out. Now they all come for me.', { mood: 'neutral' }],
    ['aoi', 'Us. {slow}Two of us.{/slow} Stay close.', { mood: 'neutral' }]],
    balanced: [
    ['ryo', 'You. Go wait at the nurse\u2019s office. You\u2019re safe there.', { mood: 'neutral' }],
    ['aoi', 'Kurosawa\u2019s drums can\u2019t reach you there. We\u2019ll check on you after.', { mood: 'neutral' }],
    ['ryo', 'Nobody touches him. They want him, they go through me.', { mood: 'neutral' }],
    ['aoi', '{slow}\u2026Through us.{/slow} Fine. Both of us.', { mood: 'neutral' }],
    ['', '<p class="dim">The first-year hurries off toward the nurse.</p>']],
    strategic: [
    ['', '<p class="dim">The pack turns to the noise. The first-year slips out, calling back.</p>'],
    ['', '<p class="dim">\u201cKurosawa fights to the drum. Break her rhythm!\u201d</p>'],
    ['aoi', 'He\u2019s out. And he gave us her rhythm.', { mood: 'neutral' }],
    ['ryo', 'He\u2019s clear of it. Good. Now we use it.', { mood: 'neutral' }],
    ['aoi', 'I\u2019d have kept him with us.{p} {quiet}\u2026Yours was better.{/quiet}', { mood: 'neutral' }]] },
  strategic: {
    fierce: [
    ['ryo', 'Go. Get out of here.', { hype: 1, mood: 'neutral' }],
    ['', '<p class="dim">The first-year bolts. Kurosawa\u2019s drumbeat thuds through the hall. The pack turns on Ryo.</p>'],
    ['aoi', 'They move to her beat. {fast}Here they come, Kazan!{/fast}', { mood: 'neutral' }],
    ['ryo', '{brisk}Then I\u2019m off the beat. Count me in, Hayase.{/brisk}', { mood: 'neutral' }]],
    balanced: [
    ['ryo', 'You. Nurse\u2019s office. You\u2019re safe there.', { mood: 'neutral' }],
    ['aoi', 'The drums can\u2019t reach you there. We\u2019ll check on you after.', { mood: 'neutral' }],
    ['ryo', 'Go. They\u2019re too busy staring at me to follow.', { mood: 'neutral' }],
    ['', '<p class="dim">The first-year hurries off toward the nurse.</p>']],
    strategic: [
    ['', '<p class="dim">The pack turns to the noise. The first-year slips out, calling back.</p>'],
    ['', '<p class="dim">\u201cKurosawa fights to the drum. Break her rhythm!\u201d</p>'],
    ['aoi', '{brisk}Break her rhythm. I\u2019m already counting.{/brisk}', { mood: 'neutral' }],
    ['ryo', '{brisk}Then I\u2019ll be the wrong beat.{/brisk}', { mood: 'neutral' }]] } },
    mini: { /* legacy fallback, same matrix axes */ _mx: 1,
  fierce: {
    fierce: [
    ['ryo', 'Hey. Wake up. Who put that thing in you?', { mood: 'neutral' }],
    ['aoi', 'Easy, Kazan. Easy.', { mood: 'neutral' }],
    ['aoi', 'He heard you. He can barely keep his eyes open.', { mood: 'neutral' }],
    ['ryo', 'Then he can answer with them shut.', { mood: 'neutral' }]],
    balanced: [
    ['aoi', 'Hey. You\u2019re okay. You\u2019re back.', { mood: 'neutral' }],
    ['ryo', 'Take it slow. It\u2019s over.', { mood: 'neutral' }],
    ['ryo', 'He\u2019s awake. Every minute counts. Ask him.', { mood: 'neutral' }],
    ['aoi', 'We ask when he can answer. Not a second before.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'Look at this. Notes, a map of the school\u2026 and the gym, circled.', { mood: 'neutral' }],
    ['ryo', 'So they were all told where to send people.', { mood: 'neutral' }],
    ['ryo', 'A circled gym. We already knew that much.', { mood: 'neutral' }],
    ['aoi', 'The notes say someone sent them. That\u2019s who we want.', { mood: 'neutral' }]] },
  balanced: {
    fierce: [
    ['ryo', 'Hey. Wake up. Who put that thing in you?', { mood: 'neutral' }],
    ['aoi', 'Easy, Kazan. Easy.', { mood: 'neutral' }],
    ['aoi', 'Give him a breath. You\u2019re trying to get him back, remember?', { mood: 'neutral' }],
    ['ryo', 'I know. I want whoever did this stopped.', { mood: 'neutral' }]],
    balanced: [
    ['aoi', 'Hey. You\u2019re okay. You\u2019re back.', { mood: 'neutral' }],
    ['ryo', 'Take it slow. It\u2019s over.', { mood: 'neutral' }],
    ['ryo', 'He needs a second. I\u2019ll stay close.', { mood: 'neutral' }],
    ['aoi', 'Close enough to help. Not so close he can\u2019t breathe.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'Look at this. Notes, a map of the school\u2026 and the gym, circled.', { mood: 'neutral' }],
    ['ryo', 'So they were all told where to send people.', { mood: 'neutral' }],
    ['ryo', 'Keep the notes. We can ask when he\u2019s steady.', { mood: 'neutral' }],
    ['aoi', 'Yes. You don\u2019t need to hold him up to get one more answer.', { mood: 'neutral' }]] },
  strategic: {
    fierce: [
    ['ryo', 'Hey. Wake up. Who put that thing in you?', { mood: 'neutral' }],
    ['aoi', 'Easy, Kazan. Easy.', { mood: 'neutral' }],
    ['aoi', 'One question. Watch whether he can follow it.', { mood: 'neutral' }],
    ['ryo', 'Then we keep it to what he saw.', { mood: 'neutral' }]],
    balanced: [
    ['aoi', 'Hey. You\u2019re okay. You\u2019re back.', { mood: 'neutral' }],
    ['ryo', 'Take it slow. It\u2019s over.', { mood: 'neutral' }],
    ['ryo', 'Give him room. I\u2019ll check whether anything here explains it.', { mood: 'neutral' }],
    ['aoi', 'I\u2019ll listen when he\u2019s ready.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'Look at this. Notes, a map of the school\u2026 and the gym, circled.', { mood: 'neutral' }],
    ['ryo', 'So they were all told where to send people.', { mood: 'neutral' }],
    ['ryo', 'Keep the notes with the map. Same destination, more than one instruction.', { mood: 'neutral' }],
    ['aoi', 'We check whether the hands match.', { mood: 'neutral' }]] } }
};
/* v4.24 (Ernest): after the courtyard choice Aoi explains she has the same power through the bond (the flame's source is never told) */
/* sun3-ch1: at the nurse's door, after the first choice (no fox; Aoi's slash puts them down, only Ryo's fire frees them) */
var BOND_SHARE = [['aoi', 'You saw him in the doorway.'],
  ['ryo', '{slow}He\u2019s not watching them. He\u2019s pulling them in.{/slow}'],
  ['ryo', 'You dropped six of \u2019em in one slash. You can knock that thing out of them too?'],
  ['aoi', 'I put them down. That\u2019s all my blade\u2019s ever done.'], ['', '<p class="dim">She looks at her sword.</p>'], ['aoi', '{slow}But the dark came out of them.{/slow}'],
  ['aoi', 'Your fire\u2026 you were right next to me.'],
  ['ryo', 'Great\u2026 so I\u2019m your battery now?'],
  ['aoi', 'The fire must have bonded with me too.'], ['', '<p class="dim">Behind them, a student groans.</p>'], ['aoi', '{fast}Move.{/fast}']];
/* patch7 (t3253u): the door ends on the push to the nurse (Ota still gray); then BOND_HALL: in, and down the hall on the run */
var BOND_NURSE = { fierce: [['', '<p class="dim">Ota sags between them. The gray is creeping up his neck.</p>'], ['aoi', 'Get the door, Kazan. {shout}Now.{/shout}']], strategic: [['', '<p class="dim">Ota sags between them. The gray is creeping up his neck.</p>'], ['aoi', '{fast}No time. Nurse\u2019s office.{/fast}'], ['ryo', '{fast}Door. Go.{/fast}']], balanced: [['', '<p class="dim">Ota sags between them. The gray is creeping up his neck.</p>'], ['ryo', 'Hang on, Ota. We\u2019re almost there.'], ['aoi', '{fast}Inside. Now.{/fast}']] };
var BOND_HALL = [['@fn', opnHall],
  ['ryo', 'You dropped six of \u2019em in one slash. You can knock that thing out of them too?', { mood: 'neutral' }],
  ['aoi', 'I put them down. That\u2019s all my blade\u2019s ever done.', { mood: 'neutral' }], ['', '<p class="dim">She looks at her sword.</p>'], ['aoi', '{slow}But the dark came out of them.{/slow}', { mood: 'neutral' }],
  ['aoi', 'Your fire\u2026 you were right next to me.', { mood: 'neutral' }],
  ['ryo', 'Great\u2026 so I\u2019m your battery now?', { mood: 'neutral' }],
  ['aoi', 'The fire must have bonded with me too.', { mood: 'neutral' }], ['', '<p class="dim">Behind them, a student groans.</p>'], ['aoi', '{fast}Move.{/fast}', { mood: 'angry' }],
  ['@fn', opnHallEnd],
  ['@fn', opnIntoNurse]];
var BOND_LOCK = { fierce: 'Something in Ryo\u2019s chest settles on a road, and it burns. <b class="bpf">The Fierce path.</b>', strategic: 'Something in Ryo\u2019s chest settles on a road, calm and clear. <b class="bps">The Strategic path.</b>', balanced: 'Something in Ryo\u2019s chest settles on a road, rising and falling like the sea. <b class="bpb">The Compassionate path.</b>' }

/* v4.24: the later decisions are Ryo / Aoi banter that ends in a decision they make together. The question and its three
 * answers are the same on every path; the banter before it changes with the LOCKED path (Aoi is strategic by nature: she
 * agrees with a Strategic Ryo, argues most with a Fierce one and gives in, and comes round to his way later on; on Balanced
 * she sometimes agrees and sometimes not). Lines with { obj: 1 } are Aoi's objections to a Fierce Ryo: dropped once she has
 * folded in (FOLD later decisions done). mid = the Balanced path's middle answer for that question (STORY.bondGrade). */
var BOND_MID = { dg_gouki: 'strategic', dg_lib: 'strategic', dg_art: 'fierce', dg_cafe: 'strategic', dg_field: 'fierce', mini_mb_lib: 'strategic', mini_mb_art: 'fierce', mini_mb_cafe: 'strategic', mini_mb_field: 'fierce' };
var BOND_FOLD = [3, 6]; // Fierce: decisions 1-3 she gives in, 4-6 she half agrees, 7+ she has folded in
var FIERCE_END = [
  ['aoi', 'You\u2019re rushing again. I\u2019ll cover you anyway.'],
  ['aoi', 'Still too fast. But I\u2019m with you.'],
  ['aoi', 'Fine. Fast. I\u2019ll watch your back.']];
var BANTER = {
  dg_lib: { fierce: [
    ['ryo', 'Mizuno\u2019s behind that door. I\u2019m going in.', { hype: 1 }],
    ['aoi', 'His book takes people. Look first.', { obj: 1 }],
    ['ryo', 'I\u2019ll look. Then I\u2019ll hit him.', { obj: 1 }]],
    strategic: [
    ['aoi', 'Every time he reads, the crack flares. Watch for it.'],
    ['ryo', 'Then I hit him when he stops to breathe.'],
    ['aoi', 'I\u2019ll call it.']],
    balanced: [
    ['ryo', 'Every page he reads takes something from them.'],
    ['aoi', 'I know. We stop him the moment he breathes.'],
    ['ryo', 'One gap. Then we move.'],
    ['aoi', 'A real gap. Not one you wish for.']] },
  dg_art: { fierce: [
    ['ryo', 'That beat\u2019s in my head. I\u2019m shutting it off.', { hype: 1 }],
    ['aoi', 'Charge in on her beat and you play her song.', { obj: 1 }],
    ['ryo', 'Then stay out of my swing.', { obj: 1 }]],
    strategic: [
    ['aoi', 'Every fourth beat she looks at the crack, like she\u2019s taking orders.'],
    ['ryo', 'Then she won\u2019t see us switch sides.'],
    ['aoi', 'On the fourth beat.']],
    balanced: [
    ['ryo', 'Every beat, another kid walks to Gouki.'],
    ['aoi', 'On three. Not before.'],
    ['ryo', 'Fine. Three.']] },
  dg_cafe: { fierce: [
    ['ryo', 'He\u2019s distracted. I\u2019m going in swinging.', { hype: 1 }],
    ['aoi', 'He outweighs you by fifty kilos. This isn\u2019t a schoolyard dare.', { obj: 1 }],
    ['ryo', 'Then watch my back.', { obj: 1 }]],
    strategic: [
    ['aoi', 'He drops his guard when he reaches for the tray.'],
    ['ryo', 'Make him reach. Then I break through before he gets it back.'],
    ['aoi', 'I\u2019ll watch the hand. Don\u2019t give him the next mouthful.']],
    balanced: [
    ['ryo', '{slow}Kurata used to share his lunch.{/slow} We stop this without breaking him.'],
    ['aoi', 'Yes. But he can still break you while you\u2019re holding back.'],
    ['ryo', 'Hard enough to stop him. I can judge that.', { mood: 'neutral' }],
    ['aoi', 'Keep looking at him, then. Not at who he used to be.', { mood: 'neutral' }]] },
  dg_field: { fierce: [
    ['ryo', 'He\u2019s fast. I take away his room to run.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'You\u2019ll tire out first. He hasn\u2019t stopped in days.', { obj: 1, mood: 'neutral' }],
    ['ryo', 'He\u2019s been running for days. I\u2019m ending it. Watch my back.', { obj: 1, mood: 'neutral' }]],
    strategic: [
    ['aoi', 'He takes the far corner wide every lap.', { mood: 'neutral' }],
    ['ryo', 'Then we don\u2019t chase. We make him come to us there.', { mood: 'neutral' }],
    ['aoi', 'I\u2019ll watch his turn. You keep the inside line.', { mood: 'neutral' }]],
    balanced: [
    ['ryo', 'He\u2019s been running for days. We have to get him off that lap.', { mood: 'neutral' }],
    ['aoi', 'Not by letting him run straight through you.', { mood: 'neutral' }],
    ['ryo', 'I\u2019ll meet him. You cover where he might turn.', { mood: 'neutral' }],
    ['aoi', 'Call your side before you move. I\u2019ll take the other.', { mood: 'neutral' }]] },
  mini_mb_art: { fierce: [
    ['ryo', 'Drums stopped. Now she answers me.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'She just got her own head back. {shout}Back off.{/shout}', { obj: 1, mood: 'angry' }],
    ['ryo', 'And whoever put that beat in it is still out there.', { obj: 1, mood: 'neutral' }]],
    strategic: [
    ['aoi', 'Someone wrote the gym\u2019s name under every bar.', { mood: 'neutral' }],
    ['ryo', 'So the rhythm had a destination. Find who set it.', { mood: 'neutral' }],
    ['aoi', 'Keep that question. Check whether she can answer first.', { mood: 'neutral' }]],
    balanced: [
    ['ryo', 'Kurosawa, can you hear me? Who did this?', { mood: 'neutral' }],
    ['aoi', 'Let her come round. Wanting to help doesn\u2019t make her ready.', { mood: 'neutral' }],
    ['ryo', 'I don\u2019t want anyone else ending up like her.', { mood: 'neutral' }],
    ['aoi', 'Neither do I. Give her enough breath to answer.', { mood: 'neutral' }]] } };
/* the partner's reaction to the shared decision (by the locked path and how well the answer fits); playing as Aoi, Ryo reacts */
var BOND_REACT = { aoi: { fierce: { best: '' /* patch6 (Ernest t3243u): the generic 'I heard you. I still don't like it.' is cut on every Fierce path */, best2: 'Same argument, Kazan. It hasn\u2019t gone away.', mid: 'Slowing down is right. Keep it that way.', clash: 'Now you want to wait? Fine. Tell me what you\u2019re watching.' },
    balanced: { best: 'I see who you\u2019re trying to help.{p} Okay. I\u2019m with you.', mid: 'That might work. Give me a second to find my place in it.', clash: 'That\u2019s rougher than I expected from you. Don\u2019t stop looking at them.' },
    strategic: { best: '{brisk}Same read. I\u2019ll cover the gap.{/brisk}', mid: 'Different angle. Show me what you want them watching.', clash: 'Then we adjust. What do you need me to cover?' } },
  ryo: { fierce: { best: 'About time. Don\u2019t start giving me orders with it.', mid: 'Your angle, then. Don\u2019t waste it.', clash: 'That\u2019s your plan? \u2026Then we do it fast. I\u2019m not waiting long.' },
    balanced: { best: 'I want them out of this. Tell me where you need me.', mid: 'I can try that. Keep talking if I get ahead of you.', clash: 'Leaves them exposed. So I stand in front. Fast.' },
    strategic: { best: 'Then I\u2019ll take the opening you make.', mid: 'Different route, same opening. I see it.', clash: 'Change the angle, then. I\u2019ll cover your way through.' } } };
function bondDone(B) { return Object.keys(B.picks).filter(function (k) { return k !== 'first'; }).length; }
function bondStage(B) { var n = bondDone(B); return n < BOND_FOLD[0] ? 0 : n < BOND_FOLD[1] ? 1 : 2; }
/* the banter before a later decision, for the locked path */
function bondBanter(id) { var B = STORY.bond(SAVE), p = B.path, T = BANTER[id] && BANTER[id][p]; if (!T) return [];
  if (p !== 'fierce') return T.slice(); var st = bondStage(B), L = T.filter(function (l) { return !(st >= 2 && l[2] && l[2].obj); }); return L.concat([FIERCE_END[st]]); }
function bondQ(id) { return BOND_Q[id] || BOND_Q[id.split('_')[0]]; }
/* v4.37 (Ernest): the library's ONE decision. Mizuno is coming to: where did that power come from? Three ways to find out
 * that the next place is Arts & Crafts (the Art & Music Wing): Fierce = he says it outright; Strategic = he lets a hint slip
 * that Ryo and Aoi don't get, the nurse decodes it; Balanced = they leave him be and a saved student tells the nurse.
 * SAVE.sc.mz keeps the outcome for the nurse's hand-in (QTALK_MZ). Lines stay at 16 words or fewer. */
BOND_Q.dg_gouki = { q: '<b>Aoi\u2019s call</b><p>Gouki\u2019s behind those doors. How do we go in?</p>',
  o: { fierce: ['Straight through the doors', 'Fierce'], strategic: ['Watch him first', 'Strategic'], balanced: ['Call him out', 'Compassionate'] } };
BOND_TXT.dg_gouki = { _mx: 1,
  fierce: {
    fierce: [
    ['ryo', 'That\u2019s the gym. Everyone we couldn\u2019t save is in there.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'Then we don\u2019t waste it. Sides, then doors.', { mood: 'neutral' }],
    ['ryo', 'Fine. Then I go through.', { mood: 'neutral' }]],
    balanced: [
    ['{LEAD}', 'Gouki! Come out and face us.', { hype: 1 }],
    ['{PARTNER}', 'He heard you. Now watch the doors.']],
    strategic: [
    ['aoi', 'One look at the doors. Then we go in.', { mood: 'neutral' }],
    ['ryo', 'One look. Tanaka\u2019s in there.', { mood: 'neutral' }]] },
  balanced: {
    fierce: [
    ['ryo', 'Tanaka, Mori, Kimura. They\u2019re in there.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'I know. Go first. I\u2019ve got the sides.', { mood: 'neutral' }],
    ['ryo', 'If anyone gets hit, it\u2019s me, not them.', { mood: 'neutral' }]],
    balanced: [
    ['{LEAD}', 'Gouki! Come out and face us.', { hype: 1 }],
    ['{PARTNER}', 'Good. Now everyone heard we gave him the chance.']],
    strategic: [
    ['aoi', 'One look at the doors. We go in on a count, not a rush.', { mood: 'neutral' }],
    ['ryo', 'I\u2019ll watch your back. Take your look.', { mood: 'neutral' }]] },
  strategic: {
    fierce: [
    ['ryo', 'Front doors, loud. Everyone watches the guy making noise.', { mood: 'neutral' }],
    ['aoi', 'And nobody watches me. {brisk}Make it loud. I\u2019ll be inside.{/brisk}', { mood: 'neutral' }]],
    balanced: [
    ['{LEAD}', 'Gouki! Come out and face us.', { hype: 1 }],
    ['{PARTNER}', 'Let him answer. Watch what moves at the doors.']],
    strategic: [
    ['aoi', 'Right door\u2019s hinges are fresh. Left one\u2019s warped.', { mood: 'neutral' }],
    ['ryo', '{brisk}Saw a kid kick it this morning. Right door.{/brisk}', { mood: 'neutral' }]] } };
BOND_Q.mini_mb_lib = { q: '<b>Mizuno’s choice</b><p>Mizuno wasn’t forced—he chose Gouki. How do you answer?</p>',
  o: {
    fierce: ['Anyone who sells out their own classmates goes through the floor', 'Fierce'],
    strategic: ['Gouki is giving them what they want. Cut off his leverage', 'Strategic'],
    balanced: ['Leave him. Twelve classmates are still in that gym', 'Compassionate'] } };
BOND_TXT.mini_mb_lib = {
  fierce: [['ryo', 'I don’t care why he did it. Anyone who sells out their own classmates goes through the floor.', { hype: 1, mood: 'rage' }], ['aoi', 'Keep that fire aimed at Gouki, Kazan. There are more wings left.', { mood: 'neutral' }]],
  strategic: [['ryo', 'Gouki isn’t just breaking people—he’s giving them what they want. That’s how he holds the other wings.', { mood: 'neutral' }], ['aoi', 'Then we cut off his leverage one wing at a time.', { mood: 'neutral' }]],
  balanced: [['ryo', 'Leave him. Twelve classmates are still in that gym—we’re bringing every last one of them out.', { mood: 'neutral' }], ['aoi', 'Agreed. Not one of them stays behind tonight.', { mood: 'neutral' }]] };
/* ---- v4.24 the first choice's path effects around Ryo (no fox, no animal shapes): Fierce = flame (red-orange), Balanced =
 * a rolling sea (sea green), Strategic = a calm, glowing river (bright blue). Procedural canvas drawing on #wbfx, under the
 * dialogue box; reduced motion = a still glow in the same colour. Preview (hover / focus / first tap) at k 1, the pick
 * flares to ~2.2 and fades, then the choice goes through. ---- */
var BFX = { p: null, k: 0, t: 0, parts: [], raf: 0, flare: null, last: 0 };
var BFX_COL = { fierce: '#ff5a36', balanced: '#2fd3a8', strategic: '#4fb4ff' };
function bfxRM() { try { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) || !!root.FFF_RM; } catch (e) { return false; } }
function bfxCv() { var c = $('#wbfx'); if (!c) { c = document.createElement('canvas'); c.id = 'wbfx'; var d = $('#wdlg'); d.parentNode.insertBefore(c, d); } return c; }
function bfxAt() { var e = W.ryo && W.ryo.el, c = bfxCv(), cr = c.getBoundingClientRect(); if (!e) return { x: cr.width / 2, y: cr.height * 0.4, h: 120 }; var r = e.getBoundingClientRect();
  return { x: r.left + r.width / 2 - cr.left, y: r.bottom - cr.top, h: Math.max(60, r.height) }; }
function bfxSet(p) { if (BFX.p === p && !BFX.flare) return; BFX.p = p; if (p) { BFX.k = BFX.k || 0; ev('world:bond:fx:preview:' + p); } bfxRun(); }
function bfxRun() { if (BFX.raf) return; BFX.last = 0; var step = function (ts) { BFX.raf = 0; var dt = BFX.last ? Math.min(0.05, (ts - BFX.last) / 1000) : 0.016; BFX.last = ts; if (bfxDraw(dt)) BFX.raf = requestAnimationFrame(step); }; BFX.raf = requestAnimationFrame(step); }
function bfxStop() { if (BFX.raf) cancelAnimationFrame(BFX.raf); BFX.raf = 0; BFX.p = null; BFX.k = 0; BFX.parts = []; BFX.flare = null; var c = $('#wbfx'); if (c) { c.getContext('2d').clearRect(0, 0, c.width, c.height); c.className = ''; } }
function bfxFlare(p, done) { /* v5.3.1 (Edge): a short flare, and a 700 ms watchdog so the pick never waits on rAF / a 0x0 canvas */
  var fired = false, wd = 0, g = W.scGen | 0; function finish() { if (fired) return; fired = true; clearTimeout(wd); if (!scOk(g)) { ev('world:bond:fx:stale'); return; } if (BFX.flare === F) { BFX.flare = null; BFX.p = null; BFX.k = 0; BFX.parts = []; try { var c = $('#wbfx'); if (c) { c.getContext('2d').clearRect(0, 0, c.width, c.height); c.className = ''; } } catch (e) {} } if (done) done(); }
  var F = { t: 0, d: bfxRM() ? 0.45 : 0.55, done: finish }; BFX.p = p; BFX.flare = F; try { if (root.INPUT && root.INPUT.rumble) root.INPUT.rumble('bond'); } catch (e) {} ev('world:bond:fx:flare:' + p);
  wd = setTimeout(function () { if (!fired) ev('world:bond:fx:watchdog'); finish(); }, 700); bfxRun(); }
function bfxDraw(dt) { try { return bfxDraw0(dt); } catch (e) { ev('world:bond:fx:err'); var F = BFX.flare; if (F) { F.t += dt; if (F.t >= F.d) { BFX.flare = null; if (F.done) F.done(); return false; } return true; } return false; } }
function bfxDraw0(dt) {
  var c = bfxCv(), w = c.clientWidth || view.clientWidth || root.innerWidth || 1280, h = c.clientHeight || view.clientHeight || root.innerHeight || 720, dpr = Math.min(2, root.devicePixelRatio || 1); /* v5.3.1: never stall on a 0x0 canvas */
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  var x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); BFX.t += dt;
  var F = BFX.flare, target = BFX.p ? 1 : 0; if (F) { F.t += dt; var q = Math.min(1, F.t / F.d); target = q < 0.2 ? 1 + 1.2 * (q / 0.2) : q < 0.45 ? 2.2 : Math.max(0, 2.2 * (1 - (q - 0.45) / 0.55)); }
  BFX.k += (target - BFX.k) * Math.min(1, dt * (F ? 30 : 8)); c.className = BFX.k > 0.02 ? 'on' : '';
  var A = bfxAt(), p = BFX.p, k = BFX.k, rm = bfxRM();
  if (p && k > 0.01) { if (rm) bfxStill(x, p, A, k); else if (p === 'fierce') bfxFlame(x, A, k, dt); else if (p === 'balanced') bfxSea(x, A, k); else bfxRiver(x, A, k, dt); }
  if (F && F.t >= F.d) { var d0 = F.done; BFX.flare = null; BFX.p = null; BFX.k = 0; BFX.parts = []; x.clearRect(0, 0, w, h); c.className = ''; if (d0) d0(); return false; }
  return !!(p || k > 0.01); }
function bfxGlow(x, X, Y, r, rgb, a) { var g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
function bfxStill(x, p, A, k) { var rgb = p === 'fierce' ? '255,90,40' : p === 'balanced' ? '40,200,160' : '80,170,255'; x.save(); x.globalCompositeOperation = 'lighter'; bfxGlow(x, A.x, A.y - A.h * 0.5, A.h * (0.9 + 0.2 * k), rgb, 0.32 * Math.min(1.6, k)); x.restore(); }
function bfxFlame(x, A, k, dt) { var P = BFX.parts, n = dt * 70 * k, hh = A.h;
  for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, rx = Math.cos(a) * hh * 0.34 * Math.random(); P.push({ x: A.x + rx, y: A.y - Math.random() * hh * 0.15, vx: -rx * 0.4 + (Math.random() - 0.5) * 12, vy: -hh * (0.75 + Math.random() * 0.7), l: 0, d: 0.45 + Math.random() * 0.5, r: hh * (0.06 + Math.random() * 0.07) }); }
  x.save(); x.globalCompositeOperation = 'lighter'; bfxGlow(x, A.x, A.y - hh * 0.45, hh * (0.8 + 0.25 * k), '255,70,20', 0.22 * Math.min(1.6, k));
  for (var j = P.length - 1; j >= 0; j--) { var q = P[j]; q.l += dt; if (q.l >= q.d) { P.splice(j, 1); continue; } var f = q.l / q.d; q.x += (q.vx + Math.sin(BFX.t * 9 + j) * 18) * dt; q.y += q.vy * dt;
    var r = q.r * (1 - f * 0.7), col = f < 0.25 ? '255,230,150' : f < 0.6 ? '255,140,40' : '230,50,20'; bfxGlow(x, q.x, q.y, r * 2.2, col, 0.55 * (1 - f) * Math.min(1, k)); }
  x.restore(); }
function bfxSea(x, A, k) { var hh = A.h, t = BFX.t, R = hh * (0.85 + 0.15 * Math.min(1.5, k)), top = A.y - hh * (0.25 + 0.3 * Math.min(1.5, k)) ;
  x.save(); x.beginPath(); x.ellipse(A.x, A.y - hh * 0.35, R, hh * 0.85, 0, 0, 6.283); x.clip(); x.globalAlpha = Math.min(1, k);
  var L = [[0.0, '30,120,110', 0.45, 1.0], [0.12, '40,175,150', 0.42, -1.3], [0.24, '90,225,190', 0.36, 1.7]];
  L.forEach(function (o, li) { var base = top + o[0] * hh + Math.sin(t * 1.3 + li) * hh * 0.05, amp = hh * (0.05 + 0.02 * li), wl = hh * (0.55 - li * 0.08);
    x.beginPath(); x.moveTo(A.x - R, A.y + 4); for (var X = A.x - R; X <= A.x + R; X += 4) x.lineTo(X, base + Math.sin(X / wl * 6.283 + t * o[3] * 1.6) * amp); x.lineTo(A.x + R, A.y + 4); x.closePath();
    var g = x.createLinearGradient(0, base - amp, 0, A.y); g.addColorStop(0, 'rgba(' + o[1] + ',' + o[2] + ')'); g.addColorStop(1, 'rgba(' + o[1] + ',0.05)'); x.fillStyle = g; x.fill();
    x.beginPath(); for (var X2 = A.x - R; X2 <= A.x + R; X2 += 4) { var Y2 = base + Math.sin(X2 / wl * 6.283 + t * o[3] * 1.6) * amp; if (X2 === A.x - R) x.moveTo(X2, Y2); else x.lineTo(X2, Y2); }
    x.strokeStyle = 'rgba(225,255,245,' + (0.35 + 0.15 * li) + ')'; x.lineWidth = Math.max(1, hh * 0.012); x.stroke(); });
  x.restore(); x.save(); x.globalCompositeOperation = 'lighter'; bfxGlow(x, A.x, A.y - hh * 0.4, hh * 0.9, '40,200,160', 0.14 * Math.min(1.6, k)); x.restore(); }
function bfxRiver(x, A, k, dt) { var hh = A.h, t = BFX.t, P = BFX.parts, kk = Math.min(1.6, k);
  x.save(); x.globalCompositeOperation = 'lighter'; bfxGlow(x, A.x, A.y - hh * 0.5, hh * (0.9 + 0.3 * kk), '70,160,255', 0.2 * kk);
  for (var b = 0; b < 5; b++) { var yy = A.y - hh * (0.15 + b * 0.16), wd = hh * (1.0 - Math.abs(b - 2) * 0.12); x.beginPath();
    for (var X = -wd; X <= wd; X += 5) { var Y = yy + Math.sin(X / hh * 3 + t * 0.9 + b) * hh * 0.025; if (X === -wd) x.moveTo(A.x + X, Y); else x.lineTo(A.x + X, Y); }
    x.setLineDash([hh * 0.22, hh * 0.12]); x.lineDashOffset = -t * hh * 0.35 * (b % 2 ? 0.8 : 1); var g = x.createLinearGradient(A.x - wd, 0, A.x + wd, 0); g.addColorStop(0, 'rgba(120,190,255,0)'); g.addColorStop(0.5, 'rgba(160,215,255,' + 0.45 * Math.min(1, kk) + ')'); g.addColorStop(1, 'rgba(120,190,255,0)');
    x.strokeStyle = g; x.lineWidth = Math.max(1.5, hh * 0.03); x.stroke(); }
  x.setLineDash([]); if (Math.random() < dt * 14 * kk) P.push({ x: A.x - hh * (0.8 + Math.random() * 0.2), y: A.y - hh * (0.15 + Math.random() * 0.65), l: 0, d: 1.6 + Math.random(), r: hh * (0.02 + Math.random() * 0.02) });
  for (var j = P.length - 1; j >= 0; j--) { var q = P[j]; q.l += dt; if (q.l >= q.d) { P.splice(j, 1); continue; } q.x += hh * 0.55 * dt; var f = q.l / q.d; bfxGlow(x, q.x, q.y + Math.sin(t * 2 + j) * 2, q.r * 3, '200,235,255', 0.7 * Math.sin(f * Math.PI) * Math.min(1, kk)); }
  x.restore(); }
function bondAsk(id, cb) {
  if (!STORY || !STORY.bondPick) { cb([]); return; }
  var B = STORY.bond(SAVE), Q = bondQ(id), kind = id.split('_')[0], tx = BOND_TXT[id] || BOND_TXT[kind] || {}, first = !B.path, me = SAVE.act || 'ryo', partner = other(me);
  if (B.picks[id] || id === 'none_') { cb(id === 'c2_masa_after' && window.FFF_MASA_BM ? window.FFF_MASA_BM.take() : []); return; } /* GGD-391 M1: the mid-fight pick is on file; its after-fight lines play once */
  function pick(p) { var r = STORY.bondPick(SAVE, id, p, BOND_MID[id]); if (r && r.n && id !== 'mini_mb_cafe' && id !== 'mini_mb_field') bxpPop(r.n, r.up); /* v4.37c; cafe+field show after acted beat */ if (id === 'mini_mb_lib') { SAVE.sc.mz = p; ev('world:mz:' + p); } bondStamp(id, p); save(); hud();
    ev('world:bond:' + id + ':' + p + (r && r.grade ? ':' + r.grade : '')); if (!first && p !== 'strategic') AU.play(p === 'fierce' ? 'fire_whoosh' : 'pl_heal', { gain: 0.6 });
    var raw = tx && tx._mx ? (((tx[B.path] || {})[p]) || []) : (tx[p] || []);
    var leadN = SAVE.act || 'ryo', partN = other(leadN);
    var L = raw.map(function (ln) { var who = ln[0] === '{LEAD}' ? leadN : ln[0] === '{PARTNER}' ? partN : ln[0]; return [who, ln[1], ln[2]]; });
    if (first && tx._door) L = [['', '<p class="dim">' + BOND_LOCK[p] + '</p>']].concat(L, BOND_NURSE[p] || [], BOND_HALL); /* sun3-ch1: the path locks in the moment, the talk waits for the door; patch7: the door is about Ota, the lore is talked on the run down the hall */
    else if (first) L = L.concat([['', '<p class="dim">' + BOND_LOCK[p] + '</p>']], BOND_SHARE, BOND_NURSE[p] || []);
    if (first && id === 'first') { var bi = L.findIndex(function (l) { return l[2] && l[2].bul === 0; }); if (bi >= 0) L.splice(bi + 1, 0, ['@cin', 'aoiMeet']); /* v4.30.1 (Ernest): once the bullies are gone, Aoi walks up to Ryo and he turns to her */ }
    if (first && id === 'first' && !tx._door) L.unshift(['@cin', 'ryoTo']); // v4.30 (Ernest): once he has picked his path, Ryo walks up to the bullies and faces them
    else if (r && id !== 'mini_mb_art' && id !== 'mini_mb_cafe' && id !== 'mini_mb_field' && !(tx && tx._noReact)) { var RX = BOND_REACT[partner][B.path] || {}, ln = r.grade === 'best' && B.path === 'fierce' && bondStage(B) >= 2 && RX.best2 ? RX.best2 : RX[r.grade]; if (ln) L.unshift([partner, ln]); }
    cb(L); }
  var pre = root.FFF_BOND; if (pre && STORY.BOND.P.indexOf(pre) >= 0) { pick(pre); return; } // tests
  if (!first && !root.FFF_BOND_NOBANTER && id !== 'mini_mb_art' && id !== 'mini_mb_cafe' && id !== 'mini_mb_field' && id !== 'mini_mb_lib') { /* v4.70: outcome scenes never get pre-choice banter */ var BL = bondBanter(id); if (BL.length) { ev('world:bond:banter:' + id + ':' + B.path); scene(null, BL, function () { ask(); }); return; } }
  ask();
  function ask() { ev('world:bond:ask:' + id);
    /* v4.13.1: Ryo (v4.24: whoever you play) answers in the SAME dialogue box the story talk uses. v4.24: the first (locking)
     * choice shows each answer in its path's colour with the path named, previews the path effect around Ryo on hover /
     * focus / the first tap, and plays it when picked. Later answers stay plain lines. */
    var qm = /<b>([\s\S]*?)<\/b>\s*<p>([\s\S]*?)<\/p>/.exec(Q.q), ql = qm ? qm[1] : '', qt = qm ? qm[2] : Q.q, asker = /Aoi/i.test(ql) ? 'aoi' : me, pt = asker === 'ryo' ? ryoPt() : PT[asker]; /* v6.5.63 ch2-bond: nameplate is Aoi when Aoi asks */
    var _pq = ptPaintUrl(asker, ptMoodOf(asker)), html = '<div class="sh' + (first ? ' bfxsh' : '') + (_pq ? ' pt-hang' : '') + '"><i class="pt2" style="background-image:url(' + (_pq || IMG[pt]) + ')"></i>' + (GEAR ? gearPt(asker) : '') + '<b class="snm">' + (NM[asker] || CNAME[asker]) + '</b></div>' +
      '<div class="tw bq"><p class="dim bqq">' + (ql && asker !== 'aoi' ? '<strong>' + ql + ':</strong> ' : '') + qt + '</p></div>'; /* v6.5.63 ch2-bond: Aoi nameplate already names her, so drop 'Aoi asks:' / 'Aoi\u2019s call:' from the body */
    var faceKey = asker; /* sun3-bondpic: current painted bust (dlgPaintKey / ptPaintUrl), not PT fig (aoi_blade_fig) */
    dialog(html, STORY.BOND.P.map(function (p) { return ['\u201c' + Q.o[p][0] + '.\u201d' /* masa-depot-fixes BF-011: never print the path/trait name on a bond choice */, function () { pick(p); }, 'bondopt bline bond-' + p + (first ? ' bcol' : '')]; }), faceKey, { speaker: 1, name: NM[asker] || CNAME[asker], face: faceKey });
    $('#wdlg').classList.add('scene', 'bask'); if (first) $('#wdlg').classList.add('bfirst'); ev('world:bond:say:' + id);
    if (first) bfxWire();
    if (cxAdd('bond', 1)) setTimeout(function () { if (!W.dlg) cxNote(['bond']); }, 2400); }
  function bfxWire() { var d = $('#wdlg'), bs = [].slice.call(d.querySelectorAll('button.bondopt')), sh = d.querySelector('.sh, .d2-who'), /* v6.5.42: d2 dialog has no .bt */ ptype = 'mouse', busy = false, fine = !!(root.matchMedia && root.matchMedia('(pointer: fine)').matches);
    function show(p) { bs.forEach(function (b, i) { var on = STORY.BOND.P[i] === p; b.classList.toggle('pre', on); if (on && root.INPUT && root.INPUT.mode !== 'touch' && !b.classList.contains('kfocus') && root.INPUT.setFocus) { try { root.INPUT.setFocus(b, 'hover'); } catch (e) {} } }); if (sh) { sh.dataset.p = p || ''; } bfxSet(p); } /* v5.3.1: the highlight follows the preview */
    bs.forEach(function (b, i) { var p = STORY.BOND.P[i];
      b.addEventListener('pointerdown', function (e) { ptype = e.pointerType || 'mouse'; });
      b.addEventListener('mouseenter', function () { if (!busy && ptype !== 'touch') show(p); });
      b.addEventListener('focus', function () { if (!busy && ptype !== 'touch') show(p); }); // a touch tap focuses the button first (Android): that must not count as the preview
      b.onclick = function (e) { e.stopPropagation(); if (busy) return; if (ptype === 'touch' && !fine && BFX.p !== p) { show(p); ev('world:bond:tap1:' + p); ptype = 'mouse'; return; } // tap once to preview, again to choose (touch screens only; v5.3.1: a mouse / pen / PC touchscreen picks on the first click)
        busy = true; show(p); b.classList.add('chosen'); AU.play('ui_sel'); if (p === 'fierce') AU.play('fire_whoosh', { gain: 0.7 }); else if (p !== 'strategic') AU.play('pl_heal', { gain: 0.7 }); ev('world:bond:choose:' + p);
        bfxFlare(p, function () { close(); pick(p); }); }; });
    var bx = d.querySelector('.bt, .d2-list'); if (bx) bx.addEventListener('mouseleave', function () { if (!busy) show(null); }); ev('world:bond:fx:wired:' + bs.length); }
}
/* v4.24 old saves (path chosen before v4.24, when it could still switch): a one-time screen to confirm the path or change it once */
function bondConfirm(done) { var B = STORY && STORY.bond ? STORY.bond(SAVE) : null; if (!B || !B.ask || !B.path) { if (done) done(); return; }
  var BD = STORY.BOND, cur = B.path; ev('world:bond:confirm:show:' + cur);
  dialog('<b>Your Bond path is now locked</b><p>From this version on, the path you pick in the courtyard stays for the whole game, and Ryo and Aoi share one Bond level. Your save was on <b class="bp' + cur[0] + '">' + BD.N[cur] + '</b> (party Lv ' + STORY.bondLv(SAVE) + ').</p><p class="dim">Keep it, or change it this one time. Your level stays the same either way.</p>',
    BD.P.map(function (p) { return [p === cur ? 'Keep ' + BD.N[p] + '<small>current path</small>' : 'Change to ' + BD.N[p] + '<small>one time only</small>', function () { STORY.bondRelock(SAVE, p); save(); hud(); ev('world:bond:confirm:' + p); toast(BD.N[p] + ' path locked.'); if (done) done(); }, 'bondopt bond-' + p + (p === cur ? ' cur hot' : '')]; })); }

function ntx(s) { return String(s).replace(/\{P\}/g, CNAME[other(SAVE.act)]).replace(/\{ME\}/g, CNAME[SAVE.act]); }
function nurseDone() { return !!(SAVE.sc.nurse || (root.FFF_NURSE_SKIP && root.FFF_NURSE_SKIP !== 0)); }
/* v4.14 what Ryo and Aoi know (slower reveal): the nurse names Mizuno only (sc.kn marks a save on these rules); the relays,
 * that they feed Gouki and the others come after the first one is down, and the nurse names each next one. A save from
 * before v4.14, or a test run that skips the nurse, knows everything once the nurse is done, as before. */
function oldKnow() { return nurseDone() && !SAVE.sc.kn; }
function known(id) { return !!(beaten(id) || (SAVE.qa && SAVE.qa === 'q_' + id) || SAVE.sc['k_' + id] || oldKnow() || (!dgOn() && nurseDone())); } // the old outdoor relays (test mode) stand in plain sight
function told(k) { if (SAVE.sc['t_' + k]) return true; if (k === 'fox') return false; if (k === 'relays') return false; /* v4.46 t1052u: relay theory only after nurse post-cafe debrief (never auto from relaysDown) */ return nurseDone() && (k === 'gouki' || k === 'nurse'); }
function tell(k) { if (!SAVE.sc['t_' + k]) { SAVE.sc['t_' + k] = 1; save(); ev('world:told:' + k); } }
