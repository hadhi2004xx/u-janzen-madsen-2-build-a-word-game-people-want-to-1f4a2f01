// words.js — the dictionary. ~900 real English words, 3-8 letters, stored as
// one space-separated string per length band and split at load. Only common
// words: every entry must be a word a player recognises at a glance.
// Spawn words (3-6 letters) are drawn from this same list, so the board is
// always solvable: every falling tile belongs to a real word.
import { LETTER_VALUES, SPAWN_WORD_MIN_LEN, SPAWN_WORD_MAX_LEN } from './config.js';

const WORDS_3 = `act add age ago air all and ant ape apt arc are arm art ash ask ate awe axe
bad bag bar bat bay bed bee beg bet bid big bin bit bow box boy bud bug bun bus but buy
cab can cap car cat cod cog cop cow coy cry cub cup cut dad dam day den dew did die dig
dim dip dog dot dry dub due dug ear eat ebb egg ego elk elm end era eve eye fan far fat
fed fee few fig fin fir fit fix flu fly fog for fox fun fur gap gas gem get gig gin got
gum gun gut guy gym ham has hat hay hen her hey hid him hip his hit hog hop hot how hub
hue hug hum hut ice ill ink inn ion its jam jar jaw jet job jog joy jug jut keg ken key
kid kin kit lab lad lag lam lap law lay leg let lid lie lip lit log lot low mad man map
mar mat may men met mix mom mop mud mug mum nap net new nil nod nor not now nut oak oar
oat odd off oil old one opt orb ore our out owl own pad pal pan pat paw pay pea pen per
pet pie pig pin pit ply pod pop pot pro pry pub pun pup put rag ram ran rap rat raw ray
red rib rid rig rim rip rob rod rot row rub rug rum run rut sad sag sap sat saw say sea
see set sew she shy sip sir sit six ski sky sob sod son sow soy spa spy sub sue sum sun
tab tag tan tap tar tea ten the tie tin tip toe ton top tow toy try tub tug two use van
vat vet via vow war was wax way web wed wet who why win wit wok won yak yam yap yaw yen
yes yet you zip zoo`;

const WORDS_4 = `able acid aged also area army away baby back bail bait bake bald ball band
bank bare bark barn base bash bass bath bead beam bean bear beat beef beer bell belt
bend bent best beta bike bill bird bite bits blah bland blank blast bleak blend bless
blind block blood bloom blow blue blur board boat body boil bold bolt bomb bond bone
book boom boot born boss both bout bowl bulk bull bump burn bury bush bust busy butt
buzz cafe cage cake calf call calm came camp cane cape card care carp cart case cash
cast cave cell cent chap char chat chef chew chip chop chore cite city clad clam clan
clap claw clay clean clear clerk click cliff climb clip cloak clock close cloth cloud
club clue coal coat code coil coin cold colt comb come cone cook cool cope copy cord
core corn cost cozy crab crew crib crop crow cube cult cupid curb cure curl cute cuts
dare dark dart dash data date dawn daze dead deal dear debt deck deed deem deep deer
defy demo dent deny desk dial dice died diet dime dine ding dirt dish dive dock docs
does doge doll dome done door dose doted dove down doze drag dram draw drew drip drop
drum duck dude dues dull dump dune dust duty each earl earn ears ease east easy eats
echo edge edit eels eggs else emit ends epic era era even ever evil exam exit eyes
face fact fade fail fair fake fall fame fare farm fast fate fawn fear feat feed feel
feet fell felt fern feud few few field fierce fig fig file fill film find fine fins
fins fire firm first fish fist fizz flag flap flat flaw flea flee fleet flesh flex
flip flow foam foil fold folk fond food fool foot ford fore fork form fort foul four
fowl fox free frog from fuel full fund funk fury fuse fuss gain gala gale game gape
gaps gas gate gave gaze gear gecko geek gems gene gent germ gift girl give glad glam
glare glass glide gloom glory glove glow glue goal goat gold golf gone gong good gore
gown grab gram grand grant grape graph grasp grass grave gray great greed green greet
grief grill grim grin grip grit groan groom gross group grow grub grunt guard guess
guest guide guilt gulp gums guns guru gush gust guts guys hail hair half hall halo
halt hand hang hard harm harp hart hash hate hats haul have hawk haze head heal heap
hear heat heed heel held hell helm help herb herd hero hers hide high hike hill hint
hire his hiss hits hive hoard hold hole holy home hone honk hood hook hoop hope horn
hose host hour howl huge hull human hump hunt hurl hurt hush hut hype icon idea idle
inch into iron isle itch item jars jazz jeans jeep jell jerk jets jewel jobs jock
join joke jolt jots jowl joys jump junk jury just keen keep kept kept kick kids kind
king kiss kite kits knee knew knit knot know kudos lab labs lace lack ladder lady
laid lain lair lake lamp land lane laps lash last late laugh law lawn laws lays lazy
lead leaf leak lean leap learn lease leash least leave ledge leech left legs lend lens
lent less liar lid life lift like lily limb lime line link lion lip list lit live load
loan lock loft log long look loom loop lord lore lose loss lost lots loud love low luck
lump lunch lung lunge lurk lush lust lute lying mace made mage maid mail main
make male mall malt mama mane many maps mare mark mars mart mash mask mass mast mat
mate math mats matt maze meal mean meat meek meet melt memo mend menu meow mere mess
metal mew mews mice mics mids mild mile milk mill mime mind mine mint mint miss mist
mite mitt mix moan mock mode mods mold mole molt mom money monk mono mood moon moor
moot mop more morn most moth move much mule mull mum muse mush music must mute mutt
myth nags nail name nape nap nap navy near neat neck need nest nets never new news
next nice nick night nil nine node noise none noon nor north nose note noun nude null
numb nurse nut nuts oak oath oats obey odds off often oh oil old omit once one only
onto open oral orb ore ours out oven over owe owl own ox pace pack pact pads page
paid pain pair pale palm pan pane pant pap park part pass past pat path pats paw paws
pay peak pear peas peat peel peep peer peg pen pens pent pep per perk pest pet pets
pew phase phone photo pi pick pie piece pier pig pile pin pine ping pink pins pint
pint pipe pit pits pity plan plane plant plate play plea plead plot plow ploy plus
plum plus pocket poem poet point poke pole poll pond pool poor pop pope pork port pose
posh post pot pots pour pout pray prep prey price pride prime print prior prism
privy prize pro prod prof prog prom prompt prone proof prop pros proud prove prowl
pry pub puck puff pull pulp pulse pump punch punk punts pupil pure purr push put putt
putts quad quail qualm quart quay queen query quest quick quiet quilt quit quiz quota
quote rabbit race rack radar rage raid rail rain raise rally ramp rang range rank rant
rap rare rash rat rate rats raw ray rays react read real realm rear rebel rebus recap
red redo reed reef reel refer reign rein relay rely rem rent rep reply rest rets rev
rib ride ridge rig right ring riot rip rise risk rite rival river road roam roar robe
rock rode role roll roof rook room root rope rose rosy rot rote rough round route row
rub rude rugs ruin rule run rung runt rush rust rut rye sad safe saga sage sail sale
salt same sand sane sang sank sap sat save saw say scale scan scar scare scene scent
school scoot scope score scout scram scrap screen screw scrub seal seam search seat
sect secure seed seek seem seen seep seer self sell send sent serf serve set sets
sets seven sever sew sex shade shake shall shame shape share shark sharp shave she
shear shed sheep sheet shelf shell shift shine ship shirt shock shoe shoot shop shore
short shot shout show shown shred shrewd shut shy sick side sigh sign silk sill silly
silo since sing sink sip sir site sits six size skate ski skid skill skin skirt skull
sky slab slack slam slap slash slate slave sleep sleet slept slice slick slide slight
slim sling slip slit slot slow slug slum slur sly smack small smart smash smell smelt
smile smirk smoke smooth snack snail snake snap snare snarl sneak sneer snip snipe
snob snow snub snug soak soap soar sob sobs sock soda sofa soft soil sold sole solid
solo solve some son song sons soon soot sore sort soul sound soup sour south space
spade span spare spark spasm spawn speak spear speck speed spell spend spent spice
spill spin spine spiral spit spite split spoil spoke spoon sport spot spout spray
spread sprig spring sprint sprout spud spur spy squad squat squeak squid stab stack
staff stage stain stair stake stale stalk stall stamp stand star stare start stash
state station statue stay steam steel steep steer stem step stern stew stick stiff
still sting stink stir stock stoic stomp stone stood stool stoop stop store storm
story stove strap straw stray stream street stress stretch strict stride strike string
strip stroke stroll strong struck strut stuck stud study stuff style sub sub suit
suite sulk sum sun sung sunk sunny super supper sure surf surge surly survey swab
swam swap swarm sway swear sweat sweep sweet swell swept swift swim swine swing
swipe swirl switch sword sworn symbol sync system tab table tack tact tail take tale
talk tall tame tan tank tap tape taps tar target task taste tat taught tax taxi tea
teach team tear teas tease tech tell temp ten tend tent term tern test text than thank
that the their them then there these they thick thief thigh thin thing think third
this thorn those though thought thread threat three throat throne through throw thumb
thus tick tide tidy tie tier ties tiger tight tile till tilt time tin tint tiny tip
tire tissue title to toast today toe toes told toll tomb tome ton tone tones tong
tool tooth top tops tore torn toss total touch tough tour towel tower town toy toys
trace track trade trail train trait tramp trap trash travel tray tread treat tree
trek trend trial tribe trick tried trim trio trip troop trop trout troy true trunk
trust truth try tub tube tuck tuft tug tugs tulip tune turf turn tutor twig twin
twine twist two type ugly ulcer umpire un un unit united unity universal unlock
until up upon upper upset urban urge urn us use used user uses usual utter vague vain
vale valid value van vain vapor vary vast vat vault veer veil vein vent verb verse
very vest vet veto via vial vice view vine virgin visa vise visit visual vital
vivid vocal voice void volt vote vow voyage wage waist wait wake walk wall walnut
wander want war ward ware warm warn warp wart wash waste watch water wave wax way
ways weak wealth wear weary weave web wed wedge weed week weep weigh weird welcome
well west wet whale what wheat wheel when where which while whip whirl whisk white
who whole whose why wide widow width wife wild will win wind wine wing wink winner
winter wipe wire wise wish wit with within without witness wolf woman wonder wood
wool word work world worm worn worry worse worth wound wrap wreck wrist write wrong
wrote yard yarn year yell yellow yes yet yield yoke yolk you young your youth zero
zone zoo zoom`;

