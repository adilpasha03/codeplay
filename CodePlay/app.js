/* ===============================
   CodePlay — Heavy Front-End (Vertical + Scroll Wrapper)
   - Monaco editor (VS Dark+)
   - Smooth scroll from buttons
   - HTML+CSS combined (live iframe)
   - Python (Pyodide) in-browser
   - Java / C / C++ / C# via Netlify Function -> JDoodle
   =============================== */

/* Year in footer */
document.getElementById('year').textContent = new Date().getFullYear();

/* Smooth scroll to a card inside the wrapper */
const wrapper = document.getElementById('cardsWrapper');
document.querySelectorAll('.chip[data-target]').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const card = document.getElementById('card-' + btn.dataset.target);
    if (!card) return;
    const top = card.offsetTop - 10;
    wrapper.scrollTo({ top, behavior:'smooth' });
    card.classList.remove('bounce'); void card.offsetWidth; card.classList.add('bounce');
    setTimeout(()=>card.classList.remove('bounce'), 500);
  });
});


/* Monaco loader + editor creation */
require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' } });
const editors = {};
function createEditor(hostId, language, value = '') {
  return new Promise(resolve=>{
    require(['vs/editor/editor.main'], ()=>{
      const ed = monaco.editor.create(document.getElementById(hostId), {
        value,
        language,
        theme: 'vs-dark',
        fontSize: 14,
        fontFamily: 'Cascadia Code, Fira Code, Consolas, monospace',
        minimap: { enabled: false },
        automaticLayout: true
      });
      resolve(ed);
    });
  });
}

