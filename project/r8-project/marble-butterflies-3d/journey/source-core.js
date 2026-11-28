// DERIVED FROM Marble Butterflies by Nadieh Bremer / Visual Cinnamon.
// Source commit 493c077bc8f9ed11e11b4e16f99f976605bcb5e5. See ../PROVENANCE.md.
// Original source has no repository LICENSE; local derivative study only.
let width=1100,height=660,scaling=0.48,originCenter=2,ID=0,bf=[];
export const config={tickMs:50,maxAlive:120,width,height,scaling,maxPathPoints:96}; // Continuous; bounded per-agent working history.
var colorMap = [];
colorMap["red"] 	= "#CE1836";
colorMap["copper"] 	= "#E14B18";
colorMap["orange"] 	= "#FA6900";
colorMap["yellow"] 	= "#FABE28";
colorMap["green"] 	= "#8FBE00";
colorMap["blue"] 	= "#00A8C6";
colorMap["purple"] 	= "#6E1E62";
colorMap["white"] 	= "#ffffff";
colorMap["grey"] 	= "#BDB8AD";
colorMap["black"] 	= "#000000";
//Jitter the existing path a bit
export function jitter(d, jitter, random = Math.random) {
	for(var i = 0; i < d.length; i++) {
		d[i].x = +d[i].x + jitter * (random() > 0.5 ? 1 : -1);
		d[i].y = +d[i].y + jitter * (random() > 0.5 ? 1 : -1);
 d[i].z = +d[i].z + jitter * (random() > 0.5 ? 1 : -1);
	}//for i
}//jitter

//Calculates the new path to draw
function move(d) {

	d.radius = d.lineWidth*Math.random()*4*scaling;

	d.x += d.vx;
	d.y += d.vy;
 d.z += d.vz;

	d.vx *= d.drag;
	d.vy *= d.drag;
 d.vz *= d.drag;

	if(Math.random() > 0.9) d.direction = -1*d.direction;

	d.theta += d.direction * getRandomNumber( 0, 0.4 ); //getRandomNumber( -1, 1 ) * d.wander;
	d.vx += Math.sin( d.theta ) * d.wander
	d.vy += Math.cos( d.theta ) * d.wander;
 // New volumetric steering: persistent, softly varying elevation, no imposed spline.
 d.elevation = Math.max(-0.8,Math.min(0.8,d.elevation + getRandomNumber(-0.08,0.08)));
 d.vz += Math.sin(d.elevation)*d.wander - d.z*0.0015;
}//move

function spawn(d, centered=false) {

	//Some variables depend on the "size" of the butterfly
	var lineWidth = round2(getRandomNumber( 1, 1.5 ));
	var opacity = getRandomNumber( 0.02, 0.08 )
	var jitter = getRandomNumber( 0.4, 1.4 );
	var force = getRandomNumber( 3, 8 );
	var markerSize = getRandomNumber(1,2);
	if(d.size === "medium") {
		lineWidth = round2(getRandomNumber( 1.25, 2.5 ));
		opacity = getRandomNumber( 0.006, 0.025 );
		jitter = getRandomNumber( 0.5, 2 );
		force = getRandomNumber( 4, 9 );
		markerSize = getRandomNumber(2,3);
	} else if (d.size === "large") {
		lineWidth = round2(getRandomNumber( 1.5, 3 ));
		opacity = getRandomNumber( 0.006, 0.01 ); //lower than 0.006 isn't visible...
		jitter = getRandomNumber( 1, 2);
		force = getRandomNumber( 6, 10 );
		markerSize = getRandomNumber(3,4);
	}//else if

	//But brighter whites
	//if(d.color === "white") opacity = 1.5*opacity;

	var startLoc = centered ? [width/2+getRandomNumber(-95,95),height/2+getRandomNumber(-65,65),getRandomNumber(0,2*Math.PI)] : findstartLoc(width, height);
 var startZ = getRandomNumber(-150,150);

	//Create the butterfly
	var butterfly = {
		id: ID,			
		
		lineWidth: lineWidth*scaling,
		radius: lineWidth*3*scaling,
		opacity: opacity,
		color: colorOffset(colorMap[d.color]),
		species: d.species,
		markerSize: markerSize*scaling,

		z: startZ, vz: 0, elevation: getRandomNumber(-0.6,0.6),
 x: startLoc[0], //width/2,
		y: startLoc[1], //height/2,
		wander: getRandomNumber( 1.5, 4 ),
		drag: getRandomNumber( 0.85, 0.99 ),
		theta: startLoc[2], //getRandomNumber( -Math.PI,  Math.PI ),
		force: force*scaling,
		jitter: jitter*scaling,

		outside: false,
		alive: true
	};

	//Set the speed of the butterfly
	butterfly.vx = Math.sin( butterfly.theta ) * butterfly.force;
	butterfly.vy = Math.cos( butterfly.theta ) * butterfly.force;
	butterfly.direction = d.theta >= 0 ? 1 : -1;

	var pos = [];
	//Create some starting positions for butterfly
	for(var i = 0; i < 6; i++) {
		move(butterfly);
		pos.push({x: +round2(butterfly.x), y: +round2(butterfly.y), z: +round2(butterfly.z), radius: +round2(butterfly.radius)});
	}//for i
	butterfly.pos = pos;

	ID += 1;

	bf.push( butterfly );
}//spawn

