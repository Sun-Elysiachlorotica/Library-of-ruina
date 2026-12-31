import { pipeline,env } from '@huggingface/transformers';
import {readFileSync} from 'node:fs';
env.cacheDir=process.env.HOME+'/.cache/news-model';
const titles=JSON.parse(readFileSync(0,'utf8'));
const translate=await pipeline('translation','Xenova/opus-mt-en-zh',{dtype:'q8'});
const result=[];
for(const title of titles){
 const [r]=await translate(title,{max_new_tokens:90,num_beams:3});
 result.push(r.translation_text);
}
process.stdout.write(JSON.stringify(result));