/* 10 examples per language */
const EX = {
  python: [
    {name:'Hello & Sum', code:`print("Hello, Python!")\na,b=12,30\nprint("Sum:", a+b)`},
    {name:'Factorial', code:`def fact(n): return 1 if n<2 else n*fact(n-1)\nprint("5! =", fact(5))`},
    {name:'Fibonacci', code:`def fib(n):\n  a,b=0,1\n  for _ in range(n): a,b=b,a+b\n  return a\nprint([fib(i) for i in range(10)])`},
    {name:'List Comprehension', code:`squares=[x*x for x in range(10)]\nprint(squares)`},
    {name:'Dict & Loop', code:`d={"a":1,"b":2}\nfor k,v in d.items(): print(k,v)`},
    {name:'String Ops', code:`s="CodePlay"\nprint(s.upper(), s[::-1])`},
    {name:'Prime Check', code:`def prime(n):\n  if n<2:return False\n  i=2\n  while i*i<=n:\n    if n%i==0:return False\n    i+=1\n  return True\nprint([x for x in range(2,30) if prime(x)])`},
    {name:'File (virtual)', code:`open("demo.txt","w").write("hello")\nprint(open("demo.txt").read())`},
    {name:'Exception', code:`try:\n  1/0\nexcept Exception as e:\n  print("Caught:",e)`},
    {name:'Class', code:`class Person:\n  def __init__(self,n): self.n=n\n  def hi(self): print("Hi",self.n)\nPerson("Ada").hi()`}
  ],
  html: [
    {name:'Basic Page', code:`<!doctype html><html><body><h1>Hello, HTML!</h1><p>This is a page.</p></body></html>`},
    {name:'List & Links', code:`<!doctype html><html><body><ul><li><a href="#">Item 1</a></li><li><a href="#">Item 2</a></li></ul></body></html>`},
    {name:'Table', code:`<!doctype html><html><body><table border="1" cellpadding="6"><tr><th>#</th><th>Name</th></tr><tr><td>1</td><td>Ada</td></tr><tr><td>2</td><td>Linus</td></tr></table></body></html>`},
    {name:'Form', code:`<!doctype html><html><body><h2>Signup</h2><form><label>Name <input/></label><button>Submit</button></form></body></html>`},
    {name:'Image', code:`<!doctype html><html><body><img alt="demo" src="https://picsum.photos/320/160"/></body></html>`},
    {name:'Card Layout (HTML+CSS)', code:`<!doctype html><html><head><style>
body{font-family:system-ui;background:#111;color:#222;margin:0;padding:20px}
.card{background:#fff;border:1px solid #ddd;border-radius:10px;padding:16px;margin:20px 0}
</style></head><body><div class="card"><h3>Card</h3><p>Reusable UI</p></div></body></html>`},
    {name:'Grid (HTML+CSS)', code:`<!doctype html><html><head><style>
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:10px}
.g>div{background:#ddd;padding:10px;border-radius:8px}
</style></head><body><div class="g"><div>1</div><div>2</div><div>3</div></div></body></html>`},
    {name:'Buttons (HTML+CSS)', code:`<!doctype html><html><head><style>
.b{padding:8px 12px;border-radius:8px;border:1px solid #333;background:#222;color:#eee}
.b:hover{transform:translateY(-1px)}
</style></head><body><button class="b">Button</button></body></html>`},
    {name:'Semantic + CSS', code:`<!doctype html><html><head><style>
header,footer{background:#222;color:#eee;padding:10px}
main{padding:10px}
</style></head><body><header>Header</header><main>Main</main><footer>Footer</footer></body></html>`},
    {name:'Counter (HTML+JS+CSS)', code:`<!doctype html><html><head><style>
#btn{padding:8px 12px;border-radius:8px;border:1px solid #333;background:#222;color:#eee}
</style></head><body><h2>Click count</h2><button id="btn">0</button>
<script>let n=0;btn.onclick=()=>{btn.textContent=++n};</script></body></html>`}
  ],
  c: [
    {name:'Hello + Sum', code:`#include <stdio.h>\nint main(){ printf("Hello, C!\\n"); int a=12,b=30; printf("Sum: %d\\n", a+b); return 0; }`},
    {name:'Factorial', code:`#include <stdio.h>\nint fact(int n){ return n<2?1:n*fact(n-1);} int main(){ printf("5! = %d\\n", fact(5)); }`},
    {name:'Fibonacci', code:`#include <stdio.h>\nint fib(int n){int a=0,b=1;for(int i=0;i<n;i++){int t=a;a=b;b=t+b;}return a;} int main(){ for(int i=0;i<10;i++) printf("%d ", fib(i)); }`},
    {name:'Array Loop', code:`#include <stdio.h>\nint main(){ int a[3]={1,2,3}; for(int i=0;i<3;i++) printf("%d\\n",a[i]);}`},
    {name:'Strings', code:`#include <stdio.h>\n#include <string.h>\nint main(){ char s[]="CodePlay"; printf("%s %lu\\n", s, strlen(s)); }`},
    {name:'Prime', code:`#include <stdio.h>\nint p(int n){ if(n<2)return 0; for(int i=2;i*i<=n;i++) if(n%i==0) return 0; return 1;} int main(){ for(int i=2;i<30;i++) if(p(i)) printf("%d ",i); }`},
    {name:'Pointers', code:`#include <stdio.h>\nint main(){ int x=5,*p=&x; printf("%d %d\\n",x,*p); }`},
    {name:'Struct', code:`#include <stdio.h>\ntypedef struct{int x;int y;}Pt; int main(){ Pt p={2,3}; printf("%d,%d\\n",p.x,p.y);} `},
    {name:'If/Else', code:`#include <stdio.h>\nint main(){ int a=10; if(a>5) printf("big\\n"); else printf("small\\n"); }`},
    {name:'While', code:`#include <stdio.h>\nint main(){ int i=0; while(i<5){ printf("%d\\n",i++);} }`}
  ],
  cpp: [
    {name:'Hello + Sum', code:`#include <bits/stdc++.h>\nusing namespace std; int main(){ cout<<"Hello, C++!\\n"; int a=12,b=30; cout<<"Sum: "<<a+b<<"\\n"; }`},
    {name:'Factorial', code:`#include <bits/stdc++.h>\nusing namespace std; int fact(int n){ return n<2?1:n*fact(n-1);} int main(){ cout<<"5! = "<<fact(5)<<"\\n"; }`},
    {name:'Vector', code:`#include <bits/stdc++.h>\nusing namespace std; int main(){ vector<int> v={1,2,3}; for(int x:v) cout<<x<<"\\n"; }`},
    {name:'String', code:`#include <bits/stdc++.h>\nusing namespace std; int main(){ string s="CodePlay"; transform(s.begin(),s.end(),s.begin(),::toupper); cout<<s; }`},
    {name:'Map', code:`#include <bits/stdc++.h>\nusing namespace std; int main(){ map<string,int> m{{"a",1},{"b",2}}; for(auto &p:m) cout<<p.first<<":"<<p.second<<"\\n"; }`},
    {name:'Prime', code:`#include <bits/stdc++.h>\nusing namespace std; bool p(int n){ if(n<2) return false; for(int i=2;i*i<=n;i++) if(n%i==0) return false; return true;} int main(){ for(int i=2;i<30;i++) if(p(i)) cout<<i<<" "; }`},
    {name:'Class', code:`#include <bits/stdc++.h>\nusing namespace std; struct G{string n; G(string s):n(s){} void hi(){cout<<"Hi "<<n;}}; int main(){ G g("Ada"); g.hi(); }`},
    {name:'STL sort', code:`#include <bits/stdc++.h>\nusing namespace std; int main(){ vector<int> v={5,3,8,1}; sort(v.begin(),v.end()); for(int x:v) cout<<x<<" "; }`},
    {name:'Lambda', code:`#include <bits/stdc++.h>\nusing namespace std; int main(){ auto add=[](int a,int b){return a+b;}; cout<<add(2,3); }`},
    {name:'I/O note', code:`#include <bits/stdc++.h>\nusing namespace std; int main(){ cout<<"Only stdout is captured."; }`}
  ],
  java: [
    {name:'Hello + Sum', code:`public class Main{ public static void main(String[] args){ System.out.println("Hello, Java!"); int a=12,b=30; System.out.println("Sum: "+(a+b)); } }`},
    {name:'Factorial', code:`public class Main{ public static int fact(int n){ return n<2?1:n*fact(n-1);} public static void main(String[] a){ System.out.println("5! = "+fact(5)); } }`},
    {name:'Fibonacci', code:`public class Main{ public static int fib(int n){int a=0,b=1;for(int i=0;i<n;i++){int t=a;a=b;b=t+b;}return a;} public static void main(String[] a){ for(int i=0;i<10;i++) System.out.print(fib(i)+" "); } }`},
    {name:'Arrays', code:`public class Main{ public static void main(String[] a){ int[] arr={1,2,3}; for(int x:arr) System.out.println(x); } }`},
    {name:'Strings', code:`public class Main{ public static void main(String[] a){ String s="CodePlay"; System.out.println(s.toUpperCase()); } }`},
    {name:'Prime', code:`public class Main{ public static boolean p(int n){ if(n<2)return false; for(int i=2;i*i<=n;i++) if(n%i==0)return false; return true;} public static void main(String[] a){ for(int i=2;i<30;i++) if(p(i)) System.out.print(i+" "); } }`},
    {name:'Class & Method', code:`public class Greeter{ String name; Greeter(String n){name=n;} void hi(){ System.out.println("Hi "+name);} } class Main{ public static void main(String[] a){ new Greeter("Ada").hi(); } }`},
    {name:'Try/Catch', code:`public class Main{ public static void main(String[] a){ try{ int x=1/0; }catch(Exception e){ System.out.println("Caught: "+e); } } }`},
    {name:'Loops', code:`public class Main{ public static void main(String[] a){ for(int i=0;i<5;i++) System.out.println(i); } }`},
    {name:'Scanner (note)', code:`public class Main{ public static void main(String[] a){ System.out.println("Stdin not used in this demo."); } }`}
  ],
  csharp: [
    {name:'Hello + Sum', code:`using System; class Program{ static void Main(){ Console.WriteLine("Hello, C#!"); int a=12,b=30; Console.WriteLine("Sum: "+(a+b)); } }`},
    {name:'Factorial', code:`using System; class Program{ static int Fact(int n)=> n<2?1:n*Fact(n-1); static void Main(){ Console.WriteLine("5! = "+Fact(5)); } }`},
    {name:'Fibonacci', code:`using System; class Program{ static int Fib(int n){int a=0,b=1;for(int i=0;i<n;i++){int t=a;a=b;b=t+b;}return a;} static void Main(){ for(int i=0;i<10;i++) Console.Write(Fib(i)+" "); } }`},
    {name:'Array Loop', code:`using System; class Program{ static void Main(){ int[] a={1,2,3}; foreach(var x in a) Console.WriteLine(x); } }`},
    {name:'String Ops', code:`using System; class Program{ static void Main(){ var s="CodePlay"; Console.WriteLine(s.ToUpper()); } }`},
    {name:'List & LINQ', code:`using System; using System.Linq; class Program{ static void Main(){ var l = new[]{1,2,3,4}.Where(x=>x%2==0); foreach(var x in l) Console.WriteLine(x); } }`},
    {name:'Try/Catch', code:`using System; class Program{ static void Main(){ try{ int x=1/0; } catch(Exception e){ Console.WriteLine("Caught: "+e.Message); } } }`},
    {name:'Class', code:`using System; class Greeter{ string n; public Greeter(string s){n=s;} public void Hi(){ Console.WriteLine("Hi "+n);} } class Program{ static void Main(){ new Greeter("Ada").Hi(); } }`},
    {name:'If/Else', code:`using System; class Program{ static void Main(){ int a=10; Console.WriteLine(a>5?"big":"small"); } }`},
    {name:'Loop', code:`using System; class Program{ static void Main(){ for(int i=0;i<5;i++) Console.WriteLine(i); } }`}
  ]
};

