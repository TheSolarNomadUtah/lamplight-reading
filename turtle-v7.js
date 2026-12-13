// turtle-v7 (test copy, NOT for ship): the Art Director's v7 side turtle (round head, one eye, short stump legs with
// toe marks, small tail at mid height, zigzag plus pale diamond shell) on five surfaces: the counting cards (turtle
// rounds), the Sky Tonight corner and rim mark, the Paint turtle stamp, the Turtle profile picture, and the hidden gold
// turtle in Zoom a Fractal. Loads last (after counting-lamp.js, which also draws the count turtle).
// Every wrap here keeps a _lpPrev link and looks for its own mark (_lpTurtleV7) through the whole chain (LESSON 40/45).
// Kept as they were: the corner/tuck turtles, Look Up swim and lookup, the Hill Path, the sound card, the Waves turtle,
// and the Ripple Turtle companion and its egg. root.LP_TURTLE_V7_OFF=true (test only) restores the previous art.
// No outside requests, no storage keys, no sounds. Art embedded by build-turtle-v7.py from handoff-v7 (9b8c681c7728b5ba7b5710ead4a64510).
(function(root){
'use strict';
var MARK='_lpTurtleV7';
var A={
 count:"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 80 90\" width=\"72\" height=\"80\" class=\"turtleArt105 math-turtle\" data-turtle-pose=\"count\" aria-hidden=\"true\" focusable=\"false\"><g class=\"turtle-master turtle-side\" transform=\"translate(-10.5 -43) scale(1.16)\"><ellipse class=\"glow\" cx=\"40\" cy=\"82\" rx=\"20\" ry=\"5\" fill=\"#dca64b\" opacity=\"0.32\" stroke=\"none\"/><path class=\"p-tail\" d=\"M63.7 50.3 L74.5 54 L64.3 57.7 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><g class=\"p-legwrap\" transform=\"rotate(-10 40 64.75)\"><path class=\"p-leg\" d=\"M37.23 64.75 L36.7 69.36 Q36.7 71.34 38.68 71.34 L41.32 71.34 Q43.3 71.34 43.3 69.36 L42.77 64.75 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g transform=\"rotate(-10 40 64.75)\"><path class=\"p-toe\" d=\"M38.35 70.99 L38.35 69.74M40 70.99 L40 69.74M41.65 70.99 L41.65 69.74\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"0.6\" stroke-linecap=\"round\"/></g><g class=\"p-legwrap\"><path class=\"p-leg\" d=\"M58.73 56.3 L58.2 68.23 Q58.2 70.21 60.18 70.21 L62.82 70.21 Q64.8 70.21 64.8 68.23 L64.27 56.3 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g><path class=\"p-toe\" d=\"M59.85 69.86 L59.85 68.61M61.5 69.86 L61.5 68.61M63.15 69.86 L63.15 68.61\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"0.6\" stroke-linecap=\"round\"/></g><g class=\"p-legwrap\" transform=\"rotate(-10 30 59.3)\"><path class=\"p-leg\" d=\"M26.22 59.3 L25.5 69.61 Q25.5 72.31 28.2 72.31 L31.8 72.31 Q34.5 72.31 34.5 69.61 L33.78 59.3 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g transform=\"rotate(-10 30 59.3)\"><path class=\"p-toe\" d=\"M27.75 71.96 L27.75 70.26M30 71.96 L30 70.26M32.25 71.96 L32.25 70.26\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"0.7\" stroke-linecap=\"round\"/></g><g class=\"p-legwrap\"><path class=\"p-leg\" d=\"M47.22 63.55 L46.5 70.14 Q46.5 72.84 49.2 72.84 L52.8 72.84 Q55.5 72.84 55.5 70.14 L54.78 63.55 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g><path class=\"p-toe\" d=\"M48.75 72.49 L48.75 70.79M51 72.49 L51 70.79M53.25 72.49 L53.25 70.79\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"0.7\" stroke-linecap=\"round\"/></g><ellipse class=\"p-shell\" cx=\"44\" cy=\"54\" rx=\"22\" ry=\"15\" fill=\"#6f9a7a\" stroke=\"#72583f\" stroke-width=\"1.8\"/><path class=\"p-zig\" d=\"M31 51 L39 44.5 L48 51 L56 44.5 L62 53\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polygon class=\"p-scute\" points=\"44,44 54,54 44,64 34,54\" fill=\"#c5ddd0\" stroke=\"#72583f\" stroke-width=\"1\" stroke-linejoin=\"round\"/><ellipse class=\"p-head\" cx=\"20\" cy=\"54\" rx=\"8\" ry=\"6\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.5\"/><circle class=\"p-eye\" cx=\"17\" cy=\"52.5\" r=\"1.2\" fill=\"#72583f\" stroke=\"none\"/></g></svg>",
 avatar:"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-6 -8 112 112\" width=\"112\" height=\"112\" class=\"artsvg\"><circle cx=\"50\" cy=\"50\" r=\"49\" fill=\"#fff2d8\" stroke=\"#72583f\" stroke-width=\"1.5\"/><g class=\"turtle-master turtle-side\" transform=\"translate(-8.36 -19.68) scale(1.37)\"><path class=\"p-tail\" d=\"M63.7 50.3 L74.5 54 L64.3 57.7 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><g class=\"p-legwrap\" transform=\"rotate(-10 40 64.75)\"><path class=\"p-leg\" d=\"M37.23 64.75 L36.7 69.36 Q36.7 71.34 38.68 71.34 L41.32 71.34 Q43.3 71.34 43.3 69.36 L42.77 64.75 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g transform=\"rotate(-10 40 64.75)\"><path class=\"p-toe\" d=\"M38.35 70.99 L38.35 69.74M40 70.99 L40 69.74M41.65 70.99 L41.65 69.74\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"0.6\" stroke-linecap=\"round\"/></g><g class=\"p-legwrap\"><path class=\"p-leg\" d=\"M58.73 56.3 L58.2 68.23 Q58.2 70.21 60.18 70.21 L62.82 70.21 Q64.8 70.21 64.8 68.23 L64.27 56.3 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g><path class=\"p-toe\" d=\"M59.85 69.86 L59.85 68.61M61.5 69.86 L61.5 68.61M63.15 69.86 L63.15 68.61\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"0.6\" stroke-linecap=\"round\"/></g><g class=\"p-legwrap\" transform=\"rotate(-10 30 59.3)\"><path class=\"p-leg\" d=\"M26.22 59.3 L25.5 69.61 Q25.5 72.31 28.2 72.31 L31.8 72.31 Q34.5 72.31 34.5 69.61 L33.78 59.3 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g transform=\"rotate(-10 30 59.3)\"><path class=\"p-toe\" d=\"M27.75 71.96 L27.75 70.26M30 71.96 L30 70.26M32.25 71.96 L32.25 70.26\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"0.7\" stroke-linecap=\"round\"/></g><g class=\"p-legwrap\"><path class=\"p-leg\" d=\"M47.22 63.55 L46.5 70.14 Q46.5 72.84 49.2 72.84 L52.8 72.84 Q55.5 72.84 55.5 70.14 L54.78 63.55 Z\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g><path class=\"p-toe\" d=\"M48.75 72.49 L48.75 70.79M51 72.49 L51 70.79M53.25 72.49 L53.25 70.79\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"0.7\" stroke-linecap=\"round\"/></g><ellipse class=\"p-shell\" cx=\"44\" cy=\"54\" rx=\"22\" ry=\"15\" fill=\"#6f9a7a\" stroke=\"#72583f\" stroke-width=\"1.8\"/><path class=\"p-zig\" d=\"M31 51 L39 44.5 L48 51 L56 44.5 L62 53\" fill=\"none\" stroke=\"#72583f\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polygon class=\"p-scute\" points=\"44,44 54,54 44,64 34,54\" fill=\"#c5ddd0\" stroke=\"#72583f\" stroke-width=\"1\" stroke-linejoin=\"round\"/><ellipse class=\"p-head\" cx=\"20\" cy=\"54\" rx=\"8\" ry=\"6\" fill=\"#e8c894\" stroke=\"#72583f\" stroke-width=\"1.5\"/><circle class=\"p-eye\" cx=\"17\" cy=\"52.5\" r=\"1.2\" fill=\"#72583f\" stroke=\"none\"/></g></svg>",
 stamp:"M-56.6 -14.4 L-65.7 -15.7 L-71.6 -15.4 L-77.3 -14.1 L-82.2 -11.8 L-86.2 -8.7 L-88.8 -5.0 L-90.0 -1.0 L-89.6 3.1 L-88.2 6.0 L-86.1 8.7 L-83.3 11.1 L-79.9 13.1 L-74.5 14.9 L-68.7 15.7 L-62.7 15.4 L-56.9 14.3 L-50.8 20.6 L-46.6 23.9 L-46.4 25.2 L-54.6 38.8 L-55.1 41.3 L-54.8 43.8 L-52.5 47.4 L-50.1 42.1 L-48.7 42.0 L-48.5 43.2 L-50.7 47.6 L-51.7 48.1 L-40.8 53.6 L-41.0 52.5 L-38.8 48.1 L-37.5 47.7 L-36.9 48.8 L-39.8 53.9 L-39.3 54.0 L-35.5 53.6 L-32.4 51.4 L-31.1 49.3 L-25.0 34.6 L-24.0 34.0 L-10.8 36.4 L1.4 37.1 L13.7 36.4 L30.3 33.2 L31.0 33.8 L36.8 47.8 L38.1 50.0 L41.3 52.1 L45.5 52.4 L42.6 47.4 L43.0 46.4 L43.9 46.2 L46.7 51.0 L46.6 52.2 L47.4 51.8 L52.0 49.5 L50.7 49.0 L48.5 44.7 L48.7 43.5 L49.7 43.3 L50.3 43.8 L52.5 48.4 L52.0 49.5 L57.4 46.7 L56.4 46.1 L54.2 41.8 L54.4 40.6 L55.8 40.7 L58.2 46.0 L60.5 42.4 L60.8 39.9 L60.3 37.4 L51.8 22.6 L59.5 14.2 L63.3 6.8 L90.0 0.0 L63.4 -6.8 L59.5 -14.2 L51.8 -22.6 L60.3 -37.4 L60.8 -39.9 L60.1 -43.6 L58.2 -46.0 L55.8 -40.7 L54.4 -40.6 L54.2 -41.8 L56.4 -46.1 L57.4 -46.7 L52.0 -49.5 L52.5 -48.4 L50.3 -43.8 L48.9 -43.4 L48.5 -44.7 L50.8 -49.3 L52.0 -49.5 L46.6 -52.2 L46.7 -51.0 L44.5 -46.7 L43.2 -46.3 L42.6 -47.4 L45.5 -52.4 L45.0 -52.6 L41.3 -52.1 L38.1 -50.0 L36.8 -47.8 L31.0 -33.7 L29.9 -33.1 L17.7 -35.9 L1.4 -37.1 L-10.8 -36.4 L-24.3 -34.0 L-25.0 -34.7 L-31.1 -49.3 L-32.4 -51.4 L-35.5 -53.6 L-39.8 -53.9 L-36.9 -48.8 L-37.2 -47.8 L-38.2 -47.6 L-41.0 -52.5 L-40.8 -53.6 L-51.7 -48.1 L-50.7 -47.6 L-48.5 -43.2 L-48.9 -41.9 L-50.3 -42.3 L-52.5 -47.4 L-54.4 -45.0 L-55.1 -41.3 L-54.6 -38.8 L-46.3 -24.5 L-53.0 -18.6ZM-37.3 -5.0 L-38.3 -7.0 L-37.1 -9.2 L-13.8 -24.6 L-12.0 -24.7 L-7.8 -22.2 L1.4 -31.3 L18.9 -14.1 L34.5 -24.5 L36.9 -24.5 L54.8 -4.0 L55.4 -2.2 L55.0 -1.0 L53.9 0.0 L52.7 0.2 L51.3 -0.3 L35.3 -18.9 L22.6 -10.5 L33.6 0.4 L1.4 21.5 L-30.8 0.4 L-11.6 -18.5 L-12.8 -19.2 L-34.5 -4.8 L-36.0 -4.5ZM-77.2 -2.8 L-79.4 -4.5 L-79.7 -7.2 L-78.1 -9.4 L-75.4 -9.7 L-73.2 -8.1 L-72.8 -5.4 L-74.5 -3.2ZM-76.8 9.8 L-79.1 8.5 L-79.8 5.8 L-78.5 3.5 L-75.8 2.7 L-73.5 4.1 L-72.7 6.8 L-74.1 9.1ZM-45.3 -50.9 L-42.7 -45.9 L-43.4 -44.7 L-44.5 -45.2 L-46.8 -49.8 L-46.5 -50.8ZM-46.5 50.8 L-46.7 49.6 L-44.5 45.2 L-43.2 44.8 L-42.7 45.9 L-44.9 50.5 L-45.8 51.0ZM26.4 -0.4 L1.4 -24.9 L-23.5 -0.4 L1.4 16.0Z",
 sky:"<g class=\"skyTurtle112\" transform=\"translate(${(x-18.47).toFixed(2)} ${(y-23.85).toFixed(2)}) scale(0.43)\" aria-hidden=\"true\"><path d=\"M63.7 50.3 L74.5 54 L64.3 57.7 Z\" fill=\"#e8c894\" stroke=\"${ink}\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><g transform=\"rotate(-10 40 64.75)\"><path d=\"M37.23 64.75 L36.7 69.36 Q36.7 71.34 38.68 71.34 L41.32 71.34 Q43.3 71.34 43.3 69.36 L42.77 64.75 Z\" fill=\"#e8c894\" stroke=\"${ink}\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g transform=\"rotate(-10 40 64.75)\"><path d=\"M38.35 70.99 L38.35 69.74M40 70.99 L40 69.74M41.65 70.99 L41.65 69.74\" fill=\"none\" stroke=\"${ink}\" stroke-width=\"0.6\" stroke-linecap=\"round\"/></g><g><path d=\"M58.73 56.3 L58.2 68.23 Q58.2 70.21 60.18 70.21 L62.82 70.21 Q64.8 70.21 64.8 68.23 L64.27 56.3 Z\" fill=\"#e8c894\" stroke=\"${ink}\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g><path d=\"M59.85 69.86 L59.85 68.61M61.5 69.86 L61.5 68.61M63.15 69.86 L63.15 68.61\" fill=\"none\" stroke=\"${ink}\" stroke-width=\"0.6\" stroke-linecap=\"round\"/></g><g transform=\"rotate(-10 30 59.3)\"><path d=\"M26.22 59.3 L25.5 69.61 Q25.5 72.31 28.2 72.31 L31.8 72.31 Q34.5 72.31 34.5 69.61 L33.78 59.3 Z\" fill=\"#e8c894\" stroke=\"${ink}\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g transform=\"rotate(-10 30 59.3)\"><path d=\"M27.75 71.96 L27.75 70.26M30 71.96 L30 70.26M32.25 71.96 L32.25 70.26\" fill=\"none\" stroke=\"${ink}\" stroke-width=\"0.7\" stroke-linecap=\"round\"/></g><g><path d=\"M47.22 63.55 L46.5 70.14 Q46.5 72.84 49.2 72.84 L52.8 72.84 Q55.5 72.84 55.5 70.14 L54.78 63.55 Z\" fill=\"#e8c894\" stroke=\"${ink}\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g><path d=\"M48.75 72.49 L48.75 70.79M51 72.49 L51 70.79M53.25 72.49 L53.25 70.79\" fill=\"none\" stroke=\"${ink}\" stroke-width=\"0.7\" stroke-linecap=\"round\"/></g><ellipse cx=\"44\" cy=\"54\" rx=\"22\" ry=\"15\" fill=\"#6f9a7a\" stroke=\"${ink}\" stroke-width=\"1.8\"/><path d=\"M31 51 L39 44.5 L48 51 L56 44.5 L62 53\" fill=\"none\" stroke=\"${ink}\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polygon points=\"44,44 54,54 44,64 34,54\" fill=\"#c5ddd0\" stroke=\"${ink}\" stroke-width=\"1\" stroke-linejoin=\"round\"/><ellipse cx=\"20\" cy=\"54\" rx=\"8\" ry=\"6\" fill=\"#e8c894\" stroke=\"${ink}\" stroke-width=\"1.5\"/><circle cx=\"17\" cy=\"52.5\" r=\"1.2\" fill=\"${ink}\" stroke=\"none\"/></g>",
 zoom:[{"t":"path","rot":null,"fill":"#eac77d","stroke":"#72583f","sw":1.3,"cap":null,"join":"round","d":"M63.7 50.3 L74.5 54 L64.3 57.7 Z"},{"t":"path","rot":[-10.0,40.0,64.75],"fill":"#eac77d","stroke":"#72583f","sw":1.2,"cap":null,"join":"round","d":"M37.23 64.75 L36.7 69.36 Q36.7 71.34 38.68 71.34 L41.32 71.34 Q43.3 71.34 43.3 69.36 L42.77 64.75 Z"},{"t":"path","rot":[-10.0,40.0,64.75],"fill":"none","stroke":"#72583f","sw":0.6,"cap":"round","join":null,"d":"M38.35 70.99 L38.35 69.74M40 70.99 L40 69.74M41.65 70.99 L41.65 69.74"},{"t":"path","rot":null,"fill":"#eac77d","stroke":"#72583f","sw":1.2,"cap":null,"join":"round","d":"M58.73 56.3 L58.2 68.23 Q58.2 70.21 60.18 70.21 L62.82 70.21 Q64.8 70.21 64.8 68.23 L64.27 56.3 Z"},{"t":"path","rot":null,"fill":"none","stroke":"#72583f","sw":0.6,"cap":"round","join":null,"d":"M59.85 69.86 L59.85 68.61M61.5 69.86 L61.5 68.61M63.15 69.86 L63.15 68.61"},{"t":"path","rot":[-10.0,30.0,59.3],"fill":"#eac77d","stroke":"#72583f","sw":1.2,"cap":null,"join":"round","d":"M26.22 59.3 L25.5 69.61 Q25.5 72.31 28.2 72.31 L31.8 72.31 Q34.5 72.31 34.5 69.61 L33.78 59.3 Z"},{"t":"path","rot":[-10.0,30.0,59.3],"fill":"none","stroke":"#72583f","sw":0.7,"cap":"round","join":null,"d":"M27.75 71.96 L27.75 70.26M30 71.96 L30 70.26M32.25 71.96 L32.25 70.26"},{"t":"path","rot":null,"fill":"#eac77d","stroke":"#72583f","sw":1.2,"cap":null,"join":"round","d":"M47.22 63.55 L46.5 70.14 Q46.5 72.84 49.2 72.84 L52.8 72.84 Q55.5 72.84 55.5 70.14 L54.78 63.55 Z"},{"t":"path","rot":null,"fill":"none","stroke":"#72583f","sw":0.7,"cap":"round","join":null,"d":"M48.75 72.49 L48.75 70.79M51 72.49 L51 70.79M53.25 72.49 L53.25 70.79"},{"t":"ellipse","rot":null,"fill":"#eac77d","stroke":"#72583f","sw":1.8,"cap":null,"join":null,"cx":44.0,"cy":54.0,"rx":22.0,"ry":15.0},{"t":"path","rot":null,"fill":"none","stroke":"#72583f","sw":1.2,"cap":"round","join":"round","d":"M31 51 L39 44.5 L48 51 L56 44.5 L62 53"},{"t":"polygon","rot":null,"fill":"#eac77d","stroke":"#72583f","sw":1.0,"cap":null,"join":"round","pts":[[44.0,44.0],[54.0,54.0],[44.0,64.0],[34.0,54.0]]},{"t":"ellipse","rot":null,"fill":"#eac77d","stroke":"#72583f","sw":1.5,"cap":null,"join":null,"cx":20.0,"cy":54.0,"rx":8.0,"ry":6.0},{"t":"circle","rot":null,"fill":"#72583f","stroke":"none","sw":0.0,"cap":null,"join":null,"cx":17.0,"cy":52.5,"r":1.2}]
};
function off(){return root.LP_TURTLE_V7_OFF===true}
function hasMark(f){for(var i=0;f&&i<64;i++){if(f[MARK])return true;f=f._lpPrev}return false}
function wrapG(obj,name,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev))return false;
 var next=make(prev);next[MARK]=1;next._lpPrev=prev;obj[name]=next;return true}