const WORDS_5 = `about above abuse actor acute adapt admit adopt adore adult after again
agent agile agree ahead alarm album alert alike alive allow alone aloud alpha altar
amaze amber amend among ample amuse angel anger angle angry animal ankle answer
anvil apart apple apply apron arena argue arise armor aroma array arrow aside asset
atlas attic audio audit avoid awake award aware awful bacon badge badly bagel baker
balmy banjo barren basic basil basin basis batch bathe beach beard beast beech beefy
began begin begun being belly below bench bendy berry beset bests bicep biker billy
binge biome birch birth black blade blame blank blast blaze bleak blend bless blind
blink bliss blitz block blood bloom blown blues bluff blunt board boast bonus boost
booty booze borax bored born bosom bossy botch bound boxer brace braid brain brake
brand brass brave bread break breed breeze brick bride brief bright bring broad broke
brook broom broth brown brush bubble buddy budget buffer buffs buggy build built bulb
bulky bumpy bunch bundle bunker bunny burst bury bushy busty buyer buzzy cabin cable
cache cactus cagey cairo camel campy canal canary candor candy canoe canon canter caper
cards cargo carol carry carts carve cashy casted catch cater cattle cause cease cedar
cellar cents chain chair chalk champ chant chaos chap clap clash class clause claw clean
clear cleft clerk clever click cliff climb clock clone cloth cloud clover club clue
coach coast cobra cocoa code codex coffee coil coin cold collapse collar colony color
comet comic comma common compact company compare compete compile complete complex
compose compound concept concern concert conclude concord concur condition conduct
confess confident confirm conflict confuse congress connect consent consider consist
constant contact contain content contest context control convert cook cool copy core
corn cost couch cough could count county couple courage course court cousin cover
crack craft crane crash crate crave crawl crazy cream creek creep crest crew cried
cries crime crisis crisp critic crop cross crowd crown crucial crude cruel crush cry
crystal cub cup cue cuff cult cup culture cupid cure curious curl current curtain
curve custom cute cut cycle dad daily dairy daisy damage damp dance dare dark dash
data date daughter dawn day dead deal dear death debate debris debt debut decade
decide deck declare decline decor deed deem deep deer defeat defect defend define
degree delay delete delight deliver demand demo den deny depart depend deposit depth
deputy derive descend desert design desire desk despite detail detect develop device
devil devote diagram dial dice die diet differ digest digital dignity dime dine
dinner dip direct dirt dirty disagree disappear disaster disco discount discover
discuss disease dish disk dismiss display distance distinct ditch dive divide dizzy
do dock doctor dodge dog doll domain donate done door dose dot double doubt dough
down dozen drag drain drama draw dream dress drift drill drink drive drop drum drunk
dry duck due dull dump dune dust duty dwarf dwell dying eager eagle early earn earth
ease east easy eat echo edge edit educate effect effort egg eight either elbow elder
elect elegant element elephant elevate eleven elite else email embark emerge emit
empire empty enable enact end endow enemy engage engine enjoy enough ensure enter
entire entry entry envy epic epoch equal equip error erupt escape essay essence
estate etch ethic even event ever every exact exam example exceed excel except excess
exchange excite excuse exercise exhaust exhibit exist exit exotic expand expect expense
expert explain explode export expose express extend extra eye face fact factor fail
fair faith fall false fame family famous fancy far farm fashion fast fate father fault
favor fear feat feather feature fed feed feel feet fell fellow felt female fence fever
few fiber fiction field fierce fifteen fifth fifty fight figure file fill film final
finance find fine finger finish fire firm first fiscal fish fit fitness fix flag flame
flash flat flavor flee fleet flesh flex flight float flood floor flour flow fluid fly
focus fog fold folk follow food fool foot for force forest forget fork form former
forth fortune forty forum forward found four frame free freeze frequent fresh friend
from front frost fruit fuel full fun function fund funny fur future gain galaxy gallery
game gap garden garlic gas gate gather gear gender gene general genius genre gentle
ghost giant gift girl give glad glass gleam glide glimpse globe gloom glory glove glow
glue goal goat god gold golf gone good govern grab grace grade grain grand grant grape
graph grasp grass grave gray great greed green greet grief grill grim grin grip grit
groan groom gross ground group grow grub grudge guard guess guest guide guilt gulp
gun habit hail hair half hall halt hand hang happen happy hard harm harp harsh haste
hat hate haul have hawk haze head heal health heap hear heart heat heed heel held
hell helm help herb herd hero hers hide high hike hill hint hip hire his hiss hit
hive hoard hold hole holy home hone honk hood hook hoop hope horn hose host hour howl
huge hull human hump hunt hurl hurt hush hut hype icon idea idle ill image imagine
impact imply import impose inch income indeed index indoor infant infect info inherit
initial inject injury inner input insect inside insight insist inspire install instance
instead insult intact intake integer intend intense interact interest internal
international internet interpret interrupt interval interview into invent invest
invite involve iron island issue it item its itself jacket jail jam jar jazz jeans
jeep jelly jerk jet jewel job jog join joke jolt joy judge juice jump junk jury just
keen keep kept key kick kid kind king kiss kit kite knee knew knit knot know lab label
labor lack ladder lady laid lake lamp land lane lap large last late laugh law lawn laws
lay lazy lead leaf leak lean leap learn lease least leave ledge left leg lend lens lent
less liar lid life lift like lily limb lime line link lion lip list lit live load loan
lock loft log long look loom loop lord lose loss lost lot loud love low luck lump lunch
lung lush lust lute lying mad made mage mail main make male mall man many map march mare
mark mart mash mask mass mast mat match mate math mats maze meal mean meat meet melt
memo mend menu mere mess metal mice mics mild mile milk mill mind mine mint miss mist
mite mix moan mock mode mold mole mom money monk mood moon moor mop more morn most moth
move much mule mull mum muse mush must mute myth nail name nap navy near neat neck need
nest nets never new news next nice nick night nil nine node noise none noon nor north
nose note noun nude null numb nurse nut oak oath oats obey odds off often oil old omit
once one only onto open oral orb ore ours out oven over owe owl own pace pack pact page
paid pain pair pale palm pan pane pant park part pass past pat path paw pay peak pear
peat peel peep peer peg pen pens per perk pest pet pew phase phone photo pi pick pie
piece pier pig pile pin pine ping pink pins pint pipe pit pity plan plane plant plate
play plea plot plow ploy plus plum pocket poem poet point poke pole poll pond pool poor
pop pope pork port pose posh post pot pour pout pray prep prey price pride prime print
prior prism privy prize pro prod prof prom prompt prone proof prop pros proud prove
pry pub puck puff pull pulp pulse pump punch punk pupil pure purr push put quad quail
quart quay queen query quest quick quiet quilt quit quiz quota quote race rack radar
rage raid rail rain raise rally ramp range rank rant rap rare rash rat rate raw ray
react read real realm rear rebel recap red redo reed reef reel refer reign rein relay
rely rent rep reply rest rev rib ride ridge rig right ring riot rip rise risk rite
rival river road roam roar robe rock rode role roll roof rook room root rope rose rosy
rot rough round route row rub rude rugs ruin rule run rung rush rust rut sad safe saga
sage sail sale salt same sand sane sang sank sap save saw say scale scan scar scene
school scope score scout screen screw scrub seal seam search seat seed seek seem seen
seep self sell send sent serve set seven sever sew sex shade shake shall shame shape
share shark sharp shave she shear shed sheep sheet shelf shell shift shine ship shirt
shock shoe shoot shop shore short shot shout show shown shred shut shy sick side sigh
sign silk sill silly silo since sing sink sip sir site sits six size skate ski skid
skill skin skirt skull sky slab slack slam slap slash slate slave sleep sleet slept
slice slick slide slight slim sling slip slit slot slow slug slum slur sly smack small
smart smash smell smelt smile smirk smoke smooth snack snail snake snap snare snarl
sneak sneer snip snipe snob snow snub snug soak soap soar sob sock soda sofa soft
soil sold sole solid solo solve some son song sons soon soot sore sort soul sound soup
sour south space spade span spare spark spasm spawn speak spear speck speed spell
spend spent spice spill spin spine spit spite split spoil spoke spoon sport spot
spout spray spread sprig spring sprint sprout spud spur spy squad squat squeak squid
stab stack staff stage stain stair stake stale stalk stall stamp stand star stare
start stash state statue stay steam steel steep steer stem step stern stew stick
stiff still sting stink stir stock stoic stomp stone stood stool stoop stop store
storm story stove strap straw stray stream street stress stretch strict stride
strike string strip stroke stroll strong struck strut stuck stud study stuff style
sub suit suite sulk sum sun sung sunk sunny super supper sure surf surge survey swab
swam swap swarm sway swear sweat sweep sweet swell swept swift swim swine swing
swipe swirl switch sword sworn symbol sync system tab table tack tact tail take tale
talk tall tame tan tank tap tape taps tar target task taste tat taught tax taxi tea
teach team tear teas tease tech tell temp ten tend tent term test text than thank
that the their them then there these they thick thief thigh thin thing think third
this thorn those though thread threat three throat throne through throw thumb thus
tick tide tidy tie tier ties tiger tight tile till tilt time tin tint tiny tip tire
title to toast today toe toes told toll tomb tome ton tone tool tooth top tops tore
torn toss total touch tough tour towel tower town toy toys trace track trade trail
train trait tramp trap trash travel tray tread treat tree trek trend trial tribe
trick tried trim trio trip troop trout troy true trunk trust truth try tub tube tuck
tuft tug tulip tune turf turn tutor twig twin twine twist two type ugly ulcer unit
until up upon upper upset urban urge urn us use used user uses usual utter vague
vain vale valid value van vapor vary vast vat vault veer veil vein vent verb verse
very vest vet veto via vial vice view vine visa vise visit visual vital vivid vocal
voice void volt vote vow voyage wage waist wait wake walk wall want war ward ware
warm warn warp wart wash waste watch water wave wax way ways weak wealth wear weary
weave web wed wedge weed week weep weigh weird welcome well west wet whale what
wheat wheel when where which while whip whirl whisk white who whole whose why wide
widow width wife wild will win wind wine wing wink winner winter wipe wire wise wish
wit with within without witness wolf woman wonder wood wool word work world worm worn
worry worse worth wound wrap wreck wrist write wrong wrote yard yarn year yell
yellow yes yet yield yoke yolk you young your youth zero zone zoo zoom`;