/* Create Monaco editors and wire selects/reset/run */
(async function initEditors(){
  await Promise.all([
    createEditor('editor-python','python'),
    createEditor('editor-html','html'),
    createEditor('editor-c','c'),
    createEditor('editor-cpp','cpp'),
    createEditor('editor-java','java'),
    createEditor('editor-csharp','csharp')
  ]).then(([ePY,eHTML,eC,eCPP,eJAVA,eCS])=>{
    editors['python']=ePY; editors['html']=eHTML; editors['c']=eC; editors['cpp']=eCPP; editors['java']=eJAVA; editors['csharp']=eCS;
  });

  // Populate selects, set defaults, hook Reset buttons
  Object.keys(EX).forEach(lang=>{
    const sel = document.querySelector(`select[data-lang="${lang}"]`);
    if (!sel) return;
    sel.innerHTML = '';
    EX[lang].forEach((ex,i)=>{
      const opt = document.createElement('option');
      opt.value = i; opt.textContent = `${i+1}. ${ex.name}`;
      sel.appendChild(opt);
    });
    editors[lang].setValue(EX[lang][0].code);

    sel.addEventListener('change', ()=> editors[lang].setValue(EX[lang][sel.value].code));

    document.querySelector(`.reset-btn[data-reset="${lang}"]`).addEventListener('click', ()=>{
      editors[lang].setValue('');
      const out = document.getElementById(`out-${lang}`);
      if (out) {
        if (out.tagName === 'IFRAME') out.srcdoc = '';
        else { out.textContent = ''; out.classList.remove('error'); }
      }
      const st = document.getElementById(`status-${lang}`);
      if (st) st.textContent = 'Cleared. Type your own code and Run.';
    });
  });

  // Run buttons
  q('.run-btn[data-run="python"]').onclick = runPython;
  q('.run-btn[data-run="html"]').onclick   = runHTML;
  q('.run-btn[data-run="c"]').onclick      = () => runViaJDoodle('c');
  q('.run-btn[data-run="cpp"]').onclick    = () => runViaJDoodle('cpp');
  q('.run-btn[data-run="java"]').onclick   = () => runViaJDoodle('java');
  q('.run-btn[data-run="csharp"]').onclick = () => runViaJDoodle('csharp');

  // Mobile: adjust editor height when keyboard shown
  window.addEventListener('resize', ()=>{
    const h = window.innerHeight;
    dqa('.editor').forEach(el=>{
      if (h < 520) el.style.height = '260px';
      else el.style.height = '';
    });
  });
})();

