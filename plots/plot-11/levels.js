// The five levels of Cover Charge, in order. Each has a build() that makes the place, and its stops (see the bottom of places.js for how a
// stop is written). A stop can also have cut:1, for when the last place isn't next door, and at:[x,y,z], where the camera comes in from.
// tools: open the game and use game.plots[10].test.cover.go(level, stop), both counted from 0, to jump to one.
import {docks,casino,FIRST} from './places.js';
import {train,TRAIN} from './train.js';
import {fair,FAIR} from './fair.js';
import {topfloor,TOP} from './topfloor.js';
export const LEVELS=[{...FIRST[0],build:docks},{...FIRST[1],build:casino},{...TRAIN,build:train},{...FAIR,build:fair},{...TOP,build:topfloor}];