const WORDS_6 = `absorb accent accept access accuse across action active actor actual
adapt adder admire admit adopt advance advice advise affair affect afford afraid
after age ago agree ahead alarm album alert alike alive allow almost alone aloud
alpha altar alter always amaze amber amend amount ample amuse anchor ancient
angel anger angle animal ankle answer anthem antique anxiety apart apology
appeal appear apple apply appoint approve april apron arcade arch area arena
argue arise armor around arrange arrest arrive arrow article artist ashamed
aside asleep aspect assess asset assign assist assume assure athlete atlas
atmos attack attempt attend attract auction audio audit august aunt author
autumn avenue average avoid awake award aware awful awkward bacon badge bagel
baker balance ball bank banner barber bare bargain bark barn barrel base basic
basket bath battle beach bead beam bean bear beard beast beat beauty become
bedroom before begin behave behind being belief bell belong below belt bench
bend benefit berry beside best betray better between beyond bicycle bid big
bill bird birth bit black blade blame blank blast blaze bleed blend bless blind
blink bliss block blood bloom blow blue board boast boat body boil bold bolt
bomb bond bone book boost boot border borrow boss both bother bottle bottom
bought bound bowl brain branch brave bread break breath breeze brick bride
bridge brief bright bring broad broken bronze broom brother brow brown brush
bubble budget buffer bug build bulb bulk bump bunch bundle burden burn burst
bury bus bush busy butter button buyer buzz cable cage cake call calm camera
camp can cancel cancer candle canvas cap captain capture carbon card care
career careful carry cart case cash cast castle cat catch cattle cause cease
ceiling celebrate cell cent center century certain chain chair chalk chance
change chaos chapter charge charity charm chart chase cheap check cheese
chemical chest chicken chief child choice choose chop church circle citizen
city civil claim class clause clean clear clerk clever click client climate
climb clinic clock close cloth cloud club clue coach coast code coffee coin
cold collar collect college color column comb come comfort comic command
comment common company compare compete complete complex compose compound
concept concern concert conclude conduct confer confess confident confirm
conflict confuse congress connect consent consider consist constant contact
contain content contest context control convert cook cool copy cord core corn
cost couch could count county couple courage course court cousin cover crack
craft crane crash crate crave crawl crazy cream creek creep crest crew crib
crime crisis crisp critic crop cross crowd crown crucial cruel crush cry
culture cup curious curl current curtain curve custom cut cycle daily dairy
daisy damage damp dance dare dark dash data date daughter dawn day dead deal
dear death debate debt decade decide deck declare decline decor deed deem
deep deer defeat defect defend define degree delay delete delight deliver
demand demo den deny depart depend deposit depth deputy derive descend design
desire desk despite detail detect develop device devil devote diagram dial
dice die diet differ digest digital dignity dime dine dinner dip direct dirt
dirty disagree disappear disaster disco discount discover discuss disease
dish disk dismiss display distance distinct ditch dive divide dizzy dock
doctor dodge dog doll domain donate done door dose dot double doubt dough
down dozen drag drain drama draw dream dress drift drill drink drive drop
drum drunk dry duck due dull dump dune dust duty dwarf dwell dying eager
eagle early earn earth ease east easy eat echo edge edit educate effect
effort egg eight either elbow elder elect elegant element elephant elevate
eleven elite else email embark emerge emit empire empty enable enact end
enemy engage engine enjoy enough ensure enter entire entry envy epic epoch
equal equip error erupt escape essay essence estate etch ethic even event
ever every exact exam example exceed excel except excess exchange excite
excuse exercise exhaust exhibit exist exit exotic expand expect expense
expert explain explode export expose express extend extra eye face fact
factor fail fair faith fall false fame family famous fancy far farm fashion
fast fate father fault favor fear feat feature fed feed feel feet fell
fellow felt female fence fever few fiber fiction field fierce fifth fifty
fight figure file fill film final finance find fine finger finish fire firm
first fiscal fish fit flag flame flash flat flavor flee fleet flesh flex
flight float flood floor flour flow fluid fly focus fog fold folk follow
food fool foot for force forest forget fork form former forth fortune forty
forum forward found four frame free freeze fresh friend from front frost
fruit fuel full fun function fund funny fur future gain galaxy gallery game
gap garden garlic gas gate gather gear gender gene general genius genre
gentle ghost giant gift girl give glad glass gleam glide glimpse globe
gloom glory glove glow glue goal goat god gold golf gone good govern grab
grace grade grain grand grant grape graph grasp grass grave gray great
greed green greet grief grill grim grin grip grit groan groom gross ground
group grow grub grudge guard guess guest guide guilt gulp gun habit hail
hair half hall halt hand hang happen happy hard harm harp harsh haste hat
hate haul have hawk haze head heal health heap hear heart heat heed heel
held hell helm help herb herd hero hers hide high hike hill hint hip hire
his hiss hit hive hoard hold hole holy home hone honk hood hook hoop hope
horn hose host hour howl huge hull human hump hunt hurl hurt hush hut hype
icon idea idle ill image imagine impact imply import impose inch income
indeed index indoor infant infect info inherit initial inject injury inner
input insect inside insight insist inspire install instance instead insult
intact intake integer intend intense interest internal internet interpret
interval interview into invent invest invite involve iron island issue it
item jacket jail jam jar jazz jeans jeep jelly jerk jet jewel job jog join
joke jolt joy judge juice jump junk jury just keen keep kept key kick kid
kind king kiss kit kite knee knew knit knot know lab label labor lack
ladder lady laid lake lamp land lane lap large last late laugh law lawn
laws lay lazy lead leaf leak lean leap learn lease least leave ledge left
leg lend lens lent less liar lid life lift like lily limb lime line link
lion lip list lit live load loan lock loft log long look loom loop lord
lose loss lost lot loud love low luck lump lunch lung lush lust lute lying
mad made mage mail main make male mall man many map march mare mark mart
mash mask mass mast mat match mate math maze meal mean meat meet melt memo
mend menu mere mess metal mice mild mile milk mill mind mine mint miss
mist mite mix moan mock mode mold mole mom money monk mood moon moor mop
more morn most moth move much mule mull mum muse mush must mute myth nail
name nap navy near neat neck need nest nets never new news next nice nick
night nil nine node noise none noon nor north nose note noun nude null
numb nurse nut oak oath oats obey odds off often oil old omit once one
only onto open oral orb ore ours out oven over owe owl own pace pack pact
page paid pain pair pale palm pan pane pant park part pass past pat path
paw pay peak pear peat peel peep peer peg pen pens per perk pest pet pew
phase phone photo pi pick pie piece pier pig pile pin pine ping pink pins
pint pipe pit pity plan plane plant plate play plea plot plow ploy plus
plum pocket poem poet point poke pole poll pond pool poor pop pope pork
port pose posh post pot pour pout pray prep prey price pride prime print
prior prism privy prize pro prod prof prom prompt prone proof prop pros
proud prove pry pub puck puff pull pulp pulse pump punch punk pupil pure
purr push put quad quail quart quay queen query quest quick quiet quilt
quit quiz quota quote race rack radar rage raid rail rain raise rally ramp
range rank rant rap rare rash rat rate raw ray react read real realm rear
rebel recap red redo reed reef reel refer reign rein relay rely rent rep
reply rest rev rib ride ridge rig right ring riot rip rise risk rite rival
river road roam roar robe rock rode role roll roof rook room root rope rose
rosy rot rough round route row rub rude rugs ruin rule run rung rush rust
rut sad safe saga sage sail sale salt same sand sane sang sank sap save saw
say scale scan scar scene school scope score scout screen screw scrub seal
seam search seat seed seek seem seen seep self sell send sent serve set
seven sever sew sex shade shake shall shame shape share shark sharp shave
she shear shed sheep sheet shelf shell shift shine ship shirt shock shoe
shoot shop shore short shot shout show shown shred shut shy sick side sigh
sign silk sill silly silo since sing sink sip sir site sits six size skate
ski skid skill skin skirt skull sky slab slack slam slap slash slate slave
sleep sleet slept slice slick slide slight slim sling slip slit slot slow
slug slum slur sly smack small smart smash smell smelt smile smirk smoke
smooth snack snail snake snap snare snarl sneak sneer snip snipe snob snow
snub snug soak soap soar sob sock soda sofa soft soil sold sole solid solo
solve some son song sons soon soot sore sort soul sound soup sour south
space spade span spare spark spasm spawn speak spear speck speed spell
spend spent spice spill spin spine spit spite split spoil spoke spoon
sport spot spout spray spread sprig spring sprint sprout spud spur spy
squad squat squeak squid stab stack staff stage stain stair stake stale
stalk stall stamp stand star stare start stash state statue stay steam
steel steep steer stem step stern stew stick stiff still sting stink stir
stock stoic stomp stone stood stool stoop stop store storm story stove
strap straw stray stream street stress stretch strict stride strike string
strip stroke stroll strong struck strut stuck stud study stuff style sub
suit suite sulk sum sun sung sunk sunny super supper sure surf surge
survey swab swam swap swarm sway swear sweat sweep sweet swell swept swift
swim swine swing swipe swirl switch sword sworn symbol sync system tab
table tack tact tail take tale talk tall tame tan tank tap tape taps tar
target task taste tat taught tax taxi tea teach team tear teas tease tech
tell temp ten tend tent term test text than thank that the their them then
there these they thick thief thigh thin thing think third this thorn those
though thread threat three throat throne through throw thumb thus tick
tide tidy tie tier ties tiger tight tile till tilt time tin tint tiny tip
tire title to toast today toe toes told toll tomb tome ton tone tool tooth
top tops tore torn toss total touch tough tour towel tower town toy toys
trace track trade trail train trait tramp trap trash travel tray tread
treat tree trek trend trial tribe trick tried trim trio trip troop trout
troy true trunk trust truth try tub tube tuck tuft tug tulip tune turf
turn tutor twig twin twine twist two type ugly ulcer unit until up upon
upper upset urban urge urn us use used user uses usual utter vague vain
vale valid value van vapor vary vast vat vault veer veil vein vent verb
verse very vest vet veto via vial vice view vine visa vise visit visual
vital vivid vocal voice void volt vote vow voyage wage waist wait wake
walk wall want war ward ware warm warn warp wart wash waste watch water
wave wax way ways weak wealth wear weary weave web wed wedge weed week
weep weigh weird welcome well west wet whale what wheat wheel when where
which while whip whirl whisk white who whole whose why wide widow width
wife wild will win wind wine wing wink winner winter wipe wire wise wish
wit with within without witness wolf woman wonder wood wool word work
world worm worn worry worse worth wound wrap wreck wrist write wrong
wrote yard yarn year yell yellow yes yet yield yoke yolk you young your
youth zero zone zoo zoom`;

