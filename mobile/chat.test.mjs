import assert from 'node:assert/strict';
import {dailyQuestion,dailyReply} from './web/chat.mjs';

for(const q of ['AJ MUJHE KIA KARNA CHEAYEAH','Aaj mujhe kya karna chahiye?', 'aj gym mein kia karun','aaj ka workout'])assert.equal(dailyQuestion(q),'ur');
for(const q of ['My knee hurts, what should I do today?', 'Aj mujhe kia khana chahiye?', 'Aaj mujhe dard hai kia karna chahiye'])assert.equal(dailyQuestion(q),'');
assert.equal(dailyQuestion('What exercise should I do next?'),'en');
const next={name:'Squat'},done={name:'Curl'};
const plan={list:[done,next],next,perSet:10,progress:m=>({target:20,reps:m===done?20:17})};
const result=dailyReply(plan,'ur');
assert.match(result,/Agle set mein 3 reps/);
assert.doesNotMatch(result,/Curl/);
assert.match(dailyReply({...plan,next:null},'ur'),/complete/);
console.log('Daily question, partial and complete plan checks passed');
