const hosts=[
['edge-a','Production gateway','4.9.1','Internet-facing','p1','4.9.2','Public admin exposure needs mitigation now; stay on the 4.9 branch.'],
['edge-b','Production gateway · paired with edge-a','4.9.0','Internet-facing','p1','4.9.2','Public admin exposure needs mitigation now; patch separately from edge-a.'],
['ops-a','Production operations','4.8.3','Management network only','p2','4.8.5','Enabled on a restricted network still needs patching on the 4.8 branch.'],
['stage-a','Staging gateway','4.9.1','Management network only','stage','4.9.2','Use staging to validate the fix before patching production.'],
['archive-a','Internal archive','4.8.4','Disabled','p3','4.8.5','The feature is disabled, but patch the affected 4.8 build before re-enabling.'],
['edge-c','Production gateway','4.9.2','Management network only','none','keep','4.9.2 is already fixed; verify the installed build.']];
const actions=[['p1','P1 · Exposed production'],['p2','P2 · Restricted production'],['p3','P3 · Schedule patch'],['stage','Test rollout · Staging'],['none','Already fixed']];
const builds=[['4.8.5','4.8.5'],['4.9.2','4.9.2'],['keep','Keep current build']];
const opts=(items)=>'<option value="">Choose…</option>'+items.map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('');
const $=(id)=>document.getElementById(id);
$('hosts').innerHTML=hosts.map(([name,role,build,exposure],i)=>'<div class="row"><div class="host"><code>'+name+'.example</code><small>'+role+' · '+build+'<br>Remote Admin: '+exposure+'</small></div><label><span>Action</span><select aria-label="Action for '+name+'" id="a'+i+'" required>'+opts(actions)+'</select></label><label><span>Target build</span><select aria-label="Target build for '+name+'" id="b'+i+'" required>'+opts(builds)+'</select></label><p class="feedback" id="f'+i+'"></p></div>').join('');
const progress=()=>{$('progress').textContent=hosts.filter((_,i)=>$('a'+i).value&&$('b'+i).value).length+' / 6 hosts ready';};
const clear=()=>{$('status').textContent='';hosts.forEach((_,i)=>{$('f'+i).textContent='';});};
$('lab').addEventListener('change',()=>{clear();progress();});
$('lab').addEventListener('reset',()=>{clear();setTimeout(progress);});
$('lab').addEventListener('submit',event=>{
event.preventDefault();let score=0;
hosts.forEach((host,i)=>{const a=$('a'+i).value===host[4],b=$('b'+i).value===host[5],f=$('f'+i);if(a&&b)score++;f.className='feedback '+(a&&b?'good':'retry');
f.textContent=(a&&b?'Correct. ':!a&&!b?'Review action and build. ':!a?'Review priority. ':'Review the release branch. ')+host[6];});
const plan=new FormData($('lab')).get('plan')==='b';
$('status').textContent=score+'/6 hosts correct · '+(plan?'Safe rollout selected.':'Try the rollout again: mitigate exposure, test on staging, and preserve failover.')+(score===6&&plan?' Exercise complete.':'');
$('status').className=score===6&&plan?'good':'retry';$('status').focus();
});
