/* council-stories.js (Council plan step 7a, test copy; NOT for ship).
   Ten original English stories about what the Council plan added (Pattern Loom, Make Ten, Star Count groups,
   Half and Quarter, the honeycomb of sevens, the Notes shelf). Text only: no voices, no recordings, no new art.
   Stories text: CC BY-SA 4.0, Lamplight Learning. Facts checked against the sources named in
   /workspace/audit-council2/b7/STORY-FACTS.md. Spanish: drafts only (es-drafts.json); not added when the app is in Spanish.
   Same story format as stories.js; pushed into S once, ids c2s1..c2s10. Tags reuse the library's own, plus one new: math. */
(function(root){
'use strict';
if(typeof S==='undefined'||!Array.isArray(S))return;
if(typeof LANG==='string'&&LANG==='es')return;
var NEW=[
{id:'c2s1',lvl:'K · Read-together · shapes',g:0.5,t:'Six Around One',focus:'counting to six, same size',tags:['math','calm'],
 text:`Ana has seven buttons.
They are all the same size.
She puts one button in the middle.
Then she puts one more next to it. Touch.
One more. Touch, touch.
One, two, three, four, five, six.
Six buttons sit around the one.
Each one touches the middle.
Each one touches its two friends.
There is no gap. There is no room for seven.
"Six around one," says Ana.
She looks at it a long time.
It looks like a little flower.`,
 hook:'Six fit around one, just right.',
 takeaway:'Six coins fit snugly around one coin, and each coin touches two neighbours. Buttons of one size do the same.',
 coach:['Try it with real coins or buttons of one size before or after reading.','Point to each button as you count to six together.','Ask: could a seventh button fit? Let your child try.'],
 talk:['Why did it work best when all the buttons were the same size?','Where else could you try six around one?'],
 words:['buttons','middle','touches','friends','gap','flower'],
 q:[['How many buttons fit around the middle one?',['six','four','ten'],0],['What did it look like?',['a little flower','a car','a hat'],0]]},

{id:'c2s2',lvl:'K · Read-together · numbers',g:0.6,t:'Ten in the Grass',focus:'making ten, counting on',tags:['math','nature','calm'],
 text:`It is dusk. The grass is dark.
Theo has a card with ten circles on it, like ten little beds.
Blink. A firefly glows over the grass.
Theo puts a pebble in a bed.
Blink. Blink. One more pebble, and one more.
Soon Theo counts his pebbles.
One, two, three, four, five, six, seven.
Seven pebbles. But the card has ten beds.
"How many beds are still empty?" asks Dad.
Theo touches the empty ones.
Eight, nine, ten.
"Three!" says Theo. "Seven and three make ten."
Blink, blink, blink, go the fireflies, over the grass.`,
 hook:'Seven and three make ten.',
 takeaway:'When you know how many are there, you can count on to find how many more make ten.',
 coach:['Hold up seven fingers, then count on: eight, nine, ten.','Use an egg carton or ten cups to play "how many are still empty?"','Fireflies make their own light. Watching them is enough; they can stay in the grass.'],
 talk:['How did Theo find the empty beds?','What would you do if you had six pebbles?'],
 words:['dusk','firefly','glows','pebble','counts','empty'],
 q:[['How many pebbles did Theo count?',['seven','three','ten'],0],['How many beds were still empty?',['three','seven','one'],0]]},

{id:'c2s3',lvl:'Grade 1 · Sky · adding',g:1.2,t:'The Dipper Has Seven',focus:'two groups make one total',tags:['space','math'],
 text:`On a clear night, Grandpa Lee pointed up.
"Find the seven bright stars that make a big spoon," he said.
Mei looked and looked. Then she saw it.
Four stars made the bowl. Three stars made the handle.
"Four and three," said Mei. "That is seven."
"People call it the Big Dipper," said Grandpa Lee.
"It is part of a bigger picture of stars called the Great Bear."
He showed her the two stars on the outer edge of the bowl, Dubhe and Merak.
"Follow those two, straight out, and you reach the North Star."
Mei followed them with her finger.
The North Star is not the brightest star in the sky. Many stars look brighter.
But it was there, quiet and steady, right where Grandpa said.`,
 hook:'Four in the bowl, three in the handle: seven.',
 takeaway:'You can split a group into two parts and add them: four and three make seven.',
 coach:['On a clear night, look for the Big Dipper together. In the northern United States and Europe it is easiest to see in the evening in spring and summer, and low in the north in fall.','Draw seven dots and circle four, then three.','Ask: what other way could seven stars be split?'],
 talk:['How did Mei count the stars?','Why is it helpful that two stars point to the North Star?'],
 words:['clear','bright','bowl','handle','steady','pointed','follow'],
 q:[['How many stars are in the bowl?',['four','three','seven'],0],['What do the two stars on the outer edge of the bowl point to?',['the North Star','the Moon','a cloud'],0]]},

{id:'c2s4',lvl:'Grade 1 · Everyday math · sharing',g:1.5,t:'Half of a Pancake',focus:'half and quarter',tags:['math','food','family'],
 text:`There was one big pancake left and two hungry kids.
Mom cut it down the middle. "Two halves," she said.
Sam took one half. Rosa took the other half.
Then the door opened. Their cousins came in, hungry too.
Now there were four kids and one pancake.
Rosa looked at her half. She cut it down the middle.
"Two pieces," she said.
Sam did the same with his half.
Now there were four pieces, all the same size.
"Each piece is a quarter," said Mom.
"And look," said Rosa. "My half turned into two quarters."
Four kids, four quarters, one pancake. Nobody had too much, and nobody had too little.`,
 hook:'A half is two quarters.',
 takeaway:'When you cut a half into two equal pieces, each piece is a quarter. Two quarters make a half; four quarters make the whole.',
 coach:['Fold a paper circle in half, then in half again, and open it.','Use the words half and quarter, not numbers with lines.','Ask: which is bigger, a half or a quarter?'],
 talk:['Why did the pieces need to be the same size?','How many quarters are in the whole pancake?'],
 words:['middle','halves','hungry','cousins','pieces','quarter'],
 q:[['How many quarters make one half?',['two','four','one'],0],['How many kids shared the pancake at the end?',['four','two','six'],0]]},

{id:'c2s5',lvl:'Grade 2 · Science · nature',g:2.2,t:'The Bees Who Build in Sixes',focus:'shapes in nature, cause and effect',tags:['animals','nature','science'],
 text:`Mr. Ortiz keeps bees in a white box behind the school garden.
One morning he lifted out a wooden frame and held it up for the class.
It was covered in wax cells, side by side, thousands of them.
"Count the sides of one cell," he said.
Jada counted. "One, two, three, four, five, six."
"Six sides," said Mr. Ortiz. "Cells shaped like this fit together with no gaps at all."
"Where does the wax come from?" asked Ben.
"The bees make it," said Mr. Ortiz. "Young worker bees make little flakes of wax from their own bodies, then chew it soft and build."
Some cells were filled with honey. Some held pollen. Some held tiny white eggs and growing baby bees.
"So the cells are rooms," said Jada. "Rooms for food and rooms for babies."
Mr. Ortiz smiled and slid the frame back in, slowly, so no bee was hurt.`,
 hook:'Six sides, no gaps.',
 takeaway:'Honeybees build wax cells with six equal sides. Cells shaped like that fit together with no gaps, so every bit of wall is shared.',
 coach:['Before reading, draw a few circles touching each other and look at the gaps between them. Then draw hexagons.','Talk about why Mr. Ortiz moved slowly near the bees.','Look closely at the honeycomb picture in the app afterward.'],
 talk:['What did the bees use the cells for?','Why do you think shapes with no gaps are useful?'],
 words:['frame','covered','wax','cells','worker','flakes','slowly'],
 q:[['How many sides does each cell have?',['six','four','eight'],0],['Where does the wax come from?',['the bees make it','a store','the flowers'],0]]},

{id:'c2s6',lvl:'Grade 2 · Science · sound',g:2.5,t:'Sand That Draws',focus:'observing, sequence',tags:['science','history'],
 text:`Aunt Lucía plays the violin, and she had a surprise.
She set a thin metal plate on a stand and sprinkled fine sand over it.
Then she drew her violin bow slowly along the edge of the plate.
A high, clear note rang out.
The sand began to jump and slide.
In a few seconds it had gathered into lines, like a drawing made of sand.
"Where did the lines come from?" asked Omar.
"The plate shakes when it sings," said Aunt Lucía. "But some lines on it stay almost still. The sand is bounced off the shaking parts and comes to rest on the still lines."
She bowed in a different place. A new note, and a new drawing.
"A scientist named Ernst Chladni showed this more than two hundred years ago," she said. "He drew the patterns in a book in 1787."
Omar leaned close. "So the sand shows us where the sound is not moving."`,
 hook:'The sand rests where the plate stays still.',
 takeaway:'A singing plate shakes in some places and stays still in others. Sand gathers on the still lines and draws the pattern.',
 coach:['Explain "bow" (the stick a violin player pulls across strings) before reading.','Ask your child to retell the steps in order: plate, sand, bow, note, lines.','In the app, Sound Draws Shapes and the Shapes and sound shelf show real Chladni pictures.'],
 talk:['Why did a new note make a new drawing?','What else could show you where something shakes?'],
 words:['violin','plate','sprinkled','gathered','bounced','pattern'],
 q:[['Where does the sand gather?',['on the lines that stay still','on the shaking parts','in the violin'],0],['What changed the drawing?',['a new note','more sand','a new table'],0]]},

{id:'c2s7',lvl:'Grade 3 · History · science',g:3.2,t:"Galileo's Moon Pages",focus:'observing, drawing evidence',tags:['space','history','science'],
 text:`Nora's library book had a picture of a very old page.
It showed the Moon, drawn in brown ink, with dark patches and bright bumps along its edge.
"Galileo Galilei drew this," said Mr. Haddad, the librarian. "He was an Italian scientist. In 1609 he made a much better telescope and turned it to the Moon. In the last months of that year he drew what he saw."
"People already knew the Moon," said Nora.
"They did. But many thought it was perfectly smooth. Galileo saw bright points in the dark part, near the line between light and shadow. He figured out that they were mountain tops catching sunlight before the land around them."
"So he drew what he saw, not what people said," said Nora.
"Yes. In March 1610 he printed a little book called The Starry Messenger. It had engraved Moon pictures in it."
That night, Nora sat by the window with a pencil.
She drew the Moon. The next night she drew it again, and the night after that.
By the end of the week, her own Moon pages showed the bright part changing, night by night.`,
 hook:'Draw what you see.',
 takeaway:'Galileo looked closely and drew what he saw. His drawings were evidence that the Moon has mountains.',
 coach:['In the app, the Notes that got us here shelf has a Moon page from Galileo\'s 1610 book, Sidereus Nuncius.','Try a one-week Moon drawing together. Skip cloudy nights; the Moon will wait.','Ask: what made Galileo think the bright points were mountains?'],
 talk:['Why is drawing what you see a kind of science?','What did Nora notice about the Moon after a week?'],
 words:['patches','telescope','perfectly','smooth','evidence','messenger','shadow'],
 q:[['What did Galileo turn his telescope toward?',['the Moon','the ocean','a bird'],0],['What were the bright points in the dark part?',['mountain tops in sunlight','lamps','clouds'],0]]},

{id:'c2s8',lvl:'Grade 3 · Math · patterns',g:3.6,t:'Seven, Then Seven Sevens',focus:'multiplication as groups',tags:['math'],
 text:`Leo drew a hexagon on graph paper. Then he drew six more around it, so they all touched.
"Seven tiles," he said. "It looks like a flower."
His sister Ivy looked. "Now make six more flowers around that flower."
That took a while. Leo counted carefully.
Seven flowers, with seven tiles in each.
"Seven times seven is forty-nine," said Ivy.
Leo stepped back. The edge of his big shape was bumpy, not straight. It was not a hexagon anymore.
"But it still fits," said Ivy. "If you made six more copies, they would fit around it with no gaps."
"Then it would be seven times seven times seven," said Leo. "Three hundred forty-three."
"That is a lot of tiles to draw," said Ivy.
Leo grinned. "Then I will draw one big outline, and pretend every one of them is inside."`,
 hook:'Seven groups of seven.',
 takeaway:'Groups of groups grow fast: 7, then 7 × 7 = 49, then 7 × 7 × 7 = 343.',
 coach:['Use hexagon graph paper or the Endless Honeycomb in the app.','Count one flower (7), then count the flowers (7), and multiply.','Notice with your child: the bumpy shape is not a hexagon, but copies of it still fit together.'],
 talk:['Why was the edge bumpy?','How could you count 49 tiles without counting one by one?'],
 words:['hexagon','carefully','flowers','bumpy','copies','outline'],
 q:[['How many tiles are in one flower?',['seven','six','forty-nine'],0],['What is seven times seven?',['forty-nine','fourteen','seventy'],0]]},

{id:'c2s9',lvl:'Grade 4 · Math · history',g:4.2,t:"Kepler's Paper Shapes",focus:'3D shapes, counting systematically',tags:['math','history'],
 text:`On a rainy Saturday, Dev found a picture in an old book: a page of drawn solids, some like cages and some like stars.
"Johannes Kepler wrote this book," his mother read from the caption. "He was an astronomer. The book is from 1619."
Dev wanted to build one. There is a cube on the page, and it is the easiest one to build.
He used straws for the edges and small balls of clay for the corners.
"How many straws?" asked his mother.
Dev counted as he built. Four for the bottom square, four for the top, and four standing up between them.
"Twelve edges," he said. "And eight corners. And six flat faces, if I put paper on them."
His mother wrote the three numbers down: 8 corners, 12 edges, 6 faces.
"Try this," she said. "Corners, take away edges, add faces."
Dev worked it out. Eight take away twelve is less than zero, so he did it the other way: eight and six make fourteen, and fourteen take away twelve is two.
"Two," he said.
"Now let's look at a pyramid with a square bottom," she said. "Build one and try again."
Five corners, eight edges, five faces. Five and five make ten, take away eight is two.
"Two again," said Dev, and he reached for more straws.`,
 hook:'Corners and faces, take away edges: two.',
 takeaway:'For a cube and for a square pyramid, corners plus faces minus edges equals two. Counting carefully can reveal a hidden rule.',
 coach:['Build a cube from straws or toothpicks and clay together.','Make a table: corners, edges, faces, for each shape.','In the app, the Shapes and sound shelf has a real Kepler plate.'],
 talk:['Why did Dev count the bottom, top and sides separately?','Do you think the rule works for other shapes? How could you test it?'],
 words:['solids','astronomer','caption','edges','corners','faces','pyramid'],
 q:[['How many edges does a cube have?',['twelve','eight','six'],0],['What number did Dev get both times?',['two','six','twelve'],0]]},

{id:'c2s10',lvl:'Grade 5 · History · computing',g:5.1,t:"Ada's Note G",focus:'sequence, writing exact steps',tags:['history','technology','inventors'],
 text:`For a school project, Priya chose Ada Lovelace.
In 1843, Ada wrote long notes about a machine designed by her friend Charles Babbage. It was called the Analytical Engine, and it was meant to follow instructions punched into cards.
Her last note was called Note G. In it, she wrote out, step by step, how the machine could work out a hard list of numbers called Bernoulli numbers.
"Did the machine work?" asked her brother Arun.
"It was never finished," said Priya. "Babbage did not get the money or the time to build it."
"Then why does her note matter?"
Priya thought about it. "Because she showed how to give a machine exact steps, in order, before the machine even existed. People often call Note G the first published algorithm made for a machine."
Arun did not look convinced. So Priya handed him a pencil.
"Write the steps to make a peanut butter sandwich. Exact steps. I will follow them exactly."
Arun wrote: Put peanut butter on bread.
Priya put the whole jar on the bread.
Arun laughed and started again, slower this time. Open the jar. Pick up the knife.
By the end he had written fourteen steps, and the sandwich was perfect.
"That," said Priya, "is what Note G was like. Only much, much harder."`,
 hook:'Exact steps, in order.',
 takeaway:'A program is a list of exact steps in order. Ada Lovelace wrote exact steps for a machine that was never finished.',
 coach:['Play the sandwich game: one person writes steps, the other follows them exactly.','In the app, the Notes that got us here shelf has the real Note G page.','Ask: why does the order of steps matter?'],
 talk:['Why was Arun\'s first step not enough?','What other job could you write exact steps for?'],
 words:['designed','analytical','instructions','punched','existed','convinced','exactly'],
 q:[['What was Note G?',['steps for a machine to work out numbers','a song','a letter to a friend'],0],['Was the Analytical Engine finished?',['no','yes, in 1843','yes, by Ada'],0]]}
];
var have={};S.forEach(function(s){have[s.id]=1});
NEW.forEach(function(s){if(!have[s.id]){s.license='CC BY-SA 4.0';s.council2=1;S.push(s)}});
root.C2STORIES={ids:NEW.map(function(s){return s.id}),n:NEW.length};
})(typeof window!=='undefined'?window:this);