const WORDS_7_8 = `abandon ability absence academy accept account achieve acquire across
acting action active activity actor actress actual acute adapt add address
adept adjust admit adopt advance adverse advice advise affair affect afford
afraid after against age agency agenda agent agree ahead alarm album alert
alike alive allow almost alone aloud alpha altar alter always amaze amber
amend among amount ample amuse anchor ancient anger angle animal ankle
answer anthem antique anxiety apart apology appeal appear apple apply
appoint approve april apron arcade arch area arena argue arise armor around
arrange arrest arrive arrow article artist ashamed aside asleep aspect
assess asset assign assist assume assure athlete atlas attack attempt
attend attract auction audio audit august aunt author autumn avenue average
avoid awake award aware awful awkward bacon badge bagel baker balance ball
banner barber bare bargain bark barn barrel base basic basket bath battle
beach bead beam bean bear beard beast beat beauty become bedroom before
begin behave behind being belief bell belong below belt bench bend benefit
berry beside best betray better between beyond bicycle bid big bill bird
birth bit black blade blame blank blast blaze bleed blend bless blind blink
bliss block blood bloom blow blue board boast boat body boil bold bolt bomb
bond bone book boost boot border borrow boss both bother bottle bottom
bought bound bowl brain branch brave bread break breath breeze brick bride
bridge brief bright bring broad broken bronze broom brother brow brown
brush bubble budget buffer bug build bulb bulk bump bunch bundle burden
burn burst bury bus bush busy butter button buyer buzz cable cage cake
call calm camera camp can cancel cancer candle canvas cap captain capture
carbon card care career careful carry cart case cash cast castle cat catch
cattle cause cease ceiling cell cent center century certain chain chair
chalk chance change chaos chapter charge charity charm chart chase cheap
check cheese chemical chest chicken chief child choice choose chop church
circle citizen city civil claim class clause clean clear clerk clever click
client climate climb clinic clock close cloth cloud club clue coach coast
code coffee coin cold collar collect college color column comb come comfort
comic command comment common company compare compete complete complex
compose compound concept concern concert conclude conduct confer confess
confident confirm conflict confuse congress connect consent consider
consist constant contact contain content contest context control convert
cook cool copy cord core corn cost couch could count county couple courage
course court cousin cover crack craft crane crash crate crave crawl crazy
cream creek creep crest crew crib crime crisis crisp critic crop cross
crowd crown crucial cruel crush cry culture cup curious curl current
curtain curve custom cut cycle daily dairy daisy damage damp dance dare
dark dash data date daughter dawn day dead deal dear death debate debris
debt debut decade decide deck declare decline decor deed deem deep deer
defeat defect defend define degree delay delete delight deliver demand
demo den deny depart depend deposit depth deputy derive descend desert
design desire desk despite detail detect develop device devil devote
diagram dial dice die diet differ digest digital dignity dime dine dinner
dip direct dirt dirty disagree disappear disaster disco discount discover
discuss disease dish disk dismiss display distance distinct ditch dive
divide dizzy dock doctor dodge dog doll domain donate done door dose dot
double doubt dough down dozen drag drain drama draw dream dress drift
drill drink drive drop drum drunk dry duck due dull dump dune dust duty
dwarf dwell dying eager eagle early earn earth ease east easy eat echo edge
edit educate effect effort egg eight either elbow elder elect elegant
element elephant elevate eleven elite else email embark emerge emit empire
empty enable enact end enemy engage engine enjoy enough ensure enter entire
entry envy epic epoch equal equip error erupt escape essay essence estate
etch ethic even event ever every exact exam example exceed excel except
excess exchange excite excuse exercise exhaust exhibit exist exit exotic
expand expect expense expert explain explode export expose express extend
extra eye face fact factor fail fair faith fall false fame family famous
fancy far farm fashion fast fate father fault favor fear feat feature fed
feed feel feet fell fellow felt female fence fever few fiber fiction field
fierce fifth fifty fight figure file fill film final finance find fine
finger finish fire firm first fiscal fish fit flag flame flash flat flavor
flee fleet flesh flex flight float flood floor flour flow fluid fly focus
fog fold folk follow food fool foot for force forest forget fork form
former forth fortune forty forum forward found four frame free freeze fresh
friend from front frost fruit fuel full fun function fund funny fur future
gain galaxy gallery game gap garden garlic gas gate gather gear gender gene
general genius genre gentle ghost giant gift girl give glad glass gleam
glide glimpse globe gloom glory glove glow glue goal goat god gold golf
gone good govern grab grace grade grain grand grant grape graph grasp
grass grave gray great greed green greet grief grill grim grin grip grit
groan groom gross ground group grow grub grudge guard guess guest guide
guilt gulp gun habit hail hair half hall halt hand hang happen happy hard
harm harp harsh haste hat hate haul have hawk haze head heal health heap
hear heart heat heed heel held hell helm help herb herd hero hers hide
high hike hill hint hip hire his hiss hit hive hoard hold hole holy home
hone honk hood hook hoop hope horn hose host hour howl huge hull human
hump hunt hurl hurt hush hut hype icon idea idle ill image imagine impact
imply import impose inch income indeed index indoor infant infect info
inherit initial inject injury inner input insect inside insight insist
inspire install instance instead insult intact intake integer intend
intense interest internal internet interpret interval interview into
invent invest invite involve iron island issue it item jacket jail jam
jar jazz jeans jeep jelly jerk jet jewel job jog join joke jolt joy judge
juice jump junk jury just keen keep kept key kick kid kind king kiss kit
kite knee knew knit knot know lab label labor lack ladder lady laid lake
lamp land lane lap large last late laugh law lawn laws lay lazy lead leaf
leak lean leap learn lease least leave ledge left leg lend lens lent less
liar lid life lift like lily limb lime line link lion lip list lit live
load loan lock loft log long look loom loop lord lose loss lost lot loud
love low luck lump lunch lung lush lust lute lying mad made mage mail main
make male mall man many map march mare mark mart mash mask mass mast mat
match mate math maze meal mean meat meet melt memo mend menu mere mess
metal mice mild mile milk mill mind mine mint miss mist mite mix moan mock
mode mold mole mom money monk mood moon moor mop more morn most moth move
much mule mull mum muse mush must mute myth nail name nap navy near neat
neck need nest nets never new news next nice nick night nil nine node noise
none noon nor north nose note noun nude null numb nurse nut oak oath oats
obey odds off often oil old omit once one only onto open oral orb ore ours
out oven over owe owl own pace pack pact page paid pain pair pale palm pan
pane pant park part pass past pat path paw pay peak pear peat peel peep peer
peg pen pens per perk pest pet pew phase phone photo pi pick pie piece pier
pig pile pin pine ping pink pins pint pipe pit pity plan plane plant plate
play plea plot plow ploy plus plum pocket poem poet point poke pole poll pond
pool poor pop pope pork port pose posh post pot pour pout pray prep prey price
pride prime print prior prism privy prize pro prod prof prom prompt prone proof
prop pros proud prove pry pub puck puff pull pulp pulse pump punch punk pupil
pure purr push put quad quail quart quay queen query quest quick quiet quilt
quit quiz quota quote race rack radar rage raid rail rain raise rally ramp range
rank rant rap rare rash rat rate raw ray react read real realm rear rebel recap
red redo reed reef reel refer reign rein relay rely rent rep reply rest rev rib
ride ridge rig right ring riot rip rise risk rite rival river road roam roar robe
rock rode role roll roof rook room root rope rose rosy rot rough round route row
rub rude rugs ruin rule run rung rush rust rut sad safe saga sage sail sale salt
same sand sane sang sank sap save saw say scale scan scar scene school scope
score scout screen screw scrub seal seam search seat seed seek seem seen seep
self sell send sent serve set seven sever sew sex shade shake shall shame shape
share shark sharp shave she shear shed sheep sheet shelf shell shift shine ship
shirt shock shoe shoot shop shore short shot shout show shown shred shut shy sick
side sigh sign silk sill silly silo since sing sink sip sir site sits six size
skate ski skid skill skin skirt skull sky slab slack slam slap slash slate slave
sleep sleet slept slice slick slide slight slim sling slip slit slot slow slug
slum slur sly smack small smart smash smell smelt smile smirk smoke smooth snack
snail snake snap snare snarl sneak sneer snip snipe snob snow snub snug soak
soap soar sob sock soda sofa soft soil sold sole solid solo solve some son song
sons soon soot sore sort soul sound soup sour south space spade span spare
spark spasm spawn speak spear speck speed spell spend spent spice spill spin
spine spit spite split spoil spoke spoon sport spot spout spray spread sprig
spring sprint sprout spud spur spy squad squat squeak squid stab stack staff
stage stain stair stake stale stalk stall stamp stand star stare start stash
state statue stay steam steel steep steer stem step stern stew stick stiff
still sting stink stir stock stoic stomp stone stood stool stoop stop store
storm story stove strap straw stray stream street stress stretch strict stride
strike string strip stroke stroll strong struck strut stuck stud study stuff
style sub suit suite sulk sum sun sung sunk sunny super supper sure surf
surge survey swab swam swap swarm sway swear sweat sweep sweet swell swept
swift swim swine swing swipe swirl switch sword sworn symbol sync system
tab table tack tact tail take tale talk tall tame tan tank tap tape taps tar
target task taste tat taught tax taxi tea teach team tear teas tease tech
tell temp ten tend tent term test text than thank that the their them then
there these they thick thief thigh thin thing think third this thorn those
though thread threat three throat throne through throw thumb thus tick tide
tidy tie tier ties tiger tight tile till tilt time tin tint tiny tip tire
title to toast today toe toes told toll tomb tome ton tone tool tooth top
tops tore torn toss total touch tough tour towel tower town toy toys trace
track trade trail train trait tramp trap trash travel tray tread treat tree
trek trend trial tribe trick tried trim trio trip troop trout troy true
trunk trust truth try tub tube tuck tuft tug tulip tune turf turn tutor
twig twin twine twist two type ugly ulcer unit until up upon upper upset
urban urge urn us use used user uses usual utter vague vain vale valid
value van vapor vary vast vat vault veer veil vein vent verb verse very
vest vet veto via vial vice view vine visa vise visit visual vital vivid
vocal voice void volt vote vow voyage wage waist wait wake walk wall want
war ward ware warm warn warp wart wash waste watch water wave wax way ways
weak wealth wear weary weave web wed wedge weed week weep weigh weird
welcome well west wet whale what wheat wheel when where which while whip
whirl whisk white who whole whose why wide widow width wife wild will win
wind wine wing wink winner winter wipe wire wise wish wit with within
without witness wolf woman wonder wood wool word work world worm worn worry
worse worth wound wrap wreck wrist write wrong wrote yard yarn year yell
yellow yes yet yield yoke yolk you young your youth zero zone zoo zoom
absolute abstract academic academy accident account accurate achieve acquire
across action active activity actress actual addition address adequate admire
admission admit adopt advance advantage adventure advice advise affair affect
afford afraid after afternoon against age agency agenda agent agree ahead
alarm album alert alike alive allow almost alone aloud alpha altar alter
always amaze amber amend among amount ample amuse anchor ancient anger
angle animal ankle answer anthem antique anxiety apart apology appeal
appear apple apply appoint approve april apron arcade arch area arena
argue arise armor around arrange arrest arrive arrow article artist
ashamed aside asleep aspect assess asset assign assist assume assure
athlete atlas attack attempt attend attract auction audio audit august
aunt author autumn avenue average avoid awake award aware awful awkward
balance banner barber bargain barrel basket battle beach bead beam bean
bear beard beast beat beauty become bedroom before begin behave behind
belief bell belong below belt bench bend benefit berry beside best
betray better between beyond bicycle bill bird birth black blade blame
blank blast blaze bleed blend bless blind blink bliss block blood bloom
blow blue board boast boat body boil bold bolt bomb bond bone book boost
boot border borrow boss both bother bottle bottom bought bound bowl brain
branch brave bread break breath breeze brick bride bridge brief bright
bring broad broken bronze broom brother brow brown brush bubble budget
buffer bug build bulb bulk bump bunch bundle burden burn burst bury bus
bush busy butter button buyer buzz cable cage cake call calm camera camp
cancel cancer candle canvas captain capture carbon card career careful
carry case cash castle catch cattle cause cease ceiling celebrate cell
center century certain chain chair chalk chance change chaos chapter
charge charity charm chart chase cheap check cheese chemical chest
chicken chief child choice choose chop church circle citizen city civil
claim class clause clean clear clerk clever click client climate climb
clinic clock close cloth cloud club clue coach coast code coffee coin
cold collar collect college color column comb come comfort comic command
comment common company compare compete complete complex compose compound
concept concern concert conclude conduct confer confess confident confirm
conflict confuse congress connect consent consider consist constant
contact contain content contest context control convert cook cool copy
cord core corn cost couch could count county couple courage course court
cousin cover crack craft crane crash crate crave crawl crazy cream creek
creep crest crew crib crime crisis crisp critic crop cross crowd crown
crucial cruel crush cry culture cup curious curl current curtain curve
custom cycle daily dairy daisy damage damp dance dare dark dash data date
daughter dawn day dead deal dear death debate debris debt debut decade
decide deck declare decline decor deed deem deep deer defeat defect defend
define degree delay delete delight deliver demand demo den deny depart
depend deposit depth deputy derive descend desert design desire desk
despite detail detect develop device devil devote diagram dial dice die
diet differ digest digital dignity dime dine dinner dip direct dirt dirty
disagree disappear disaster disco discount discover discuss disease dish
disk dismiss display distance distinct ditch dive divide dizzy dock doctor
dodge dog doll domain donate done door dose dot double doubt dough down
dozen drag drain drama draw dream dress drift drill drink drive drop drum
drunk dry duck due dull dump dune dust duty dwarf dwell dying eager eagle
early earn earth ease east easy eat echo edge edit educate effect effort
egg eight either elbow elder elect elegant element elephant elevate
eleven elite else email embark emerge emit empire empty enable enact end
enemy engage engine enjoy enough ensure enter entire entry envy epic epoch
equal equip error erupt escape essay essence estate etch ethic even event
ever every exact exam example exceed excel except excess exchange excite
excuse exercise exhaust exhibit exist exit exotic expand expect expense
expert explain explode export expose express extend extra eye face fact
factor fail fair faith fall false fame family famous fancy far farm
fashion fast fate father fault favor fear feat feature fed feed feel feet
fell fellow felt female fence fever few fiber fiction field fierce fifth
fifty fight figure file fill film final finance find fine finger finish
fire firm first fiscal fish fit flag flame flash flat flavor flee fleet
flesh flex flight float flood floor flour flow fluid fly focus fog fold
folk follow food fool foot for force forest forget fork form former forth
fortune forty forum forward found four frame free freeze fresh friend from
front frost fruit fuel full fun function fund funny fur future gain galaxy
gallery game gap garden garlic gas gate gather gear gender gene general
genius genre gentle ghost giant gift girl give glad glass gleam glide
glimpse globe gloom glory glove glow glue goal goat god gold golf gone
good govern grab grace grade grain grand grant grape graph grasp grass
grave gray great greed green greet grief grill grim grin grip grit groan
groom gross ground group grow grub grudge guard guess guest guide guilt
gulp gun habit hail hair half hall halt hand hang happen happy hard harm
harp harsh haste hat hate haul have hawk haze head heal health heap hear
heart heat heed heel held hell helm help herb herd hero hers hide high
hike hill hint hip hire his hiss hit hive hoard hold hole holy home hone
honk hood hook hoop hope horn hose host hour howl huge hull human hump
hunt hurl hurt hush hut hype icon idea idle ill image imagine impact
imply import impose inch income indeed index indoor infant infect info
inherit initial inject injury inner input insect inside insight insist
inspire install instance instead insult intact intake integer intend
intense interest internal internet interpret interval interview into
invent invest invite involve iron island issue it item jacket jail jam
jar jazz jeans jeep jelly jerk jet jewel job jog join joke jolt joy
judge juice jump junk jury just keen keep kept key kick kid kind king
kiss kit kite knee knew knit knot know lab label labor lack ladder lady
laid lake lamp land lane lap large last late laugh law lawn laws lay
lazy lead leaf leak lean leap learn lease least leave ledge left leg
lend lens lent less liar lid life lift like lily limb lime line link
lion lip list lit live load loan lock loft log long look loom loop lord
lose loss lost lot loud love low luck lump lunch lung lush lust lute
lying mad made mage mail main make male mall man many map march mare
mark mart mash mask mass mast mat match mate math maze meal mean meat
meet melt memo mend menu mere mess metal mice mild mile milk mill mind
mine mint miss mist mite mix moan mock mode mold mole mom money monk
mood moon moor mop more morn most moth move much mule mull mum muse
mush must mute myth nail name nap navy near neat neck need nest nets
never new news next nice nick night nil nine node noise none noon nor
north nose note noun nude null numb nurse nut oak oath oats obey odds
off often oil old omit once one only onto open oral orb ore ours out
oven over owe owl own pace pack pact page paid pain pair pale palm pan
pane pant park part pass past pat path paw pay peak pear peat peel peep
peer peg pen pens per perk pest pet pew phase phone photo pi pick pie
piece pier pig pile pin pine ping pink pins pint pipe pit pity plan
plane plant plate play plea plot plow ploy plus plum pocket poem poet
point poke pole poll pond pool poor pop pope pork port pose posh post
pot pour pout pray prep prey price pride prime print prior prism privy
prize pro prod prof prom prompt prone proof prop pros proud prove pry
pub puck puff pull pulp pulse pump punch punk pupil pure purr push put
quad quail quart quay queen query quest quick quiet quilt quit quiz
quota quote race rack radar rage raid rail rain raise rally ramp range
rank rant rap rare rash rat rate raw ray react read real realm rear
rebel recap red redo reed reef reel refer reign rein relay rely rent
rep reply rest rev rib ride ridge rig right ring riot rip rise risk
rite rival river road roam roar robe rock rode role roll roof rook room
root rope rose rosy rot rough round route row rub rude rugs ruin rule
run rung rush rust rut sad safe saga sage sail sale salt same sand sane
sang sank sap save saw say scale scan scar scene school scope score
scout screen screw scrub seal seam search seat seed seek seem seen seep
self sell send sent serve set seven sever sew sex shade shake shall
shame shape share shark sharp shave she shear shed sheep sheet shelf
shell shift shine ship shirt shock shoe shoot shop shore short shot
shout show shown shred shut shy sick side sigh sign silk sill silly
silo since sing sink sip sir site sits six size skate ski skid skill
skin skirt skull sky slab slack slam slap slash slate slave sleep
sleet slept slice slick slide slight slim sling slip slit slot slow
slug slum slur sly smack small smart smash smell smelt smile smirk
smoke smooth snack snail snake snap snare snarl sneak sneer snip snipe
snob snow snub snug soak soap soar sob sock soda sofa soft soil sold
sole solid solo solve some son song sons soon soot sore sort soul sound
soup sour south space spade span spare spark spasm spawn speak spear
speck speed spell spend spent spice spill spin spine spit spite split
spoil spoke spoon sport spot spout spray spread sprig spring sprint
sprout spud spur spy squad squat squeak squid stab stack staff stage
stain stair stake stale stalk stall stamp stand star stare start stash
state statue stay steam steel steep steer stem step stern stew stick
stiff still sting stink stir stock stoic stomp stone stood stool stoop
stop store storm story stove strap straw stray stream street stress
stretch strict stride strike string strip stroke stroll strong struck
strut stuck stud study stuff style sub suit suite sulk sum sun sung
sunk sunny super supper sure surf surge survey swab swam swap swarm
sway swear sweat sweep sweet swell swept swift swim swine swing swipe
swirl switch sword sworn symbol sync system tab table tack tact tail
take tale talk tall tame tan tank tap tape taps tar target task taste
tat taught tax taxi tea teach team tear teas tease tech tell temp ten
tend tent term test text than thank that the their them then there
these they thick thief thigh thin thing think third this thorn those
though thread threat three throat throne through throw thumb thus tick
tide tidy tie tier ties tiger tight tile till tilt time tin tint tiny
tip tire title to toast today toe toes told toll tomb tome ton tone
tool tooth top tops tore torn toss total touch tough tour towel tower
town toy toys trace track trade trail train trait tramp trap trash
travel tray tread treat tree trek trend trial tribe trick tried trim
trio trip troop trout troy true trunk trust truth try tub tube tuck
tuft tug tulip tune turf turn tutor twig twin twine twist two type
ugly ulcer unit until up upon upper upset urban urge urn us use used
user uses usual utter vague vain vale valid value van vapor vary vast
vat vault veer veil vein vent verb verse very vest vet veto via vial
vice view vine visa vise visit visual vital vivid vocal voice void volt
vote vow voyage wage waist wait wake walk wall want war ward ware warm
warn warp wart wash waste watch water wave wax way ways weak wealth
wear weary weave web wed wedge weed week weep weigh weird welcome well
west wet whale what wheat wheel when where which while whip whirl whisk
white who whole whose why wide widow width wife wild will win wind wine
wing wink winner winter wipe wire wise wish wit with within without
witness wolf woman wonder wood wool word work world worm worn worry
worse worth wound wrap wreck wrist write wrong wrote yard yarn year
yell yellow yes yet yield yoke yolk you young your youth zero zone zoo
zoom`;

