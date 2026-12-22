import {createInterface} from 'node:readline';
import {Fusion} from './fusion20.mjs';
const tracker=new Fusion(process.argv[2]);
for await(const line of createInterface({input:process.stdin})){
 const result=tracker.step(...JSON.parse(line));
 console.log(JSON.stringify(result));
}
