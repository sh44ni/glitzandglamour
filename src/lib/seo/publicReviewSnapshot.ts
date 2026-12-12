import { publicData } from '../publicData';
import { EMPTY_REVIEW_SNAPSHOT,type ReviewSnapshot } from './reviewStatistics';
let lastGood:ReviewSnapshot|null=null;
export async function getReviewSnapshot(){try{const result=await publicData.reviewSnapshot();if(result.available)lastGood=result;return result.available?result:lastGood??result;}catch{return lastGood??EMPTY_REVIEW_SNAPSHOT;}}
