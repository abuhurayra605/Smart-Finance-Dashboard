
const $=id=>document.getElementById(id);
const KEY="smart_finance_v1";
let data=JSON.parse(localStorage.getItem(KEY)||"{\"transactions\":[],\"budget\":0}");
if(!Array.isArray(data.transactions))data={transactions:[],budget:0};
const money=n=>"৳"+Number(n).toLocaleString("en-BD",{minimumFractionDigits:2,maximumFractionDigits:2});
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const escapeHTML=s=>String(s).replace(/[&<>"\x27]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","\x27":"&#39;"}[c]));
function totals(){let income=0,expense=0;data.transactions.forEach(t=>{if(t.type==="income")income+=Number(t.amount);else expense+=Number(t.amount)});return{income,expense,balance:income-expense}}
function render(){const t=totals();$("balance").textContent=money(t.balance);$("income").textContent=money(t.income);$("expense").textContent=money(t.expense);$("budgetTotal").textContent=money(data.budget);$("transactionCount").textContent=data.transactions.length+" records";renderTransactions();renderChart(t);renderBudget(t);renderAnalytics();renderCategories()}
function renderTransactions(){const list=$("transactionList");if(!data.transactions.length){list.innerHTML=`<tr><td colspan="6" class="empty-state">No transactions yet. Add your first record.</td></tr>`;return}list.innerHTML=data.transactions.slice().reverse().map(t=>`<tr><td>${escapeHTML(t.description)}</td><td>${escapeHTML(t.category)}</td><td>${escapeHTML(t.date)}</td><td><span class="type-tag ${t.type}">${t.type}</span></td><td>${t.type==="income"?"+":"-"}${money(t.amount)}</td><td><button class="delete-btn" data-delete="${t.id}">×</button></td></tr>`).join("")}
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
$("transactionList").onclick=e=>{const btn=e.target.closest("[data-delete]");if(!btn)return;if(confirm("Delete this transaction?")){data.transactions=data.transactions.filter(t=>String(t.id)!==btn.dataset.delete);save();render()}};
$("exportCSV").onclick=()=>{const rows=[["Description","Category","Date","Type","Amount"],...data.transactions.map(t=>[t.description,t.category,t.date,t.type,t.amount])];const csv="\uFEFF"+rows.map(r=>r.map(v=>"\""+String(v??"").replace(/"/g,"\"\"")+"\"").join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="smart-finance-report.csv";a.click();URL.revokeObjectURL(a.href)};
$("printReport").onclick=()=>window.print();
$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
document.querySelectorAll(".nav-link").forEach(a=>a.onclick=()=>$("sidebar").classList.remove("open"));
$("themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("finance_theme",document.body.classList.contains("light")?"light":"dark")};
if(localStorage.getItem("finance_theme")==="light")document.body.classList.add("light");
render();