function setRootAttr(svg,name,val){
 var m=/^<svg\b[^>]*>/.exec(svg);if(!m)return svg;
 var tag=m[0],re=new RegExp('\\s'+name+'="[^"]*"');
 if(re.test(tag))tag=tag.replace(re,' '+name+'="'+val+'"');else tag=tag.replace(/^<svg\b/,'<svg '+name+'="'+val+'"');
 return tag+svg.slice(m[0].length)}

/* 1. Counting cards: v7 counting turtle (72x80, same class and pose attribute as before). The 10-card fit CSS
   (#math .math-lamp-btn>svg{width:100%;max-width:72px}, top alignment) is already in counting-lamp.js. */
wrapG(root,'mathArtTurtle',function(prev){
 return function(){
  try{if(!off())return setRootAttr(A.count,'data-lp-turtle7','count')}catch(e){}
  return prev.apply(this,arguments)}});

/* 2. Sky Tonight: the corner mark and the rim mark both call skyTurtleMark112(x,y,ink), which is local to the v112.js
   closure (so it cannot be wrapped from here). v112.js asks this hook first (one line at the top of skyTurtleMark112);
   when it returns null the old mark is drawn. Centre of the turtle at (x,y). */
function skyMarkV7(x,y,ink){
 try{if(off())return null;
  return A.sky.replace(/\$\{ink\}/g,ink||'#72583f')
   .replace('\${(x-18.47).toFixed(2)}',(x-18.47).toFixed(2)).replace('\${(y-23.85).toFixed(2)}',(y-23.85).toFixed(2))
   .replace('class="skyTurtle112"','class="skyTurtle112" data-lp-turtle7="sky"')}catch(e){return null}}