//Get a random starting location that is just outside the screen
function findstartLoc(width, height) {

	//Start from the center
	if(originCenter === 1 || (originCenter === 2 && Math.random() < 0.35)) {
		return [width/2 + getRandomNumber(-95,95), height/2 + getRandomNumber(-65,65), getRandomNumber(0, 2*Math.PI)];
		
		//var pos = Math.floor(Math.random()*butterflyPointsExtr.length);
		//return [butterflyPointsExtr[pos].x, butterflyPointsExtr[pos].y, getRandomNumber(0, 2*Math.PI)];
		//var pos = Math.floor(Math.random()*hex.length);
		//return [hex[pos].x, hex[pos].y, getRandomNumber(0, 2*Math.PI)];
	} else {
		//Start from just outside the screen
		if(Math.random() > 0.5) {
			if(Math.random() > 0.5) {
				//before x axis
				return [-10, getRandomNumber(0, height), getRandomNumber(0, Math.PI)];
			} else {
				//after x axis
				return [width+10, getRandomNumber(0, height), getRandomNumber(Math.PI, 2*Math.PI)];
			}//else
		} else {
			if(Math.random() > 0.5) {
				//above y axis
				return [getRandomNumber(0, width), -10, getRandomNumber(-Math.PI/2, Math.PI/2)];
			} else {
				//below y axis
				return [getRandomNumber(0, height), height + 10, getRandomNumber(Math.PI/2, Math.PI*3/2)];
			}//else
		}//else
	}//else
}//function findstartLoc
function getCurvePoints(pts, tension, isClosed, numOfSegments) {

  // use input value if provided, or use a default value	 
  tension = (typeof tension != 'undefined') ? tension : 0.5;
  isClosed = isClosed ? isClosed : false;
  numOfSegments = numOfSegments ? numOfSegments : 16;

  var _pts = [], res = [],	// clone array
      x, y,					// our x,y coords
      t1x, t2x, t1y, t2y, t1z, t2z,	// tension vectors
      c1, c2, c3, c4,		// cardinal points
      st, t, i;				// steps based on num. of segments

  // clone array so we don't change the original
  _pts = pts.slice(0);

  // The algorithm require a previous and next point to the actual point array.
  // Check if we will draw closed or open curve.
  // If closed, copy end points to beginning and first points to end
  // If open, duplicate first points to beginning, end points to end
  if (isClosed) {
    _pts.unshift(pts[pts.length - 1]);
    _pts.unshift(pts[pts.length - 1]);
    _pts.push(pts[0]);
  } else {
    _pts.unshift(pts[1]);			//copy 1. point and insert at beginning
    _pts.push(pts[pts.length - 1]);	//copy last point and append
  }//else

  // ok, lets start..

  // 1. loop goes through point array
  // 2. loop goes through each segment between the 2 pts + 1st point before and after
  for (var i = 1; i < (_pts.length - 2); i++) {
    for (var t = 0; t <= numOfSegments; t++) {

      // calc tension vectors
      t1x = (_pts[i+1].x - _pts[i-1].x) * tension;
      t2x = (_pts[i+2].x - _pts[i].x) 	* tension;

      t1y = (_pts[i+1].y - _pts[i-1].y) * tension;
      t2y = (_pts[i+2].y - _pts[i].y) 	* tension;

      t1z = (_pts[i+1].z - _pts[i-1].z) * tension;
      t2z = (_pts[i+2].z - _pts[i].z) * tension;
      // calc step
      st = t / numOfSegments;

      // calc cardinals
      c1 =   2 * Math.pow(st, 3) 	- 3 * Math.pow(st, 2) + 1; 
      c2 = -(2 * Math.pow(st, 3)) 	+ 3 * Math.pow(st, 2); 
      c3 = 	   	 Math.pow(st, 3)	- 2 * Math.pow(st, 2) + st; 
      c4 = 	   	 Math.pow(st, 3)	- 	  Math.pow(st, 2);

      // calc x and y cords with common control vectors
      x = c1 * _pts[i].x + c2 * _pts[i+1].x + c3 * t1x + c4 * t2x;
      y = c1 * _pts[i].y + c2 * _pts[i+1].y + c3 * t1y + c4 * t2y;

      //store points in array
      res.push({x: x, y: y, z: c1*_pts[i].z+c2*_pts[i+1].z+c3*t1z+c4*t2z});

    }//for t
  }//for i

  return res;
}//function getCurvePoints
//https://github.com/bgrins/TinyColor
//Get a slightly different color, based on the provided color
function colorOffset(color) {
	var colors = tinycolor(color).analogous();
	colors = colors.map(function(t) { return t.toHexString(); }); 

	return colors[Math.floor(Math.random()*colors.length)];
}//function colorOffset

//Get a random number between start and end
function getRandomNumber(start, end) { return ((Math.random() * (end-start)) + start); }	

//Round number to 2 behind the decimal
function round2(num) { return (Math.round(num * 100)/100).toFixed(2); }//round2

export function reset(){ bf=[]; ID=0; }
export function tick(data,paint,births=Math.round(Math.random()*2),leaders=data){
 for(let i=0;i<births;i++){const first=ID<3,pool=first?leaders:data;spawn(pool[Math.floor(Math.random()*pool.length)],first);}
 bf=bf.filter(d=>d.alive);
 for(const d of bf){
  paint(d);
  jitter(d.pos,d.jitter);
  if(!d.outside){move(d); d.pos.push({x:+round2(d.x),y:+round2(d.y),z:+round2(d.z),radius:+round2(d.radius)});
   if(d.pos.length>config.maxPathPoints)d.pos.shift();
   if(d.x<0||d.x>width||d.y<0||d.y>height||Math.abs(d.z)>340)d.outside=true;
  }
 }
 if(bf.length>config.maxAlive){for(let i=0;i<bf.length-config.maxAlive;i++)bf[i].alive=false;}
}
export function state(){return {activecount:bf.filter(d=>d.alive).length,spawned:ID};}
export {getCurvePoints,colorMap};
