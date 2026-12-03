import {wallFinishes,floors,metals} from './cabin';
import {ceilingOptions} from './ceiling-designs';
// A conservative, reproducible subset: independent finish choices in a fixed
// solid-wall layout with no rear mirror. Matching rear/side finishes count once.
export const finishCombinationFactors=[
  {label:'side-wall finishes',count:wallFinishes.length},
  {label:'rear-wall finishes',count:wallFinishes.length},
  {label:'floor finishes',count:floors.length},
  {label:'ceiling designs',count:ceilingOptions.length},
  {label:'coordinated metal finishes',count:metals.length},
];
export const finishCombinationCount=finishCombinationFactors.reduce((total,f)=>total*f.count,1);
export const formattedFinishCombinations=finishCombinationCount.toLocaleString('en-US');