function q(s){return document.querySelector(s)}
function dqa(s){return document.querySelectorAll(s)}

/* ---------- HTML live preview (HTML + CSS embedded) ---------- */
function runHTML(){
  const code = editors['html'].getValue();
  const frame = document.getElementById('out-html');
  const st = document.getElementById('status-html');
  st.textContent = 'Rendering...';
  frame.srcdoc = code;   // white bg via CSS
  st.textContent = 'Rendered.';
}

/* ---------- Python (Pyodide, in-browser) ---------- */
let pyReady=false, pyodide=null, pyLoading=false;
async function ensurePy(){
  if(pyReady||pyLoading) return;
  pyLoading = true;
  q('#status-python').textContent = 'Loading Python...';
  try{
    pyodide = await loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/' });
    pyReady = true;
    q('#status-python').textContent = 'Python ready.';
  }catch(e){
    q('#status-python').textContent = 'Failed to load Python.';
  }
}
async function runPython(){
  await ensurePy();
  const out = q('#out-python');
  const st = q('#status-python');
  out.classList.remove('error'); out.textContent = '';
  if(!pyReady){ out.classList.add('error'); out.textContent='Python runtime unavailable.'; return; }
  try{
    let buffer = '';
    pyodide.setStdout({ batched: t=> buffer += t });
    pyodide.setStderr({ batched: t=> { buffer += t; } });
    await pyodide.runPythonAsync(editors['python'].getValue());
    out.textContent = buffer || '(Program finished)';
    st.textContent = 'Executed.';
  }catch(e){
    out.classList.add('error'); out.textContent = String(e);
    st.textContent = 'Error.';
  }
}