// @APPEND-4
// @APPEND-5
// @APPEND-6
// @APPEND-78

// Thematic words for the game's own vocabulary (title screen, hints).
const WORDS_THEME = `ember lava flame smoke storm frost thunder spark sparkle blaze ash coal
magma comet meteor rocket castle dragon wizard pirate jungle desert ocean
forest island mountain valley river bridge tower garden market pirate sailor
hunter farmer baker singer dancer writer painter driver teacher doctor
letter word tile fall drop slide crash smash burst shine glow flash frost
brave clever happy lucky magic music puzzle riddle secret shadow silver
golden copper bronze marble crystal diamond ruby pearl coral amber ivory`;

// Only 3-8 letters survive: a stray 2-letter or 9+ letter token can never be
// typed (MAX_GUESS is 8) and must not reach the board.
export const WORD_LIST = [
  ...WORDS_3.split(/\s+/).filter(Boolean),
  ...WORDS_4.split(/\s+/).filter(Boolean),
  ...WORDS_5.split(/\s+/).filter(Boolean),
  ...WORDS_6.split(/\s+/).filter(Boolean),
  ...WORDS_7_8.split(/\s+/).filter(Boolean),
  ...WORDS_THEME.split(/\s+/).filter(Boolean),
].filter((w) => /^[a-z]{3,8}$/.test(w));

export const WORD_SET = new Set(WORD_LIST);
// Spawn draws from the de-duplicated set so common words are not weighted
// by how many times they were typed into the source lists.
export const SPAWN_WORDS = [...WORD_SET].filter(
  (w) => w.length >= SPAWN_WORD_MIN_LEN && w.length <= SPAWN_WORD_MAX_LEN,
);

export function isWord(w) {
  return w.length >= 3 && WORD_SET.has(w);
}

export function letterValue(ch) {
  return LETTER_VALUES[ch] || 1;
}

export function wordScore(w) {
  let s = 0;
  for (const ch of w) s += letterValue(ch);
  return s;
}
