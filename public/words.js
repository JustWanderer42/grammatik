// The 500 most common German words (roughly in frequency order, based on general corpus frequency lists).
// Line format: German | English. Alternatives are separated by commas; text in (brackets) is a hint, not part of the answer.
const RAW = `
der, die, das|the
und|and
sein|to be
in|in, into
ein, eine|a, an
zu|to, too
haben|to have
ich|I
werden|to become, will
sie|she, they
von|from, of, by
nicht|not
mit|with
es|it
sich|oneself, himself, herself, themselves
auch|also, too
auf|on, onto
für|for
an|at, on
er|he
so|so, like this
dass|that (conjunction)
können|can, to be able to
dieser|this
als|as, than, when
ja|yes
wie|how, like, as
bei|at, near, with
oder|or
wir|we
aber|but
dann|then
man|one, you (people in general)
da|there, since
sein (Possessiv)|his, its
noch|still, yet
nach|after, to
was|what
also|so, therefore
aus|out of, from
alle|all, everyone
wenn|if, when
nur|only, just
müssen|must, to have to
sagen|to say
um|around, at (time)
über|over, about
machen|to make, do
kein|no, not a
das Jahr|year
du|you (informal)
doch|but, yet, after all
gehen|to go, walk
geben|to give
sollen|should, to be supposed to
mein|my
wollen|to want
schon|already
wissen|to know (a fact)
kommen|to come
mehr|more
sehen|to see
gut|good, well
ihr|you (plural), her, their
immer|always
die Zeit|time
der Mensch|person, human being
der Tag|day
neu|new
wo|where
andere|other
jetzt|now
lassen|to let, leave
durch|through
hier|here
sehr|very
viel|much, a lot
bis|until, by
stehen|to stand
finden|to find
das Mal|time (occasion)
das Kind|child
bleiben|to stay, remain
die Frau|woman, wife
gegen|against
vor|before, in front of, ago
ganz|whole, quite
erst|first, only, not until
liegen|to lie, be located
heißen|to be called
der Mann|man, husband
denken|to think
das Land|country, land
nehmen|to take
tun|to do
dürfen|may, to be allowed to
groß|big, large, tall
glauben|to believe, think
halten|to hold, stop
mögen|to like
zeigen|to show
die Hand|hand
weil|because
führen|to lead
sprechen|to speak
klein|small, little
die Welt|world
bringen|to bring
leben|to live
das Leben|life
fahren|to drive, go (by vehicle)
meinen|to mean, think
fragen|to ask
das Haus|house
kennen|to know (a person, place)
unter|under, among
alt|old
die Stadt|city, town
heute|today
stellen|to put (upright)
spielen|to play
arbeiten|to work
die Arbeit|work, job
brauchen|to need
wieder|again
folgen|to follow
lernen|to learn
zwischen|between
das Problem|problem
lang|long
verstehen|to understand
setzen|to set, put
die Frage|question
bekommen|to get, receive
beginnen|to begin
ohne|without
erzählen|to tell
versuchen|to try
schreiben|to write
laufen|to run, walk
erklären|to explain
seit|since, for
die Woche|week
sitzen|to sit
der Teil|part
ziehen|to pull, move
die Seite|side, page
scheinen|to seem, shine
fallen|to fall
eigen|own
gehören|to belong
die Familie|family
hoch|high
treffen|to meet, hit
suchen|to look for
legen|to lay, put (flat)
jeder|every, each
das Beispiel|example
vorstellen|to introduce, imagine
erreichen|to reach
tragen|to carry, wear
wichtig|important
schaffen|to manage, create
lesen|to read
die Schule|school
verlieren|to lose
erkennen|to recognise
jung|young
die Geschichte|history, story
reden|to talk
während|during, while
aussehen|to look (appear)
das Geld|money
erscheinen|to appear
anfangen|to begin, start
erwarten|to expect
der Fall|case, fall
wohnen|to live (reside)
warten|to wait
helfen|to help
viele|many
die Art|kind, type, way
gewinnen|to win
schließen|to close
fühlen|to feel
bieten|to offer
das Ende|end
interessieren|to interest
erinnern|to remind, (sich) remember
die Stunde|hour
der Weg|way, path
das Wort|word
etwas|something, somewhat
nichts|nothing
alles|everything
wegen|because of
schön|beautiful, nice
die Mutter|mother
der Vater|father
die Eltern|parents
richtig|right, correct
möglich|possible
studieren|to study
hoffen|to hope
öffnen|to open
essen|to eat
trinken|to drink
der Freund|friend, boyfriend
die Freundin|friend (female), girlfriend
nein|no
bitte|please
danke|thank you
morgen|tomorrow
der Morgen|morning
der Abend|evening
die Nacht|night
schlafen|to sleep
hören|to hear, listen
kaufen|to buy
bezahlen|to pay
kosten|to cost
vergessen|to forget
das Wasser|water
das Auto|car
die Straße|street, road
die Tür|door
das Zimmer|room
der Name|name
das Buch|book
die Sprache|language
die Minute|minute
der Monat|month
gestern|yesterday
oft|often
nie|never
manchmal|sometimes
bald|soon
dort|there
einfach|simple, easy, simply
schwer|heavy, difficult
leicht|light, easy
schnell|fast, quick
langsam|slow
früh|early
spät|late
letzte|last
nächste|next
erste|first
zweite|second
der Kopf|head
das Auge|eye
das Herz|heart
der Körper|body
der Bruder|brother
die Schwester|sister
der Sohn|son
die Tochter|daughter
deutsch|German
weit|far, wide
kurz|short
nah|near, close
gleich|same, immediately
genau|exact, exactly
bestimmt|certain, certainly
besonders|especially
natürlich|of course, natural
wirklich|really, real
vielleicht|maybe, perhaps
bereits|already
der Lehrer|teacher
der Arzt|doctor
die Firma|company, firm
der Grund|reason, ground
die Idee|idea
die Möglichkeit|possibility
das Recht|right, law
der Platz|place, square, seat
das Ziel|goal, destination
die Uhr|clock, watch, o'clock
gefallen|to please, like
stimmen|to be right, vote
schauen|to look
verdienen|to earn, deserve
passieren|to happen
reisen|to travel
fliegen|to fly
anrufen|to call (phone)
aufstehen|to get up
ankommen|to arrive
sterben|to die
verkaufen|to sell
kochen|to cook
das Essen|food, meal
das Brot|bread
der Kaffee|coffee
der Tisch|table
das Bett|bed
die Wohnung|flat, apartment
das Wetter|weather
der Zug|train
der Bus|bus
die Reise|trip, journey
der Urlaub|holiday, vacation
die Musik|music
der Film|film, movie
das Spiel|game, match
das Bild|picture
die Zeitung|newspaper
der Brief|letter
das Handy|mobile phone
die Nummer|number
die Zahl|number, figure
der Preis|price, prize
das Ergebnis|result
die Antwort|answer
die Hilfe|help
die Liebe|love
der Fehler|mistake
die Stelle|place, position, job
der Punkt|point, full stop
zusammen|together
allein|alone
gern|gladly, like to
lieber|rather, preferably
fast|almost
etwa|about, approximately
sogar|even
eigentlich|actually
wohl|probably, well
jedoch|however
trotzdem|nevertheless
deshalb|therefore, that's why
sonst|otherwise, else
außerdem|besides, moreover
plötzlich|suddenly
sofort|immediately
endlich|finally, at last
zurück|back
weiter|further, on
gerade|just (now), straight
kaum|hardly
ziemlich|quite, rather
völlig|completely
oben|above, upstairs
unten|below, downstairs
links|left, on the left
rechts|right, on the right
der Krieg|war
die Regierung|government
die Politik|politics
die Gesellschaft|society, company
der Staat|state
das System|system
die Entwicklung|development
die Erfahrung|experience
der Anfang|beginning
die Zukunft|future
die Gruppe|group
der Raum|room, space
die Luft|air
die Sonne|sun
der Baum|tree
das Tier|animal
der Hund|dog
die Katze|cat
das Meer|sea
der Berg|mountain
die Farbe|colour
das Gesicht|face
die Stimme|voice
der Sommer|summer
der Winter|winter
das Mädchen|girl
der Junge|boy
die Leute|people
der Herr|gentleman, Mr
die Polizei|police
das Krankenhaus|hospital
das Fenster|window
die Küche|kitchen
der Garten|garden
das Glas|glass
das Licht|light
die Nachricht|message, news
das Thema|topic, subject
die Lösung|solution
der Moment|moment
die Mitte|middle, centre
die Ahnung|idea, clue
die Angst|fear
der Spaß|fun
das Gefühl|feeling
die Wahrheit|truth
das Ding|thing
die Sache|thing, matter
der Boden|floor, ground
schlecht|bad
krank|ill, sick
gesund|healthy
müde|tired
froh|glad
glücklich|happy, lucky
traurig|sad
schwarz|black
weiß|white
rot|red
grün|green
blau|blue
warm|warm
kalt|cold
heiß|hot
teuer|expensive
billig|cheap
voll|full
leer|empty
frei|free
fertig|ready, finished
sicher|safe, sure
offen|open
schwierig|difficult
interessant|interesting
toll|great
lieb|dear, kind
bekannt|known, famous
stark|strong
ähnlich|similar
verschieden|different, various
hinter|behind
neben|next to
trotz|despite
ob|whether, if
denn|because, then (in questions)
sondern|but (rather)
obwohl|although
bevor|before
nachdem|after (conjunction)
damit|so that, with it
wenig|little, few
einige|some, a few
jemand|someone
niemand|no one, nobody
selbst|oneself, even
welcher|which
wer|who
warum|why
wann|when
woher|where from
wohin|where to
dein|your (informal)
unser|our
euer|your (plural)
Ihr (formell)|your (formal)
Sie (formell)|you (formal)
mich|me (accusative)
mir|me (dative), to me
dich|you (accusative, informal)
dir|you (dative, informal), to you
ihn|him (accusative)
ihm|him (dative), to him
uns|us
euch|you (plural, accusative/dative)
ihnen|them (dative), to them
hallo|hello
tschüss|bye
eins|one
zwei|two
drei|three
vier|four
fünf|five
zehn|ten
hundert|hundred
tausend|thousand
halb|half
beide|both
der Euro|euro
der Mittag|noon, midday
das Wochenende|weekend
die Universität|university
der Beruf|profession, job
der Chef|boss
der Kunde|customer
die Kirche|church
der Laden|shop
das Geschäft|shop, business
der Markt|market
die Ecke|corner
die Kraft|strength, power
die Bedeutung|meaning
das Interesse|interest
schicken|to send
benutzen|to use
wählen|to choose, vote
der Bahnhof|station
das Geschenk|present, gift
die Tasche|bag, pocket
der Schlüssel|key
die Information|information
der Unterschied|difference
die Hälfte|half (noun)
Deutschland|Germany
`;

export const WORDS = RAW.trim().split("\n").map((line, rank) => {
  const [de, en] = line.split("|");
  const art = (de.match(/^(der|die|das) (?=[A-ZÄÖÜ])/) || [])[1] || "";
  const kind = art ? "noun" : /^to /.test(en) ? "verb" : "other";
  return { id: "w:" + de, de, en, rank, art, kind };
});
export const WORD = Object.fromEntries(WORDS.map(w => [w.id, w]));
export const BANDS = [[0, 100], [100, 200], [200, 300], [300, 400], [400, 500]];

// Accepted answers. German → English: any English alternative (ignoring "to", "a/the" and hints in brackets).
// English → German: the word with or without its article (unless articles are required).
const strip = s => s.replace(/\([^)]*\)/g, "").trim();
export function acceptedEn(w) {
  return w.en.split(",").map(strip).filter(Boolean);
}
export function acceptedDe(w, needArticle) {
  const out = [];
  for (const alt of w.de.split(",").map(strip).filter(Boolean)) {
    out.push(alt);
    if (w.art && !needArticle) out.push(alt.replace(/^(der|die|das) /, ""));
  }
  return out;
}