/* ---------- JDoodle via Netlify Function (Java / C / C++ / C#) ---------- */

/* Map our UI languages to JDoodle language keys & versionIndex. */
const JD_LANG = {
  c:      { language: 'c',      versionIndex: '5' },
  cpp:    { language: 'cpp17',  versionIndex: '0' },
  java:   { language: 'java',   versionIndex: '4' },
  csharp: { language: 'csharp', versionIndex: '4' }
};

/* POST to Netlify Function with timeout and clear error messages */
async function callRunCodeAPI({ script, language, versionIndex }, timeoutMs = 25000){
  const ctrl = new AbortController();
  const t = setTimeout(()=>ctrl.abort(), timeoutMs);

  try{
    const res = await fetch('/.netlify/functions/runcode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ script, language, versionIndex }),
      signal: ctrl.signal
    });

    if (!res.ok) {
      const text = await res.text().catch(()=> '');
      throw new Error(`API error (${res.status}): ${text || res.statusText}`);
    }
    return await res.json();
  } catch (e) {
    if (e.name === 'AbortError') {
      throw new Error('Request timed out. Try again or simplify your code.');
    }
    if (String(e).includes('Failed to fetch')) {
      throw new Error('Failed to reach backend. If running locally, use "netlify dev". If hosted, ensure Functions are enabled.');
    }
    throw e;
  } finally {
    clearTimeout(t);
  }
}

/* Generic runner for JDoodle-backed languages */
async function runViaJDoodle(lang){
  const conf = JD_LANG[lang];
  const st = q(`#status-${lang}`);
  const out = q(`#out-${lang}`);

  out.classList.remove('error'); out.textContent = '';
  st.textContent = 'Sending code to backend...';

  try{
    const script = editors[lang].getValue();
    if (!script.trim()) {
      st.textContent = 'No code to run.';
      out.textContent = '(Editor is empty)';
      return;
    }

    const result = await callRunCodeAPI({
      script,
      language: conf.language,
      versionIndex: conf.versionIndex
    });

    let text = '';
    if (result.output) text += result.output;
    if (!text.trim()) text = '(Program finished)';
    if (result.error && result.error.trim()) {
      out.classList.add('error');
      text += `\n\n[JDoodle Error] ${result.error}`;
    }
    out.textContent = text;
    st.textContent = 'Executed.';
  }catch(e){
    out.classList.add('error');
    out.textContent = String(e.message || e);
    st.textContent = 'Error.';
  }
}