skyMarkV7[MARK]=1;root.skyTurtleMarkV7=skyMarkV7;

/* 3. Paint stamp: one evenodd path, drawn like stamps-remake.js drawPath (same keyline rule, same size unit). */
var P2D=null;
function stampPath(){return P2D||(P2D=new Path2D(A.stamp))}
function noShadow(x,fn){var sb=x.shadowBlur,sc=x.shadowColor,sx=x.shadowOffsetX,sy=x.shadowOffsetY;
 x.shadowBlur=0;x.shadowOffsetX=0;x.shadowOffsetY=0;x.shadowColor='transparent';
 try{fn()}finally{x.shadowBlur=sb;x.shadowColor=sc;x.shadowOffsetX=sx;x.shadowOffsetY=sy}}
function turtleStamp(x,c,s){
 var R=root.STAMP_REMAKE,key=x._stampKeyline,p=stampPath();
 x.save();x.translate(c[0],c[1]);x.scale(s/100,s/100);
 if(key){x.save();x.strokeStyle=key;x.lineJoin='round';
  x.lineWidth=2*(R&&R.keylineWidth?R.keylineWidth(s):Math.max(1.5,s*0.06))*100/s;
  noShadow(x,function(){x.stroke(p)});x.restore()}
 x.fill(p,'evenodd');x.restore()}
