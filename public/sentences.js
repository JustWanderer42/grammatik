// Sentences test: German ⇄ English translation pairs in six levels.
// Line format: German alternatives ; separated | English alternatives ; separated.
// Text in (brackets) is a hint shown with the prompt, not part of the answer.

export const LEVELS = [
  { id: 1, name: "Everyday basics", sub: "greetings, facts, simple Präsens", icon: "🌱" },
  { id: 2, name: "Daily life", sub: "routines, plans, separable verbs", icon: "☕" },
  { id: 3, name: "Past & future", sub: "Perfekt, Präteritum, Futur", icon: "🕰️" },
  { id: 4, name: "Opinions & feelings", sub: "what you think and feel", icon: "💬" },
  { id: 5, name: "Travel & situations", sub: "hotels, trains, shops, restaurants", icon: "🧳" },
  { id: 6, name: "Trickier grammar", sub: "word order, Konjunktiv, relatives, cases", icon: "🧠" },
];

const RAW = {
1: `
Hallo, ich heiße Paul.; Hallo, ich bin Paul.|Hello, my name is Paul.; Hi, my name is Paul.; Hello, I'm Paul.; Hi, I'm Paul.
Wie heißt du?|What's your name? (du)
Ich bin fünfundzwanzig Jahre alt.; Ich bin fünfundzwanzig.|I'm twenty-five.; I'm twenty-five years old.
Ich bin müde.|I'm tired.
Heute ist es kalt.; Es ist heute kalt.|It's cold today.
Wo ist der Bahnhof?|Where is the station?; Where is the train station?
Ich verstehe nicht.; Ich verstehe das nicht.|I don't understand.
Sprechen Sie Englisch?|Do you speak English? (Sie)
Ich hätte gern einen Kaffee, bitte.; Ich möchte einen Kaffee, bitte.; Einen Kaffee, bitte.|I would like a coffee, please.
Wie viel kostet das?; Was kostet das?|How much is it?; How much does it cost?
Ich wohne in Berlin.|I live in Berlin.
Wir haben zwei Kinder.|We have two children.; We have two kids.; We've got two children.
Sie ist sehr nett.|She is very nice.; She is very kind.
Es ist acht Uhr.|It's eight o'clock.; It's eight.
Ich höre gern Musik.; Ich mag Musik sehr.|I really like music.; I like music a lot.; I like listening to music.; I love music.
Das ist mein Bruder.|This is my brother.; That's my brother.
Mein Vater ist Arzt.|My father is a doctor.; My dad is a doctor.
Hast du Hunger?|Are you hungry? (du)
Ich habe Durst.|I'm thirsty.
Das Wetter ist schön.; Es ist schönes Wetter.|The weather is nice.; The weather is good.; It's nice weather.
Woher kommst du?|Where are you from? (du); Where do you come from? (du)
Ich komme aus England.|I'm from England.; I come from England.
Ich lerne Deutsch.|I'm learning German.; I learn German.
Das Haus ist groß.|The house is big.; The house is large.
Die Katze schläft.|The cat is sleeping.; The cat sleeps.
Danke schön!; Vielen Dank!|Thank you very much!; Thanks a lot!; Many thanks!
Bis morgen!|See you tomorrow!
Ich weiß es nicht.; Ich weiß nicht.|I don't know.
Er ist nicht da.|He isn't here.; He's not here.; He isn't there.; He's not there.
Hier ist dein Schlüssel.|Here is your key. (du); Here's your key. (du)
Wir sind Freunde.|We are friends.; We're friends.
Sie arbeitet in einem Krankenhaus.|She works in a hospital.
Ich trinke keinen Kaffee.|I don't drink coffee.
Das Buch ist auf dem Tisch.|The book is on the table.
Wie geht es Ihnen?|How are you? (Sie)
Mir geht es gut, danke.; Gut, danke.; Danke, gut.|I'm fine, thank you.; I'm fine, thanks.; I'm well, thank you.; I'm good, thanks.
Es regnet.|It's raining.; It is raining.
Mein Lieblingsessen ist Pizza.|My favourite food is pizza.; My favorite food is pizza.
Die Kinder spielen im Garten.|The children are playing in the garden.; The kids are playing in the garden.
Ich habe einen Hund.|I have a dog.; I've got a dog.`,
2: `
Ich stehe jeden Tag um sieben Uhr auf.|I get up at seven every day.; I get up at seven o'clock every day.; Every day I get up at seven.
Ich frühstücke mit meiner Familie.|I have breakfast with my family.; I eat breakfast with my family.
Ich fahre mit dem Bus zur Arbeit.|I go to work by bus.; I take the bus to work.
Sie geht jeden Morgen joggen.|She goes jogging every morning.; She goes running every morning.
Wir essen oft im Restaurant.; Wir gehen oft essen.|We often eat in restaurants.; We often eat out.; We often eat at a restaurant.
Am Wochenende besuche ich meine Eltern.; Ich besuche am Wochenende meine Eltern.|At the weekend I visit my parents.; On the weekend I visit my parents.; I visit my parents at the weekend.; I visit my parents on weekends.
Ich koche heute Abend.; Heute Abend koche ich.|I'm cooking tonight.; I'm cooking this evening.; I'll cook tonight.
Kannst du mir helfen?|Can you help me? (du)
Ich muss einkaufen gehen.|I have to go shopping.; I need to go shopping.; I must go shopping.
Wir gehen heute Abend ins Kino.; Heute Abend gehen wir ins Kino.|We're going to the cinema tonight.; We're going to the movies tonight.; We are going to the cinema this evening.
Er sieht jeden Abend fern.|He watches TV every evening.; He watches television every evening.; He watches TV every night.
Ich rufe dich morgen an.|I'll call you tomorrow. (du); I'll phone you tomorrow. (du); I'm calling you tomorrow. (du)
Um wie viel Uhr fängt der Film an?; Wann fängt der Film an?|What time does the film start?; What time does the movie start?; When does the film start?; When does the movie start?
Ich mache die Tür zu.|I'm closing the door.; I close the door.
Mach bitte das Fenster auf.; Mach das Fenster auf, bitte.; Bitte mach das Fenster auf.|Please open the window. (du); Open the window, please. (du)
Ich räume mein Zimmer auf.|I'm tidying my room.; I tidy my room.; I'm cleaning up my room.
Wir treffen uns um drei Uhr.; Wir treffen uns um drei.|We're meeting at three.; We're meeting at three o'clock.; We meet at three.
Ich ziehe mich schnell an.|I get dressed quickly.; I'm getting dressed quickly.
Sie duscht jeden Morgen.|She showers every morning.; She takes a shower every morning.; She has a shower every morning.
Was machst du am Wochenende?|What are you doing at the weekend? (du); What are you doing this weekend? (du); What do you do at the weekend? (du)
Ich gehe früh ins Bett.|I go to bed early.; I'm going to bed early.
Er arbeitet von zu Hause.; Er arbeitet von zu Hause aus.; Er arbeitet zu Hause.|He works from home.; He is working from home.
Ich warte auf den Zug.|I'm waiting for the train.
Wir müssen jetzt gehen.|We have to go now.; We must go now.; We need to go now.; We have to leave now.
Ich habe heute keine Zeit.; Heute habe ich keine Zeit.|I don't have time today.; I have no time today.; I haven't got time today.
Darf ich hier rauchen?|May I smoke here?; Can I smoke here?
Er kommt um sechs Uhr nach Hause.; Er kommt um sechs nach Hause.|He comes home at six.; He comes home at six o'clock.; He gets home at six.
Ich lese gern vor dem Schlafen.; Vor dem Schlafen lese ich gern.|I like reading before I sleep.; I like to read before bed.; I like reading before bed.; I like to read before sleeping.
Wir laden unsere Freunde zum Essen ein.|We're inviting our friends to dinner.; We invite our friends to dinner.; We invite our friends for a meal.
Die Geschäfte machen um acht Uhr zu.; Die Geschäfte schließen um acht.; Die Läden machen um acht zu.|The shops close at eight.; The stores close at eight.; The shops close at eight o'clock.
Ich nehme den Regenschirm mit.|I'm taking the umbrella.; I'll take the umbrella with me.; I'm taking the umbrella with me.
Sie kauft jeden Samstag auf dem Markt ein.|She shops at the market every Saturday.; She does her shopping at the market every Saturday.
Ich will Deutsch lernen.; Ich möchte Deutsch lernen.|I want to learn German.; I'd like to learn German.
Er spielt am Dienstag Fußball.; Dienstags spielt er Fußball.|He plays football on Tuesday.; He plays football on Tuesdays.; He plays soccer on Tuesdays.
Wann hast du Geburtstag?|When is your birthday? (du)
Ich gehe mit dem Hund spazieren.|I'm walking the dog.; I'm taking the dog for a walk.; I walk the dog.
Mein Handy ist leer.; Mein Akku ist leer.|My phone is dead.; My phone battery is dead.; My battery is dead.
Wir fahren morgen in Urlaub.; Morgen fahren wir in Urlaub.|We're going on holiday tomorrow.; We're going on vacation tomorrow.
Ich ruhe mich ein bisschen aus.|I'm resting a little.; I'm having a little rest.; I'm going to rest a bit.
Ich hole dich vom Bahnhof ab.|I'll pick you up from the station. (du); I'm picking you up from the station. (du); I'll collect you from the station. (du)`,
3: `
Gestern bin ich ins Kino gegangen.; Ich bin gestern ins Kino gegangen.|Yesterday I went to the cinema.; I went to the cinema yesterday.; I went to the movies yesterday.
Wir haben in einem kleinen Restaurant gegessen.|We ate in a small restaurant.; We ate at a small restaurant.; We had dinner at a small restaurant.
Sie hat mir ein Buch geschenkt.|She gave me a book.; She gave me a book as a present.
Ich habe meine Schlüssel verloren.|I've lost my keys.; I lost my keys.
Hast du gut geschlafen?|Did you sleep well? (du)
Er ist letztes Jahr nach Spanien gefahren.; Letztes Jahr ist er nach Spanien gefahren.|He went to Spain last year.; Last year he went to Spain.
Als Kind wohnte ich auf dem Land.; Als Kind habe ich auf dem Land gewohnt.|As a child I lived in the countryside.; When I was a child I lived in the countryside.; As a child I lived in the country.
Es war sehr heiß.|It was very hot.
Ich hatte keine Zeit.|I didn't have time.; I had no time.
Was hast du gestern gemacht?|What did you do yesterday? (du)
Ich habe den ganzen Tag gearbeitet.|I worked all day.; I worked the whole day.; I've been working all day.
Sie sind um Mitternacht angekommen.|They arrived at midnight.
Wir haben uns in Berlin kennengelernt.|We met in Berlin.
Ich bin um sieben Uhr aufgestanden.; Ich bin um sieben aufgestanden.|I got up at seven.; I got up at seven o'clock.
Der Zug war zu spät.; Der Zug hatte Verspätung.|The train was late.
Morgen werde ich meine Großmutter besuchen.; Ich werde morgen meine Großmutter besuchen.|Tomorrow I will visit my grandmother.; I will visit my grandmother tomorrow.; I'll visit my grandmother tomorrow.; I'm going to visit my grandmother tomorrow.
Nächstes Jahr werde ich in Deutschland wohnen.; Ich werde nächstes Jahr in Deutschland wohnen.|Next year I will live in Germany.; I will live in Germany next year.; I'll live in Germany next year.; I'm going to live in Germany next year.
Es wird morgen regnen.; Morgen wird es regnen.|It will rain tomorrow.; It's going to rain tomorrow.
Ich habe das schon gesehen.|I've already seen that.; I have already seen it.; I already saw that.
Er hat noch nicht gegessen.|He hasn't eaten yet.; He has not eaten yet.
Ich war noch nie in Japan.|I've never been to Japan.; I have never been to Japan.
Wir waren drei Wochen in Italien.|We were in Italy for three weeks.; We spent three weeks in Italy.
Sie hat ihr Studium letztes Jahr abgeschlossen.|She finished her studies last year.; She graduated last year.; She finished university last year.
Ich habe ihn vor zwei Tagen gesehen.|I saw him two days ago.
Wo warst du?|Where were you? (du); Where have you been? (du)
Wir sind zu Hause geblieben.|We stayed at home.; We stayed home.
Er konnte nicht kommen.|He couldn't come.; He could not come.; He wasn't able to come.
Ich musste früh gehen.|I had to leave early.; I had to go early.
Das Konzert hat zwei Stunden gedauert.|The concert lasted two hours.
Ich habe meine Hausaufgaben vergessen.|I forgot my homework.; I've forgotten my homework.
Sie ist krank geworden.|She got sick.; She fell ill.; She became ill.; She got ill.
Früher habe ich viel geraucht.; Früher rauchte ich viel.|I used to smoke a lot.
Wir werden sehen.|We'll see.; We will see.
Ich werde dich anrufen, wenn ich ankomme.|I'll call you when I arrive. (du); I will call you when I arrive. (du); I'll call you when I get there. (du)
Was wirst du nach dem Studium machen?|What will you do after your studies? (du); What are you going to do after university? (du); What will you do after university? (du)
Ich habe gestern meinen Freund getroffen.; Gestern habe ich meinen Freund getroffen.|I met my friend yesterday.; Yesterday I met my friend.; I met my boyfriend yesterday.
Plötzlich klingelte das Telefon.; Plötzlich hat das Telefon geklingelt.|Suddenly the phone rang.; Suddenly the telephone rang.
Er hat die ganze Nacht nicht geschlafen.|He didn't sleep all night.; He didn't sleep the whole night.
Wir sind mit dem Auto gefahren.|We went by car.; We drove.; We travelled by car.
Ich habe es dir doch gesagt!|I told you so! (du); I did tell you! (du); I told you!`,
4: `
Ich finde das Buch sehr interessant.|I find the book very interesting.; I think the book is very interesting.
Meiner Meinung nach ist das falsch.|In my opinion that's wrong.; In my opinion, that is wrong.; In my opinion it's wrong.
Ich glaube, dass er recht hat.; Ich glaube, er hat recht.|I think he's right.; I believe he's right.; I think that he is right.
Ich bin mir nicht sicher.|I'm not sure.
Das gefällt mir.|I like that.; I like it.
Das gefällt mir gar nicht.|I don't like that at all.; I don't like it at all.
Ich freue mich auf die Ferien.|I'm looking forward to the holidays.; I'm looking forward to the vacation.
Ich freue mich, dich zu sehen.|I'm glad to see you. (du); I'm happy to see you. (du); It's nice to see you. (du)
Es tut mir leid.; Tut mir leid.|I'm sorry.
Ich habe Angst vor Spinnen.|I'm afraid of spiders.; I'm scared of spiders.
Er ärgert sich über den Lärm.|He's annoyed about the noise.; He gets annoyed about the noise.; The noise annoys him.
Ich mache mir Sorgen um dich.|I'm worried about you. (du); I worry about you. (du)
Das ist mir egal.|I don't care.; It doesn't matter to me.; It's all the same to me.
Ich habe keine Lust.|I don't feel like it.; I'm not in the mood.
Hast du Lust, ins Kino zu gehen?|Do you feel like going to the cinema? (du); Do you fancy going to the cinema? (du); Do you want to go to the movies? (du)
Ich bin stolz auf dich.|I'm proud of you. (du)
Sie ist traurig, weil ihr Hund gestorben ist.|She's sad because her dog died.; She is sad because her dog has died.
Ich bin sehr froh darüber.|I'm very happy about it.; I'm very glad about that.
Das macht mich wütend.|That makes me angry.; It makes me angry.
Ich verstehe, was du meinst.|I understand what you mean. (du); I see what you mean. (du)
Ich bin anderer Meinung.|I disagree.; I don't agree.; I have a different opinion.
Da hast du recht.; Du hast recht.|You're right. (du); You are right. (du)
Das ist eine gute Idee.|That's a good idea.; That is a good idea.
Ich liebe dich.|I love you. (du)
Er fehlt mir.; Ich vermisse ihn.|I miss him.
Ich bin enttäuscht.|I'm disappointed.
Es ist wichtig, genug zu schlafen.|It's important to get enough sleep.; It's important to sleep enough.
Ich hoffe, dass es dir gefällt.; Ich hoffe, es gefällt dir.|I hope you like it. (du)
Ich interessiere mich für Geschichte.|I'm interested in history.
Wie findest du meine neue Wohnung?|What do you think of my new flat? (du); How do you like my new apartment? (du); What do you think of my new apartment? (du)
Es ist schade, dass du nicht kommen kannst.; Schade, dass du nicht kommen kannst.|It's a shame you can't come. (du); It's a pity you can't come. (du); It's a shame that you can't come. (du)
Ich bin nervös vor der Prüfung.|I'm nervous before the exam.; I'm nervous about the exam.
Mir ist langweilig.|I'm bored.
Das klingt gut.|That sounds good.; Sounds good.
Ich hätte lieber Tee.; Ich trinke lieber Tee.|I'd rather have tea.; I would prefer tea.; I prefer tea.; I'd prefer tea.
Ich bin überrascht.|I'm surprised.
Es ist mir peinlich.; Das ist mir peinlich.|I'm embarrassed.; It's embarrassing for me.
Ich vertraue dir.|I trust you. (du)
Ich kann ihn nicht leiden.; Ich mag ihn nicht.|I can't stand him.; I don't like him.
Zum Glück ist nichts passiert.; Glücklicherweise ist nichts passiert.|Luckily nothing happened.; Fortunately nothing happened.; Luckily, nothing happened.`,
5: `
Ich habe ein Zimmer für zwei Nächte reserviert.; Ich habe ein Zimmer für zwei Nächte gebucht.|I've booked a room for two nights.; I booked a room for two nights.; I have reserved a room for two nights.
Wann fährt der nächste Zug nach München?|When does the next train to Munich leave?; When is the next train to Munich?; What time is the next train to Munich?
Eine Fahrkarte nach Hamburg, bitte.|A ticket to Hamburg, please.; One ticket to Hamburg, please.
Von welchem Gleis fährt der Zug ab?; Von welchem Gleis fährt der Zug?|Which platform does the train leave from?; What platform does the train leave from?
Muss ich umsteigen?|Do I have to change trains?; Do I need to change?; Do I have to change?
Die Rechnung, bitte.; Zahlen, bitte.; Wir möchten zahlen, bitte.|The bill, please.; The check, please.; Could we have the bill, please?
Kann ich mit Karte zahlen?; Kann ich mit Karte bezahlen?|Can I pay by card?; Can I pay with a card?
Haben Sie einen Tisch für vier Personen?|Do you have a table for four? (Sie); Have you got a table for four? (Sie)
Was empfehlen Sie?; Was können Sie empfehlen?|What do you recommend? (Sie); What would you recommend? (Sie)
Ich bin Vegetarier.; Ich bin Vegetarierin.|I'm vegetarian.; I'm a vegetarian.
Wo sind die Toiletten?; Wo ist die Toilette?|Where are the toilets?; Where is the toilet?; Where's the bathroom?; Where are the restrooms?
Entschuldigung, wie komme ich zum Museum?|Excuse me, how do I get to the museum?
Gehen Sie geradeaus und dann links.|Go straight ahead and then left. (Sie); Go straight on and then turn left. (Sie); Go straight and then left. (Sie)
Ist es weit von hier?|Is it far from here?
Ich habe mich verlaufen.; Ich habe mich verirrt.|I'm lost.; I've got lost.; I got lost.
Können Sie das bitte wiederholen?|Can you repeat that, please? (Sie); Could you repeat that, please? (Sie)
Können Sie bitte langsamer sprechen?|Can you speak more slowly, please? (Sie); Could you speak more slowly, please? (Sie)
Ich suche eine Apotheke.|I'm looking for a pharmacy.; I'm looking for a chemist.
Haben Sie das in einer anderen Größe?|Do you have this in another size? (Sie); Do you have it in a different size? (Sie); Have you got this in another size? (Sie)
Kann ich das anprobieren?|Can I try this on?; May I try it on?; Can I try it on?
Ich schaue nur.; Ich schaue mich nur um.|I'm just looking.; I'm only looking.
Das ist zu teuer.|That's too expensive.; It's too expensive.
Der Flug hat zwei Stunden Verspätung.|The flight is delayed by two hours.; The flight is two hours late.; The flight has a two-hour delay.
Mein Koffer ist nicht angekommen.|My suitcase didn't arrive.; My suitcase hasn't arrived.; My luggage hasn't arrived.
Ich möchte ein Auto mieten.|I'd like to rent a car.; I would like to hire a car.; I'd like to hire a car.
Ist das Frühstück inbegriffen?; Ist Frühstück inklusive?|Is breakfast included?
Um wie viel Uhr müssen wir auschecken?|What time do we have to check out?; What time is check-out?
Die Dusche funktioniert nicht.|The shower isn't working.; The shower doesn't work.
Können Sie mir ein Taxi rufen?|Can you call me a taxi? (Sie); Could you call me a taxi? (Sie); Can you call a taxi for me? (Sie)
Ich hätte gern ein Glas Wasser.; Ein Glas Wasser, bitte.|I'd like a glass of water.; A glass of water, please.; I would like a glass of water.
Noch ein Bier, bitte.|Another beer, please.; One more beer, please.
Ich brauche einen Arzt.|I need a doctor.
Mir ist schlecht.|I feel sick.; I feel ill.; I don't feel well.
Rufen Sie die Polizei!|Call the police! (Sie)
Man hat mir meine Tasche gestohlen.; Meine Tasche wurde gestohlen.|My bag has been stolen.; Someone stole my bag.; My bag was stolen.
Wie lange dauert die Fahrt?|How long does the journey take?; How long is the journey?; How long does the trip take?
Gibt es hier in der Nähe einen Supermarkt?|Is there a supermarket near here?; Is there a supermarket nearby?
Das Museum ist montags geschlossen.|The museum is closed on Mondays.
Ich hätte gern eine Tüte, bitte.; Eine Tüte, bitte.|I'd like a bag, please.; A bag, please.
Haben Sie WLAN?; Gibt es hier WLAN?|Do you have Wi-Fi? (Sie); Is there Wi-Fi here?; Do you have wifi? (Sie)`,
6: `
Ich weiß nicht, ob er kommt.|I don't know if he's coming.; I don't know whether he's coming.; I don't know if he is coming.
Ich glaube, dass sie heute nicht arbeiten muss.|I think she doesn't have to work today.; I think that she doesn't have to work today.; I don't think she has to work today.
Weil es regnete, sind wir zu Hause geblieben.; Weil es geregnet hat, sind wir zu Hause geblieben.|Because it was raining, we stayed at home.; Because it rained, we stayed home.; We stayed at home because it was raining.
Wenn ich Zeit hätte, würde ich mehr lesen.|If I had time, I would read more.; If I had time, I'd read more.
Wenn ich reich wäre, würde ich um die Welt reisen.|If I were rich, I would travel around the world.; If I were rich, I'd travel the world.; If I was rich, I'd travel around the world.
Ich hätte das nicht machen sollen.; Das hätte ich nicht machen sollen.|I shouldn't have done that.; I should not have done that.
Könnten Sie mir bitte helfen?|Could you help me, please? (Sie); Could you please help me? (Sie)
Der Mann, der dort steht, ist mein Lehrer.|The man who is standing there is my teacher.; The man standing there is my teacher.; The man who's standing over there is my teacher.
Das ist die Frau, mit der ich gesprochen habe.|That's the woman I spoke to.; That is the woman I talked to.; That's the woman I spoke with.; That's the woman who I spoke to.
Das Buch, das ich lese, ist spannend.|The book I'm reading is exciting.; The book that I'm reading is exciting.; The book I'm reading is gripping.
Obwohl er müde war, hat er weitergearbeitet.; Obwohl er müde war, arbeitete er weiter.|Although he was tired, he kept working.; Although he was tired, he carried on working.; Even though he was tired, he kept working.
Bevor ich ins Bett gehe, putze ich mir die Zähne.|Before I go to bed, I brush my teeth.; I brush my teeth before I go to bed.
Nachdem wir gegessen hatten, gingen wir spazieren.; Nachdem wir gegessen hatten, sind wir spazieren gegangen.|After we had eaten, we went for a walk.; After we'd eaten, we went for a walk.; After eating, we went for a walk.
Ich habe ihm das Buch gegeben.|I gave him the book.; I gave the book to him.
Ich gebe es dir morgen.|I'll give it to you tomorrow. (du); I'm giving it to you tomorrow. (du)
Er hat mir gesagt, dass er krank sei.; Er hat mir gesagt, dass er krank ist.; Er sagte mir, er sei krank.|He told me that he was ill.; He told me he was sick.; He told me he was ill.
Das Haus wurde 1900 gebaut.|The house was built in 1900.
Die Tür wird um acht Uhr geschlossen.; Die Tür wird um acht geschlossen.|The door is closed at eight.; The door gets locked at eight.; The door is shut at eight o'clock.
Je mehr ich lerne, desto mehr verstehe ich.|The more I learn, the more I understand.
Ich habe vergessen, dich anzurufen.|I forgot to call you. (du); I forgot to phone you. (du)
Es ist nicht leicht, eine Wohnung zu finden.|It's not easy to find a flat.; It's not easy to find an apartment.; It isn't easy to find a flat.
Statt zu arbeiten, sieht er fern.|Instead of working, he watches TV.; Instead of working, he's watching TV.
Ich lerne Deutsch, um in Berlin zu arbeiten.|I'm learning German in order to work in Berlin.; I'm learning German to work in Berlin.; I'm learning German so I can work in Berlin.
Trotz des Regens sind wir spazieren gegangen.|Despite the rain, we went for a walk.; In spite of the rain, we went for a walk.
Wegen des Streiks fahren keine Züge.|Because of the strike, there are no trains.; Because of the strike, no trains are running.
Ich lasse mir die Haare schneiden.|I'm having my hair cut.; I'm getting my hair cut.; I get my hair cut.
Er tut so, als ob er nichts wüsste.; Er tut so, als wüsste er nichts.|He acts as if he knew nothing.; He pretends he doesn't know anything.; He acts as if he doesn't know anything.
Ich wünschte, ich könnte fliegen.|I wish I could fly.
An deiner Stelle würde ich das nicht tun.|If I were you, I wouldn't do that. (du); In your place I wouldn't do that. (du); If I were you I wouldn't do it. (du)
Ich habe niemanden gesehen.|I didn't see anyone.; I didn't see anybody.; I saw nobody.; I saw no one.
Niemand hat mich angerufen.|Nobody called me.; No one called me.; Nobody has called me.
Er hat nur zehn Euro.|He only has ten euros.; He has only ten euros.
Ich rauche nicht mehr.|I don't smoke anymore.; I don't smoke any more.; I no longer smoke.
Das hängt von dir ab.|It depends on you. (du); That depends on you. (du)
Ich wohne seit drei Jahren hier.|I've lived here for three years.; I've been living here for three years.
Er erinnert sich nicht an mich.|He doesn't remember me.
Woran denkst du?|What are you thinking about? (du); What are you thinking of? (du)
Es kann sein, dass es morgen regnet.; Es könnte morgen regnen.|It may rain tomorrow.; It might rain tomorrow.
Soll ich dir helfen?|Shall I help you? (du); Should I help you? (du); Do you want me to help you? (du)
Sobald ich fertig bin, komme ich zu dir.|As soon as I'm finished, I'll come to you. (du); As soon as I'm done, I'll come over. (du); As soon as I've finished, I'll come to you. (du)`,
};

function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); }
const strip = s => s.replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
export const SENTENCES = [];
for (const L of LEVELS) {
  for (const line of RAW[L.id].trim().split("\n")) {
    const [de, en] = line.split("|");
    const des = de.split(";").map(s => s.trim()), ens = en.split(";").map(s => s.trim());
    const hint = (ens[0].match(/\(([^)]*)\)/) || [])[1] || "";
    SENTENCES.push({ id: hash(des[0]), level: L.id, rank: SENTENCES.length, de: des, en: ens.map(strip), hint });
  }
}
export const SENT = Object.fromEntries(SENTENCES.map(s => [s.id, s]));
export const LEVEL = Object.fromEntries(LEVELS.map(l => [l.id, l]));
