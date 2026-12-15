const $=id=>document.getElementById(id);
const KEY="smart_finance_v1";
let data=JSON.parse(localStorage.getItem(KEY)||"{\"transactions\":[],\"budget\":0}");
if(!Array.isArray(data.transactions))data={transactions:[],budget:0};
const money=n=>"৳"+Number(n).toLocaleString("en-BD",{minimumFractionDigits:2,maximumFractionDigits:2});
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const escapeHTML=s=>String(s).replace(/[&<>"\x27]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;", "\"":"&quot;","\x27":"&#39;"}[c]));
function totals(){let income=0,expense=0;data.transactions.forEach(t=>{if(t.type==="income")income+=t.amount;else expense+=t.amount});return{income,expense,balance:income-expense}}
function render(){const t=totals();$("balance").textContent=money(t.balance);$("income").textContent=money(t.income);$("expense").textContent=money(t.expense);$("budgetTotal").textContent=money(data.budget);$("transactionCount").textContent=data.transactions.length+" records";renderTransactions();renderChart(t);renderBudget(t)}
function renderTransactions(){const list=$("transactionList");if(!data.transactions.length){list.innerHTML=`<tr><td colspan="6" class="empty-state">No transactions yet. Add your first record.</td></tr>`;return}list.innerHTML=data.transactions.slice().reverse().map(t=>`<tr><td>${escapeHTML(t.description)}</td><td>${escapeHTML(t.category)}</td><td>${escapeHTML(t.date)}</td><td><span class="type-tag ${t.type}">${t.type}</span></td><td style="color:${t.type==="income"?"var(--green)":"var(--red)"}">${t.type==="income"?"+":"-"}${money(t.amount)}</td><td><button class="delete-btn" data-delete="${t.id}" aria-label="Delete transaction">×</button></td></tr>`).join("")}
function renderChart(t){const area=$("chartArea");if(!data.transactions.length){area.innerHTML=`<div class="empty-chart">Add transactions to see your activity chart.</div>`;return}const max=Math.max(t.income,t.expense,1);area.innerHTML=`<div class="chart-wrap"><div class="chart-area"><div class="chart-column"><div class="chart-bar income" style="height:${t.income/max*100}%"></div><div class="chart-bar expense" style="height:${t.expense/max*100}%"></div></div></div><div class="chart-label">Income: ${money(t.income)} &nbsp; Expenses: ${money(t.expense)}</div></div>`}
function renderBudget(t){const area=$("budgetArea");if(!data.budget){area.innerHTML=`<p class="empty-state">No budget set yet.</p>`;return}const percent=Math.min(100,t.expense/data.budget*100);area.innerHTML=`<div class="budget-item"><div class="budget-meta"><span>Monthly spending</span><span>${money(t.expense)} / ${money(data.budget)}</span></div><div class="progress"><span style="width:${percent}%"></span></div><p class="empty-state">${percent>=100?"Budget limit reached.":money(data.budget-t.expense)+" remaining"}</p></div>`}
function openModal(id){$(id).classList.add("show");$(id).setAttribute("aria-hidden","false")}
function closeModal(id){$(id).classList.remove("show");$(id).setAttribute("aria-hidden","true")}
$("addTransactionBtn").onclick=()=>{ $("date").value=new Date().toISOString().slice(0,10);openModal("transactionModal")};
$("closeModal").onclick=$("cancelModal").onclick=()=>closeModal("transactionModal");
$("transactionForm").onsubmit=e=>{e.preventDefault();const amount=Number($("amount").value);if(!Number.isFinite(amount)||amount<=0)return;data.transactions.push({id:Date.now(),description:$("description").value.trim(),amount,type:$("type").value,category:$("category").value,date:$("date").value});save();render();e.target.reset();closeModal("transactionModal")};
$("setBudgetBtn").onclick=()=>{ $("budgetAmount").value=data.budget||"";openModal("budgetModal")};
$("closeBudget").onclick=$("cancelBudget").onclick=()=>closeModal("budgetModal");
$("budgetForm").onsubmit=e=>{e.preventDefault();const amount=Number($("budgetAmount").value);if(!Number.isFinite(amount)||amount<=0)return;data.budget=amount;save();render();closeModal("budgetModal")};
$("transactionList").onclick=e=>{const btn=e.target.closest("[data-delete]");if(!btn)return;if(confirm("Delete this transaction?")){data.transactions=data.transactions.filter(t=>String(t.id)!==btn.dataset.delete);save();render()}};
$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
document.querySelectorAll(".nav-link").forEach(a=>a.onclick=()=>$("sidebar").classList.remove("open"));
$("themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("finance_theme",document.body.classList.contains("light")?"light":"dark")};
if(localStorage.getItem("finance_theme")==="light")document.body.classList.add("light");
render();