turtleStamp._selfKeyline=1;turtleStamp[MARK]=1;
root.TURTLE_V7_STAMP=turtleStamp;
(function(){
 var R=root.STAMP_REMAKE;if(!R)return;
 var prevOff=R.turtle;
 R.turtle=function(x,c,s){if(off()&&typeof prevOff==='function')return prevOff(x,c,s);return turtleStamp(x,c,s)};
 R.turtle._selfKeyline=1;R.turtle[MARK]=1;
 if(typeof R.applyPicks==='function'&&!hasMark(R.applyPicks)){
  var ap=R.applyPicks,nap=function(S){var r=ap.apply(this,arguments);try{if(S&&typeof S==='object')S.turtle=R.turtle}catch(e){}return r};
  nap[MARK]=1;nap._lpPrev=ap;R.applyPicks=nap}
 try{if(typeof STAMP101==='object')R.applyPicks(STAMP101)}catch(e){}
})();

/* 4. Profile picture: the Turtle avatar (AVATARS.turtle). Draws the circle itself, like ART.creature plus its
   art63 outline wrap. Saved profiles keep storing svg:turtle, so no saved key changes. */
(function(){
 if(typeof ART==='undefined'||typeof AVATARS==='undefined')return;
 var did=wrapG(ART,'creature',function(prev){
  return function(o,size){
   try{if(!off()&&o&&o===AVATARS.turtle){var z=size||'1em';
    return setRootAttr(setRootAttr(setRootAttr(setRootAttr(setRootAttr(A.avatar,'width',z),'height',z),'aria-hidden','true'),'focusable','false'),'data-lp-turtle7','avatar')}}catch(e){}
   return prev.apply(this,arguments)}});
 if(!did)return;
 try{if(typeof ART63!=='undefined')ART63.cache={}}catch(e){}
 try{if(typeof AVS!=='undefined'&&typeof avHTML==='function')AVS.splice(0,AVS.length,...Object.keys(AVATARS).map(function(k){return avHTML(k)}))}catch(e){}
 try{document.querySelectorAll('.av[data-av="turtle"]').forEach(function(el){
  var sv=el.querySelector('svg'),sz=sv&&(sv.getAttribute('width')||'1em');
  if(sv&&!sv.getAttribute('data-lp-turtle7')){var t=document.createElement('span');t.innerHTML=ART.creature(AVATARS.turtle,sz);
   var n=t.firstChild;if(n)sv.replaceWith(n)}})}catch(e){}
})();

