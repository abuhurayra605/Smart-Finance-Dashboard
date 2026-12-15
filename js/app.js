
const $=id=>document.getElementById(id);
const KEY="smart_finance_v1";
let data=JSON.parse(localStorage.getItem(KEY)||"{\"transactions\":[],\"budget\":0}");
if(!Array.isArray(data.transactions))data={transactions:[],budget:0};
const money=n=>"৳"+Number(n).toLocaleString("en-BD",{minimumFractionDigits:2,maximumFractionDigits:2});
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const escapeHTML=s=>String(s).replace(/[&<>"\x27]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","\x27":"&#39;"}[c]));
function totals(){let income=0,expense=0;data.transactions.forEach(t=>{if(t.type==="income")income+=Number(t.amount);else expense+=Number(t.amount)});return{income,expense,balance:income-expense}}
function render(){const t=totals();$("balance").textContent=money(t.balance);$("income").textContent=money(t.income);$("expense").textContent=money(t.expense);$("budgetTotal").textContent=money(data.budget);$("transactionCount").textContent=data.transactions.length+" records";renderTransactions();renderChart(t);renderBudget(t);renderAnalytics();renderCategories();renderGoals()}
function renderTransactions(){
 const list=$("transactionList");
 const q=($("searchInput")?.value||"").toLowerCase();
 const type=$("filterType")?.value||"";
 const category=$("filterCategory")?.value||"";
 const month=$("filterMonth")?.value||"";
 const sort=$("sortOrder")?.value||"newest";
 let items=data.transactions.filter(t=>
 (!q||(t.description||"").toLowerCase().includes(q)||(t.category||"").toLowerCase().includes(q))&&
 (!type||t.type===type)&&(!category||t.category===category)&&
 (!month||(t.date||"").startsWith(month)));
 items.sort((a,b)=>sort==="oldest"?a.date.localeCompare(b.date):sort==="high"?b.amount-a.amount:sort==="low"?a.amount-b.amount:b.date.localeCompare(a.date));
 $("transactionCount").textContent=items.length+" records";
 if(!items.length){list.innerHTML='<tr><td colspan="6" class="empty-state">No matching transactions.</td></tr>';return}
 list.innerHTML=items.map(t=>`<tr><td>${escapeHTML(t.description)}</td><td>${escapeHTML(t.category||"Other")}</td><td>${escapeHTML(t.date)}</td><td><span class="type-tag ${t.type}">${t.type}</span></td><td>${t.type==="income"?"+":"-"}${money(t.amount)}</td><td><button class="edit-btn" data-edit="${t.id}">Edit</button> <button class="delete-btn" data-delete="${t.id}">×</button></td></tr>`).join("");
}
function renderChart(t){const area=$("chartArea");if(!data.transactions.length){area.innerHTML=`<div class="empty-chart">Add transactions to see your activity chart.</div>`;return}const max=Math.max(t.income,t.expense,1);area.innerHTML=`<div class="chart-wrap"><div class="chart-area"><div class="chart-column"><div class="chart-bar income" style="height:${t.income/max*100}%"></div><div class="chart-bar expense" style="height:${t.expense/max*100}%"></div></div></div><div class="chart-label">Income: ${money(t.income)} | Expenses: ${money(t.expense)}</div></div>`}
function renderBudget(t){const area=$("budgetArea");if(!data.budget){area.innerHTML=`<p class="empty-state">No budget set yet.</p>`;return}const percent=Math.min(100,t.expense/data.budget*100);area.innerHTML=`<div class="budget-item"><div class="budget-meta"><span>Monthly spending</span><span>${money(t.expense)} / ${money(data.budget)}</span></div><div class="progress"><span style="width:${percent}%"></span></div><p class="empty-state">${percent>=100?"Budget limit reached.":money(data.budget-t.expense)+" remaining"}</p></div>`}
function renderCategories(){
 const host=$("categoryDetails");
 if(!host)return;
 const groups={};
 data.transactions.filter(t=>t.type==="expense").forEach(t=>{
  const name=t.category||"Other";
  groups[name]=(groups[name]||0)+(Number(t.amount)||0);
 });
 const entries=Object.entries(groups).sort((a,b)=>b[1]-a[1]);
 const total=entries.reduce((sum,item)=>sum+item[1],0);
 host.innerHTML=entries.length?entries.map(([name,value])=>{
  const percent=total?value/total*100:0;
  return `<div class="category-item"><div class="category-info"><strong>${escapeHTML(name)}</strong><span>${money(value)} · ${percent.toFixed(1)}%</span></div><div class="category-track"><div class="category-fill" style="width:${percent}%"></div></div></div>`;
 }).join(""):"No expense data yet.";
}
function renderAnalytics(){const host=$("analyticsDetails");if(!host)return;const months={};data.transactions.forEach(t=>{const key=(t.date||"").slice(0,7)||"Unknown";if(!months[key])months[key]={income:0,expense:0};months[key][t.type==="income"?"income":"expense"]+=Number(t.amount)||0});const rows=Object.entries(months).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,6);host.innerHTML=rows.length?rows.map(([m,v])=>`<div class="analytics-row"><span>${escapeHTML(m)}<br>Income: ${money(v.income)} | Expense: ${money(v.expense)}</span><strong>${money(v.income-v.expense)}</strong></div>`).join(""):"No transactions available for analytics."}
function openModal(id){$(id).classList.add("show");$(id).setAttribute("aria-hidden","false")}
function closeModal(id){$(id).classList.remove("show");$(id).setAttribute("aria-hidden","true")}
$("addTransactionBtn").onclick=()=>{$("date").value=new Date().toISOString().slice(0,10);openModal("transactionModal")};
$("closeModal").onclick=$("cancelModal").onclick=()=>closeModal("transactionModal");
$("transactionForm").onsubmit=e=>{e.preventDefault();const amount=Number($("amount").value);if(!Number.isFinite(amount)||amount<=0)return;data.transactions.push({id:Date.now(),description:$("description").value.trim(),amount,type:$("type").value,category:$("category").value,date:$("date").value});save();render();e.target.reset();closeModal("transactionModal")};
$("setBudgetBtn").onclick=()=>{$("budgetAmount").value=data.budget||"";openModal("budgetModal")};
$("closeBudget").onclick=$("cancelBudget").onclick=()=>closeModal("budgetModal");
$("budgetForm").onsubmit=e=>{e.preventDefault();const amount=Number($("budgetAmount").value);if(!Number.isFinite(amount)||amount<=0)return;data.budget=amount;save();render();e.target.reset();closeModal("budgetModal")};
$("transactionList").onclick=e=>{
 const del=e.target.closest("[data-delete]");
 const edit=e.target.closest("[data-edit]");
 if(del&&confirm("Delete this transaction?")){data.transactions=data.transactions.filter(t=>String(t.id)!==del.dataset.delete);save();render()}
 if(edit){
  const t=data.transactions.find(x=>String(x.id)===edit.dataset.edit);
  if(!t)return;
  const description=prompt("Description",t.description);
  if(description===null)return;
  const amount=Number(prompt("Amount",t.amount));
  if(!Number.isFinite(amount)||amount<=0)return alert("Invalid amount");
  t.description=description.trim();t.amount=amount;save();render();
 }
};
$("exportCSV").onclick=()=>{const rows=[["Description","Category","Date","Type","Amount"],...data.transactions.map(t=>[t.description,t.category,t.date,t.type,t.amount])];const csv="\uFEFF"+rows.map(r=>r.map(v=>"\""+String(v??"").replace(/"/g,"\"\"")+"\"").join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="smart-finance-report.csv";a.click();URL.revokeObjectURL(a.href)};
$("printReport").onclick=()=>window.print();
["searchInput","filterType","filterCategory","filterMonth","sortOrder"].forEach(id=>$(id)?.addEventListener("input",renderTransactions));
$("exportJSON").onclick=()=>{
 const a=document.createElement("a"),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
 a.href=url;a.download="smart-finance-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$("importJSON").onclick=()=>$("importFile").click();
$("importFile").onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const d=JSON.parse(await file.text());
  if(!d||!Array.isArray(d.transactions)||!d.transactions.every(t=>t&&Number.isFinite(Number(t.amount))&&["income","expense"].includes(t.type)))throw Error();
  if(!confirm("Replace current dashboard data with imported data?"))return;
  data={...d,transactions:d.transactions,goals:Array.isArray(d.goals)?d.goals:[],budget:Number(d.budget)||0};
  save();render();alert("Data restored.");
 }catch{alert("Invalid backup file.");}
 e.target.value="";
};
function renderGoals(){
 const host=$("goalsList");if(!host)return;
 host.innerHTML=data.goals.length?data.goals.map(g=>{
  const pct=Math.min(100,g.target?g.saved/g.target*100:0);
  return `<div class="goal-item"><div class="category-info"><strong>${escapeHTML(g.name)}</strong><span>${money(g.saved)} / ${money(g.target)}</span></div><div class="progress"><span style="width:${pct}%"></span></div><small>${pct.toFixed(1)}% complete</small></div>`;
 }).join(""):'<p class="empty-state">No savings goals yet.</p>';
}
$("addGoalBtn").onclick=()=>openModal("goalModal");
$("closeGoal").onclick=$("cancelGoal").onclick=()=>closeModal("goalModal");
$("goalForm").onsubmit=e=>{
 e.preventDefault();
 const target=Number($("goalTarget").value),saved=Number($("goalSaved").value);
 if(!Number.isFinite(target)||target<=0||!Number.isFinite(saved)||saved<0)return;
 data.goals.push({id:Date.now(),name:$("goalName").value.trim(),target,saved});
 save();render();e.target.reset();closeModal("goalModal");
};

$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
document.querySelectorAll(".nav-link").forEach(a=>a.onclick=()=>$("sidebar").classList.remove("open"));
$("themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("finance_theme",document.body.classList.contains("light")?"light":"dark")};
if(localStorage.getItem("finance_theme")==="light")document.body.classList.add("light");
render();
