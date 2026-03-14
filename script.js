/* =========================
DATA STORAGE
=========================*/

let data = JSON.parse(localStorage.getItem("dmData")) || {
attempts:0,
solved:0,
mistakes:0,
xp:0,
markerStats:{}
};

function saveData(){
localStorage.setItem("dmData",JSON.stringify(data));
}

/* =========================
QUESTION BANK (160)
=========================*/

let questionBank = [];

const markers = [
"however","therefore","moreover","nevertheless",
"although","consequently","meanwhile","otherwise",
"instead","furthermore"
];

const sentences = [
"She studied very hard; ____ she passed the exam.",
"He was tired; ____ he continued working.",
"The road was blocked; ____ we took another route.",
"I wanted to buy the phone; ____ it was too expensive.",
"He is intelligent; ____ he is humble.",
"The project was delayed; ____ the client was informed.",
"The weather was terrible; ____ the match continued.",
"He did not prepare well; ____ he failed the test.",
"She likes classical music; ____ her brother prefers rock.",
"He didn't like coffee; ____ he ordered tea.",
"The train was late; ____ we arrived late.",
"She was tired; ____ she finished the work.",
"He forgot the password; ____ he couldn't log in.",
"The movie was boring; ____ the acting was good.",
"The shop was closed; ____ we returned home.",
"She loves reading; ____ she writes stories.",
"The road was slippery; ____ drivers slowed down.",
"He studied medicine; ____ his brother studied law.",
"The team practiced hard; ____ they won the match.",
"She wanted to travel; ____ she saved money."
];

/* Create 160 manual-style questions */

for(let i=0;i<160;i++){

let marker = markers[i % markers.length];
let sentence = sentences[i % sentences.length];

let options = [...markers]
.sort(()=>Math.random()-0.5)
.slice(0,4);

if(!options.includes(marker)){
options[0]=marker;
}

questionBank.push({
question: sentence,
options: options.sort(()=>Math.random()-0.5),
answer: marker,
marker: marker,
explanation: `"${marker}" logically connects the sentence.`
});

}

/* =========================
QUIZ ENGINE
=========================*/

let quiz=[];
let index=0;
let score=0;

function generateQuiz(set){

let start=(set-1)*10;
let end=start+10;

return questionBank.slice(start,end);

}

/* =========================
START QUIZ
=========================*/

function startQuiz(set){

quiz=generateQuiz(set);

index=0;
score=0;

switchTab("quiz");

loadQuestion();
startTimer();

}

/* =========================
LOAD QUESTION
=========================*/

function loadQuestion(){

if(index>=quiz.length){
endQuiz();
return;
}

let q=quiz[index];

document.getElementById("questionCounter").innerText=`Question ${index+1}/10`;

document.getElementById("questionText").innerText=q.question;

let html="";

q.options.forEach(o=>{
html+=`<button onclick="answer('${o}')">${o}</button>`;
});

document.getElementById("options").innerHTML=html;

}

/* =========================
ANSWER
=========================*/

function answer(opt){

let q=quiz[index];

if(q.answer===opt){
score++;
data.xp+=10;
}else{
data.mistakes++;
data.markerStats[q.marker]=(data.markerStats[q.marker]||0)+1;
}

data.solved++;

index++;

loadQuestion();

}

/* =========================
TIMER
=========================*/

let time=300;
let timer;

function startTimer(){

time=300;

timer=setInterval(()=>{

time--;

let m=Math.floor(time/60);
let s=time%60;

document.getElementById("timer").innerText=
`${m}:${s<10?"0":""}${s}`;

if(time<=0){
clearInterval(timer);
endQuiz();
}

},1000);

}

/* =========================
RESULT
=========================*/

function endQuiz(){

clearInterval(timer);

data.attempts++;

saveData();

switchTab("result");

document.getElementById("scoreText").innerText=`Score ${score}/10`;

document.getElementById("accuracyText").innerText=
`Accuracy ${Math.round(score/10*100)}%`;

updateDashboard();

}

/* =========================
DASHBOARD
=========================*/

function updateDashboard(){

document.getElementById("attempts").innerText=data.attempts;
document.getElementById("solved").innerText=data.solved;
document.getElementById("mistakes").innerText=data.mistakes;

let acc=data.solved?Math.round((data.solved-data.mistakes)/data.solved*100):0;

document.getElementById("accuracy").innerText=acc+"%";
document.getElementById("xp").innerText=data.xp;

let level=Math.floor(data.xp/100)+1;

document.getElementById("level").innerText=level;

/* Stats tab */

document.getElementById("stat_attempts").innerText=data.attempts;
document.getElementById("stat_solved").innerText=data.solved;
document.getElementById("stat_mistakes").innerText=data.mistakes;
document.getElementById("stat_accuracy").innerText=acc+"%";
document.getElementById("stat_xp").innerText=data.xp;
document.getElementById("stat_level").innerText=level;

/* Weak markers */

let arr=Object.entries(data.markerStats)
.sort((a,b)=>b[1]-a[1])
.slice(0,5);

let html="";

arr.forEach(a=>{
html+=`<li>${a[0]} — ${a[1]}</li>`;
});

document.getElementById("weakMarkers").innerHTML=html;

}

/* =========================
RENDER SETS
=========================*/

function renderSets(){

let html="";

for(let i=1;i<=16;i++){

html+=`
<div class="set-card" onclick="startQuiz(${i})">
<h3>Set ${i}</h3>
</div>
`;

}

document.getElementById("setGrid").innerHTML=html;

}

/* =========================
RESET
=========================*/

function resetProgress(){

if(!confirm("Reset progress?")) return;

localStorage.removeItem("dmData");

location.reload();

}

/* =========================
TAB SYSTEM
=========================*/

function switchTab(tab){

location.hash=tab;

document.querySelectorAll(".tab").forEach(t=>{
t.classList.remove("active");
});

document.getElementById(tab).classList.add("active");

}

window.addEventListener("load",()=>{

let hash=location.hash.replace("#","");

if(!hash) hash="home";

switchTab(hash);

});

/* =========================
INIT
=========================*/

renderSets();
updateDashboard();