/* 5. Zoom a Fractal hidden gold turtle. v106 patExMaybeTurtle106 decides whether a turtle is here (and records its
   tap spot in PAT106.ex.turtle) and draws the old one. Run it against a silent stand-in context, keep its decision
   and tap spot, and draw the v7 gold turtle instead. Ink width is ZW of the canvas short side (old one: about .08; 41 css px on a 390 phone, which is the handoff's 44 px box). */
var ZW=0.135,ZCX=43,ZCY=55.8,ZINK=63.3;
var NULLCTX=(typeof Proxy==='function')?new Proxy({},{get:function(){return function(){}},set:function(){return true}}):null;
function drawZoom(x,cv,px,py){
 var k=ZW*Math.min(cv.width,cv.height)/ZINK,ops=A.zoom;
 x.save();x.translate(px,py);x.scale(k,k);x.translate(-ZCX,-ZCY);
 try{x.shadowBlur=0;x.shadowColor='transparent';x.globalAlpha=1;x.globalCompositeOperation='source-over'}catch(e){}
 for(var i=0;i<ops.length;i++){var o=ops[i];x.save();
  if(o.rot){x.translate(o.rot[1],o.rot[2]);x.rotate(o.rot[0]*Math.PI/180);x.translate(-o.rot[1],-o.rot[2])}
  var p;
  if(o.t==='path'){p=new Path2D(o.d)}
  else{p=new Path2D();
   if(o.t==='ellipse')p.ellipse(o.cx,o.cy,o.rx,o.ry,0,0,Math.PI*2);
   else if(o.t==='circle')p.arc(o.cx,o.cy,o.r,0,Math.PI*2);
   else{p.moveTo(o.pts[0][0],o.pts[0][1]);for(var j=1;j<o.pts.length;j++)p.lineTo(o.pts[j][0],o.pts[j][1]);p.closePath()}}
  if(o.fill!=='none'){x.fillStyle=o.fill;x.fill(p)}
  if(o.stroke!=='none'&&o.sw>0){x.strokeStyle=o.stroke;x.lineWidth=o.sw;x.lineCap=o.cap||'butt';x.lineJoin=o.join||'miter';x.stroke(p)}
  x.restore()}
 x.restore()}
root.TURTLE_V7_DRAW_ZOOM=drawZoom;
wrapG(root,'patExMaybeTurtle106',function(prev){
 return function(x,cv,rec,zoom){
  if(off()||!NULLCTX)return prev.apply(this,arguments);
  var r=prev.call(this,NULLCTX,cv,rec,zoom);
  try{var ex=(typeof PAT106==='object'&&PAT106)?PAT106.ex:null;
   if(ex&&ex.turtle)drawZoom(x,cv,ex.turtle.x*cv.width,ex.turtle.y*cv.height)}catch(e){}
  return r}});
})(typeof globalThis!=='undefined'?globalThis:this);