//background animation 
(() => {
  const canvas = document.getElementById('bg-orbs');
  const ctx = canvas.getContext('2d', { alpha: true });
  let orbs = [], w = 0, h = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
  let mouse = { x: 0, y: 0 };
  let paused = false;

  // Respect reduced motion
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    w = canvas.width = Math.floor(innerWidth * dpr);
    h = canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
  }

  function cssVar(name, fallback="#00e1ff"){
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  }

  function makeOrbs(){
    const brand  = cssVar('--brand',  '#00e1ff');
    const brand2 = cssVar('--brand2', '#7c3aed');

    const baseCount = prefersReduced ? 0 : (innerWidth < 640 ? 18 : 32);
    orbs = Array.from({ length: baseCount }).map((_, i) => {
      const t = i / (baseCount || 1);
      // Interpolate colors roughly between brand and brand2
      const color = t < 0.5 ? brand : brand2;
      const r = (12 + Math.random() * 28) * dpr;          // radius
      const speed = 0.08 + Math.random() * 0.25;          // px/ms scaled
      const alpha = 0.08 + Math.random() * 0.17;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        r, alpha, color
      };
    });
  }

  function fade() {
    // Very soft trail
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 0, w, h);
  }

  function drawOrb(o){
    // Parallax nudged slightly by mouse
    const px = (mouse.x * 0.02) * dpr;
    const py = (mouse.y * 0.02) * dpr;

    const gx = o.x + px, gy = o.y + py;

    // Glow gradient
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, o.r * 1.8);
    g.addColorStop(0, hexToRgba(o.color, o.alpha));
    g.addColorStop(1, hexToRgba(o.color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, o.r * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  function step(dt){
    for (const o of orbs){
      o.x += o.vx * dt;
      o.y += o.vy * dt;

      // Wrap around edges for seamless flow
      if (o.x < -o.r) o.x = w + o.r;
      if (o.x > w + o.r) o.x = -o.r;
      if (o.y < -o.r) o.y = h + o.r;
      if (o.y > h + o.r) o.y = -o.r;

      drawOrb(o);
    }
  }

  let last = performance.now();
  function frame(now){
    if (paused) return;
    const dt = Math.min(33, now - last); // clamp
    last = now;

    // Slight base fade for trails
    fade();
    step(dt);

    requestAnimationFrame(frame);
  }

  // Helpers
  function hexToRgba(hex, a){
    let c = hex.replace('#','');
    if (c.length === 3) c = c.split('').map(x => x+x).join('');
    const n = parseInt(c, 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return `rgba(${r},${g},${b},${a})`;
  }

  // Events
  window.addEventListener('resize', () => { resize(); makeOrbs(); });
  window.addEventListener('mousemove', e => { mouse.x = (e.clientX - innerWidth/2) / innerWidth * 100; mouse.y = (e.clientY - innerHeight/2) / innerHeight * 100; }, { passive: true });
  window.addEventListener('touchmove', e => {
    const t = e.touches[0]; if (!t) return;
    mouse.x = (t.clientX - innerWidth/2) / innerWidth * 100;
    mouse.y = (t.clientY - innerHeight/2) / innerHeight * 100;
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if (!paused) { last = performance.now(); requestAnimationFrame(frame); }
  });

  // Init
  resize();
  makeOrbs();

  // Paint a base fade so first frame isn't empty-black
  ctx.fillStyle = 'rgba(0,0,0,1)';
  ctx.fillRect(0,0,w,h);

  if (!prefersReduced) requestAnimationFrame(frame);
})();


