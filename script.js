const STORAGE_STUDENTS = 'notacerta_students_v1';
const STORAGE_GRADES = 'notacerta_grades_v1';
const $ = id => document.getElementById(id);
const read = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
let students = read(STORAGE_STUDENTS);
let grades = read(STORAGE_GRADES);
const save = () => { localStorage.setItem(STORAGE_STUDENTS, JSON.stringify(students)); localStorage.setItem(STORAGE_GRADES, JSON.stringify(grades)); };
const todayISO = () => new Date().toISOString().slice(0,10);
const dateBR = value => value ? new Date(value+'T12:00:00').toLocaleDateString('pt-BR') : '—';
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials = name => name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
function seedDemo(){
  if(students.length || grades.length) return;
  students = [
    {id:'s1',name:'Ana Souza',enrollment:'2026-001',className:'1º ano A',guardian:'Maria Souza',birth:'2010-04-12',status:'Ativo'},
    {id:'s2',name:'Lucas Oliveira',enrollment:'2026-002',className:'2º ano B',guardian:'Carlos Oliveira',birth:'2009-08-23',status:'Ativo'},
    {id:'s3',name:'Mariana Lima',enrollment:'2026-003',className:'1º ano B',guardian:'Paula Lima',birth:'2010-01-18',status:'Ativo'}
  ];
  grades = [
    {id:'g1',studentId:'s1',subject:'Matemática',assessment:'Prova',value:8.5,date:'2026-11-18'},
    {id:'g2',studentId:'s1',subject:'Português',assessment:'Trabalho',value:9,date:'2026-11-20'},
    {id:'g3',studentId:'s2',subject:'História',assessment:'Atividade',value:7.5,date:'2026-11-19'},
    {id:'g4',studentId:'s3',subject:'Ciências',assessment:'Prova',value:8,date:'2026-11-21'}
  ];
  save();
}
seedDemo();
$('today').textContent = new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'});
function showView(name){
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
  $('page-title').textContent = ({inicio:'Visão geral',alunos:'Alunos e matrículas',notas:'Gerenciamento de notas'})[name];
  render();
}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2600);}
function studentById(id){return students.find(s=>s.id===id);}
function studentCell(s){return `<div class="person"><span class="person-avatar">${safe(initials(s.name))}</span><span><b>${safe(s.name)}</b><small>${safe(s.guardian)}</small></span></div>`;}
function statusPill(s){return `<span class="status ${s.status==='Ativo'?'':'inactive'}">${safe(s.status)}</span>`;}
function render(){
  $('stat-students').textContent=students.length;
  $('stat-enrolled').textContent=students.filter(s=>s.status==='Ativo').length;
  $('stat-grades').textContent=grades.length;
  const avg=grades.length?grades.reduce((a,g)=>a+Number(g.value),0)/grades.length:null;
  $('stat-average').textContent=avg===null?'—':avg.toFixed(1).replace('.',',');
  $('recent-table').innerHTML=students.slice(-4).reverse().map(s=>`<tr><td>${studentCell(s)}</td><td>${safe(s.enrollment)}</td><td>${safe(s.className)}</td><td>${statusPill(s)}</td></tr>`).join('') || '<tr><td colspan="4">Nenhum cadastro ainda.</td></tr>';
  renderStudents();renderGrades();populateGradeStudents();
}
function renderStudents(){
  const q=$('student-search').value.toLocaleLowerCase('pt-BR');
  const filtered=students.filter(s=>[s.name,s.enrollment,s.className,s.guardian].some(v=>v.toLocaleLowerCase('pt-BR').includes(q)));
  $('student-count').textContent=`${filtered.length} ${filtered.length===1?'aluno':'alunos'}`;
  $('students-table').innerHTML=filtered.map(s=>`<tr><td>${studentCell(s)}</td><td>${safe(s.enrollment)}</td><td>${safe(s.className)}</td><td>${safe(s.guardian)}</td><td>${statusPill(s)}</td><td><div class="action-buttons"><button class="icon-btn" title="Editar" data-edit-student="${s.id}">✎</button><button class="icon-btn delete" title="Excluir" data-delete-student="${s.id}">⌫</button></div></td></tr>`).join('');
  $('students-empty').classList.toggle('hidden',filtered.length!==0);
}
function renderGrades(){
  const q=$('grade-search').value.toLocaleLowerCase('pt-BR'), subject=$('subject-filter').value;
  const filtered=grades.filter(g=>{const s=studentById(g.studentId);return s&&(!subject||g.subject===subject)&&(`${s.name} ${g.subject} ${g.assessment}`).toLocaleLowerCase('pt-BR').includes(q);});
  $('grades-table').innerHTML=filtered.map(g=>{const s=studentById(g.studentId);return `<tr><td>${studentCell(s)}</td><td>${safe(g.subject)}</td><td>${safe(g.assessment)}</td><td><span class="grade-value">${Number(g.value).toFixed(1).replace('.',',')}</span></td><td>${dateBR(g.date)}</td><td><div class="action-buttons"><button class="icon-btn" title="Editar" data-edit-grade="${g.id}">✎</button><button class="icon-btn delete" title="Excluir" data-delete-grade="${g.id}">⌫</button></div></td></tr>`;}).join('');
  $('grades-empty').classList.toggle('hidden',filtered.length!==0);
  const avg=grades.length?grades.reduce((a,g)=>a+Number(g.value),0)/grades.length:null;
  $('grade-average').textContent=avg===null?'—':avg.toFixed(1).replace('.',',');
  $('grade-total').textContent=grades.length;
  $('graded-students').textContent=new Set(grades.map(g=>g.studentId)).size;
}
function populateGradeStudents(selected=''){
  $('grade-student').innerHTML='<option value="">Selecione um aluno</option>'+students.map(s=>`<option value="${s.id}">${safe(s.name)} — ${safe(s.enrollment)}</option>`).join('');
  $('grade-student').value=selected;
}
function openModal(id){$(id).classList.remove('hidden');}
function closeModal(id){$(id).classList.add('hidden');}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal(b.dataset.close)));
document.querySelectorAll('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal(m.id);}));
function newStudent(){ $('student-form').reset();$('student-id').value='';$('student-modal-title').textContent='Nova matrícula';openModal('student-modal');}
function editStudent(id){const s=studentById(id);if(!s)return;$('student-form').reset();$('student-id').value=s.id;$('student-name').value=s.name;$('student-enrollment').value=s.enrollment;$('student-class').value=s.className;$('student-guardian').value=s.guardian;$('student-birth').value=s.birth||'';$('student-status').value=s.status;$('student-modal-title').textContent='Editar matrícula';openModal('student-modal');}
$('add-student').addEventListener('click',newStudent);
$('student-form').addEventListener('submit',e=>{
  e.preventDefault();
  const id=$('student-id').value, enrollment=$('student-enrollment').value.trim();
  if(students.some(s=>s.enrollment.toLowerCase()===enrollment.toLowerCase()&&s.id!==id)){toast('Esta matrícula já está cadastrada.');$('student-enrollment').focus();return;}
  const record={id:id||'s'+Date.now(),name:$('student-name').value.trim(),enrollment,className:$('student-class').value,guardian:$('student-guardian').value.trim(),birth:$('student-birth').value,status:$('student-status').value};
  if(id)students=students.map(s=>s.id===id?record:s);else students.push(record);
  save();closeModal('student-modal');render();toast(id?'Cadastro atualizado!':'Matrícula cadastrada com sucesso!');
});
function deleteStudent(id){const s=studentById(id);if(!s)return;if(!confirm(`Excluir ${s.name} e todas as notas vinculadas?`))return;students=students.filter(x=>x.id!==id);grades=grades.filter(g=>g.studentId!==id);save();render();toast('Aluno e notas vinculadas excluídos.');}
function newGrade(){if(!students.length){toast('Cadastre um aluno antes de lançar notas.');return;}$('grade-form').reset();$('grade-id').value='';$('grade-date').value=todayISO();$('grade-modal-title').textContent='Lançar nota';populateGradeStudents();openModal('grade-modal');}
function editGrade(id){const g=grades.find(x=>x.id===id);if(!g)return;$('grade-form').reset();$('grade-id').value=g.id;populateGradeStudents(g.studentId);$('grade-subject').value=g.subject;$('grade-assessment').value=g.assessment;$('grade-value').value=g.value;$('grade-date').value=g.date;$('grade-modal-title').textContent='Editar nota';openModal('grade-modal');}
$('add-grade').addEventListener('click',newGrade);
$('grade-form').addEventListener('submit',e=>{
  e.preventDefault();const id=$('grade-id').value,value=Number($('grade-value').value);
  if(!Number.isFinite(value)||value<0||value>10){toast('Informe uma nota entre 0 e 10.');return;}
  const record={id:id||'g'+Date.now(),studentId:$('grade-student').value,subject:$('grade-subject').value,assessment:$('grade-assessment').value,value,date:$('grade-date').value};
  if(id)grades=grades.map(g=>g.id===id?record:g);else grades.push(record);
  save();closeModal('grade-modal');render();toast(id?'Nota atualizada!':'Nota lançada com sucesso!');
});
function deleteGrade(id){if(!confirm('Deseja realmente excluir esta nota?'))return;grades=grades.filter(g=>g.id!==id);save();render();toast('Nota excluída.');}
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.dataset.editStudent)editStudent(t.dataset.editStudent);
  if(t.dataset.deleteStudent)deleteStudent(t.dataset.deleteStudent);
  if(t.dataset.editGrade)editGrade(t.dataset.editGrade);
  if(t.dataset.deleteGrade)deleteGrade(t.dataset.deleteGrade);
  if(t.dataset.action==='new-student'){showView('alunos');newStudent();}
  if(t.dataset.action==='new-grade'){showView('notas');newGrade();}
});
$('student-search').addEventListener('input',renderStudents);
$('grade-search').addEventListener('input',renderGrades);
$('subject-filter').addEventListener('change',renderGrades);
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal-backdrop').forEach(m=>closeModal(m.id));});
render();
