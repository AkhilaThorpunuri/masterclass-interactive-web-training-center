/* CrewAI Pictorial Visual Studio — 00 through 07 Folder Modules (1:1 with C:\Code\crew-ai-masterclass) */
(() => {
  'use strict';

  const DOMAINS = {
    banking: {
      label: 'Banking',
      input: 'Wire #TX-882 ($18,500)',
      memFact: 'VIP customer prefers SMS alerts · daily limit $10k',
      fAgent: 'Banking Fraud Triage Specialist',
      fTool: 'check_transaction',
      cTool: 'AccountLimitTool',
      cRole: 'Banking Support Agent',
      rag: 'Banking KYC Policy KB',
      p1: 'Fraud Risk Analyst', p2: 'Credit Risk Analyst', pJoin: 'Senior Loan Officer',
      flowRouter: 'route_loan', flowA: 'Loan Concierge', flowB: 'Underwriting Liaison',
      guardRole: 'Bank Marketing Writer', guardFn: 'banking_guardrail',
      guardFail: 'Guaranteed return claim blocked', guardPass: 'Compliant · APR Disclosed'
    },
    retail: {
      label: 'Retail',
      input: 'Order #ORD-904 Return',
      memFact: 'Loyalty Gold member · prefers instant store credit',
      fAgent: 'Retail Return Specialist',
      fTool: 'lookup_order',
      cTool: 'InventoryLookupTool',
      cRole: 'Store Associate',
      rag: '30-Day Return Policy KB',
      p1: 'Inventory Analyst', p2: 'Purchasing Coordinator', pJoin: 'Retail Ticket Classifier',
      flowRouter: 'route_return', flowA: 'Returns Bot', flowB: 'Store Manager',
      guardRole: 'Retail Copywriter', guardFn: 'retail_guardrail',
      guardFail: 'Exceeded word/price cap', guardPass: 'Within Cap · Approved'
    },
    medical: {
      label: 'Medical',
      input: 'Warfarin + Aspirin Check',
      memFact: 'Patient has penicillin allergy · prefers large-print notes',
      fAgent: 'Clinical Medication Assistant',
      fTool: 'check_drug_interaction',
      cTool: 'check_drug_interaction',
      cRole: 'Clinical Medication Assistant',
      rag: 'Clinical Guidelines KB',
      p1: 'Triage Nurse', p2: 'Clinical Note Summarizer', pJoin: 'Discharge Educator',
      flowRouter: 'route_urgency', flowA: 'Clinic Nurse', flowB: 'On-Call Clinician',
      guardRole: 'Health Info Assistant', guardFn: 'medical_guardrail',
      guardFail: 'Missing clinician disclaimer', guardPass: 'Disclaimer Added · Safe'
    },
    education: {
      label: 'Education',
      input: 'Math Essay & Study Plan',
      memFact: 'Student is a visual learner · struggles with fractions',
      fAgent: 'Math Rubric Reviewer',
      fTool: 'GradebookLookupTool',
      cTool: 'GradebookLookupTool',
      cRole: 'Academic Advisor',
      rag: 'Course Syllabus & Rubrics KB',
      p1: 'Curriculum Planner', p2: 'Assessment Designer', pJoin: 'Study Coach',
      flowRouter: 'route_mastery', flowA: 'Study Coach', flowB: 'Academic Dean',
      guardRole: 'Study Coach', guardFn: 'education_guardrail',
      guardFail: 'Missing 2 practice drills', guardPass: '2 Drills Included · Ready'
    }
  };

  function buildModule00(d, state) {
    const c = state.m0Concept; // 'agent' | 'task' | 'memory' | 'crew'
    const extraControl = {
      type: 'chips',
      label: 'Explore Core Building Block:',
      value: c,
      options: [
        { value: 'agent', label: '🤖 What is an Agent?' },
        { value: 'task', label: '📋 What is a Task?' },
        { value: 'memory', label: '🧠 What is Memory?' },
        { value: 'crew', label: '👥 How Crew Connects Them' }
      ]
    };

    if (c === 'agent') {
      const expert = state.m0AgentExpert;
      return {
        id: '00-getting-started', num: 'MODULE 00', title: '00-getting-started',
        subtitle: 'Interactive Concept: What is an Agent? — Toggle Role & Backstory below to see how an Agent thinks differently from a plain bot',
        extraControl,
        lab: {
          title: '🤖 Interactive Agent Builder',
          badge: expert ? 'EXPERT AGENT' : 'GENERIC BOT',
          badgeWarn: !expert,
          desc: 'An <strong>Agent</strong> is an AI worker defined by <strong>Role</strong> (job title), <strong>Goal</strong> (mission), <strong>Backstory</strong> (experience), and an <strong>LLM Brain</strong>. Toggle the persona to see the difference:',
          buttons: [
            { key: 'm0AgentExpert', val: false, label: '😐 Generic Bot (No Backstory)', active: !expert },
            { key: 'm0AgentExpert', val: true, label: `🧑‍💼 ${d.fAgent} (Role + Backstory)`, active: expert }
          ],
          outputTitle: expert ? 'Agent Behavior (Focused Specialist)' : 'Bot Behavior (Unfocused Generic)',
          outputKind: expert ? 'ok' : 'warn',
          output: expert
            ? `Role: "${d.fAgent}"\nGoal: "Verify ${d.input} accurately & safely"\nBackstory: "10+ yrs ${d.label} specialist"\n\n→ Output: Structured ${d.label} check, flags risk, cites policy (${d.guardPass}).`
            : `Role: "Helpful Assistant" (no backstory)\nGoal: "Answer user"\n\n→ Output: "Sure! ${d.input} looks interesting. Here are some general tips..." (vague, misses ${d.label} rules).`
        },
        nodes: [
          { id: 'role', x: 35, y: 40, w: 205, h: 82, tag: 'PART 1 · ROLE', title: expert ? d.fAgent : 'Generic Bot', sub: 'Who the agent is', color: '#f97316', icon: '🪪' },
          { id: 'goal', x: 35, y: 145, w: 205, h: 82, tag: 'PART 2 · GOAL', title: expert ? `Verify ${d.label} Case` : 'Reply generally', sub: 'What it aims to achieve', color: '#eab308', icon: '🎯' },
          { id: 'back', x: 35, y: 250, w: 205, h: 82, tag: 'PART 3 · BACKSTORY', title: expert ? '10+ yrs Domain Expert' : '(Empty)', sub: 'Shapes tone & rigor', color: '#a855f7', icon: '📖' },
          { id: 'llm', x: 35, y: 355, w: 205, h: 72, tag: 'PART 4 · BRAIN', title: 'LLM(settings.config)', sub: 'Reasoning engine', color: '#38bdf8', icon: '🧠' },
          { id: 'ag', x: 360, y: 170, w: 235, h: 120, tag: 'CREWAI AGENT', title: expert ? d.fAgent : 'Unconfigured Agent', sub: 'Role + Goal + Backstory + LLM', color: '#f97316', icon: '🤖' },
          { id: 'out', x: 700, y: 180, w: 220, h: 100, tag: 'AGENT OUTPUT', title: expert ? 'Specialist Verdict ✓' : 'Vague Reply ⚠', sub: expert ? d.guardPass : 'Misses domain rules', color: expert ? '#34d399' : '#f87171', icon: expert ? '✅' : '⚠️' }
        ],
        edges: [
          { id: 'e1', d: 'M 240 81 Q 300 81 360 205', label: 'role', lx: 300, ly: 112 },
          { id: 'e2', d: 'M 240 186 L 360 220', label: 'goal', lx: 300, ly: 194 },
          { id: 'e3', d: 'M 240 291 L 360 245', label: 'backstory', lx: 300, ly: 280 },
          { id: 'e4', d: 'M 240 391 Q 300 391 360 265', label: 'llm=', lx: 300, ly: 356 },
          { id: 'e5', d: 'M 595 230 L 700 230', label: 'acts on task', lx: 648, ly: 216 }
        ],
        steps: [
          { edge: 'e1', extraEdges: ['e2', 'e3'], active: ['role', 'goal', 'back', 'ag'], done: ['role', 'goal', 'back'], dim: expert ? [] : ['back'], status: { ag: 'PERSONA SET', back: expert ? 'EXPERT' : 'EMPTY' }, actor: 'Agent Identity', action: '1. Combine Role + Goal + Backstory', text: expert ? `<strong>Agent = Specialist Worker:</strong> Giving the Agent a <strong>Role</strong>, <strong>Goal</strong>, and <strong>Backstory</strong> focuses its thinking like a real ${d.label} expert.` : `<strong>Generic Bot:</strong> Without a clear Role & Backstory, the Agent has no domain lens and gives generic replies.`, payload: `agent = Agent(\n  role="${expert ? d.fAgent : 'Assistant'}",\n  goal="${expert ? 'Verify ' + d.input : 'Be helpful'}",\n  backstory="${expert ? 'Senior ' + d.label + ' specialist' : ''}"\n)` },
          { edge: 'e4', active: ['llm', 'ag'], done: ['role', 'goal', 'back', 'llm', 'ag'], status: { llm: 'CONNECTED', ag: 'READY' }, actor: 'LLM Brain', action: '2. Plug in the LLM Brain', text: `<strong>Brain Attached:</strong> The Agent connects to an LLM (Ollama, Gemini, Claude, or OpenAI) so it can read instructions and reason.`, payload: `llm = LLM(model="ollama/llama3.2:3b") # from settings.config\nagent = Agent(..., llm=llm)` },
          { edge: 'e5', active: ['ag', 'out'], done: ['role', 'goal', 'back', 'llm', 'ag', 'out'], kind: expert ? 'ok' : 'err', err: expert ? [] : ['out'], status: { out: expert ? 'FOCUSED ✓' : 'VAGUE ⚠' }, actor: 'Agent Output', action: expert ? '3. Produce Focused Specialist Output' : '3. Generic Unfocused Reply', text: expert ? `<strong>Result:</strong> Because the Agent knows <em>who</em> it is and <em>why</em> it matters, its answer is concise and domain-accurate!` : `<strong>Try toggling "Expert Agent" above!</strong> Watch how adding Role + Backstory immediately improves the output.`, payload: expert ? `✓ Focused ${d.label} verdict: ${d.guardPass}` : `⚠ Generic answer — missing ${d.label} checks` }
        ]
      };
    }

    if (c === 'task') {
      const strict = state.m0TaskStrict;
      return {
        id: '00-getting-started', num: 'MODULE 00', title: '00-getting-started',
        subtitle: 'Interactive Concept: What is a Task? — Toggle expected_output below to see how a Task controls what "done" looks like',
        extraControl,
        lab: {
          title: '📋 Interactive Task Contract',
          badge: strict ? 'STRICT FORMAT ✓' : 'VAGUE TASK ⚠',
          badgeWarn: !strict,
          desc: 'A <strong>Task</strong> is a specific <strong>work order</strong> handed to an Agent. It has 3 parts: <code>description</code> (what to do), <code>expected_output</code> (exact format of "done"), and <code>agent</code> (who owns it).',
          buttons: [
            { key: 'm0TaskStrict', val: false, label: '📝 Vague Task (No format)', active: !strict },
            { key: 'm0TaskStrict', val: true, label: '📐 Strict expected_output', active: strict }
          ],
          outputTitle: strict ? 'Deliverable Matches Contract ✓' : 'Unpredictable Deliverable ⚠',
          outputKind: strict ? 'ok' : 'warn',
          output: strict
            ? `Task(description="Review {case}", expected_output="Status | Risk | 1-line Action")\n\n→ Deliverable:\n  Status : ${d.guardPass}\n  Risk   : Checked for ${d.input}\n  Action : Ready for next step`
            : `Task(description="Look at ${d.input}", expected_output="Some text")\n\n→ Deliverable:\n  "Well, there are many things to consider about ${d.input}. First, you might want to..." (unstructured wall of text)`
        },
        nodes: [
          { id: 'desc', x: 35, y: 65, w: 220, h: 92, tag: '1 · DESCRIPTION', title: 'What To Do', sub: `Inspect ${d.input}`, color: '#38bdf8', icon: '📝' },
          { id: 'exp', x: 35, y: 205, w: 220, h: 92, tag: '2 · EXPECTED_OUTPUT', title: strict ? '3-Line Verdict Contract' : '"Write something"', sub: strict ? 'Defines exact "done"' : 'Too vague!', color: strict ? '#34d399' : '#f87171', icon: '📐' },
          { id: 'inp', x: 35, y: 335, w: 220, h: 78, tag: '3 · {INPUTS}', title: 'Dynamic Data', sub: `case="${d.input}"`, color: '#eab308', icon: '📦' },
          { id: 'tsk', x: 355, y: 170, w: 215, h: 118, tag: 'CREWAI TASK', title: 'Task Work Order', sub: `Assigned → ${d.fAgent.split(' ')[0]}`, color: '#f97316', icon: '📋' },
          { id: 'out', x: 685, y: 175, w: 235, h: 108, tag: 'DELIVERABLE', title: strict ? 'Clean Structured Output' : 'Messy Paragraph', sub: strict ? 'Ready for apps / next task' : 'Hard to parse', color: strict ? '#34d399' : '#f87171', icon: strict ? '✅' : '⚠️' }
        ],
        edges: [
          { id: 'e1', d: 'M 255 111 Q 305 111 355 205', label: 'instructions', lx: 305, ly: 138 },
          { id: 'e2', d: 'M 255 251 L 355 235', label: 'format rule', lx: 305, ly: 234 },
          { id: 'e3', d: 'M 255 374 Q 305 374 355 265', label: '{case}', lx: 305, ly: 344 },
          { id: 'e4', d: 'M 570 229 L 685 229', label: 'agent executes', lx: 628, ly: 215 }
        ],
        steps: [
          { edge: 'e1', extraEdges: ['e3'], active: ['desc', 'inp', 'tsk'], done: ['desc', 'inp'], status: { tsk: 'FILLED {case}' }, actor: 'Task.description', action: '1. Fill Instructions & Dynamic {inputs}', text: `<strong>Work Order:</strong> CrewAI injects <code>inputs={"case": "${d.input}"}</code> into the Task's <code>description</code>.`, payload: `Task(\n  description="Analyze {case} using ${d.label} rules",\n  agent=specialist\n)` },
          { edge: 'e2', active: ['exp', 'tsk'], done: ['desc', 'inp', 'exp', 'tsk'], err: strict ? [] : ['exp'], status: { exp: strict ? 'STRICT ✓' : 'VAGUE ⚠', tsk: 'CONTRACT SET' }, actor: 'Task.expected_output', action: '2. Attach expected_output Format Rule', text: strict ? `<strong>Contract:</strong> <code>expected_output</code> tells the Agent the exact shape of "done" — no rambling.` : `<strong>Vague Contract:</strong> Without a clear <code>expected_output</code>, the Agent guesses the length and format.`, payload: strict ? `expected_output="3 lines: Status | Risk | 1-line Action"` : `expected_output="Some text" # Too vague!` },
          { edge: 'e4', active: ['tsk', 'out'], done: ['desc', 'inp', 'exp', 'tsk', 'out'], kind: strict ? 'ok' : 'err', err: strict ? [] : ['out'], status: { out: strict ? 'CLEAN ✓' : 'MESSY ⚠' }, actor: 'TaskOutput', action: strict ? '3. Agent Delivers Exact Format' : '3. Unstructured Output Returned', text: strict ? `<strong>Done!</strong> A well-written Task turns an open-ended LLM into a reliable, predictable step.` : `<strong>Try clicking "Strict expected_output" above!</strong> See how one line fixes the deliverable.`, payload: strict ? `Status: ${d.guardPass} | Action: Approved ✓` : `⚠ Long unstructured paragraph` }
        ]
      };
    }

    if (c === 'memory') {
      const memOn = state.m0MemOn;
      return {
        id: '00-getting-started', num: 'MODULE 00', title: '00-getting-started',
        subtitle: 'Interactive Concept: What is Memory? — Toggle Memory ON vs OFF and watch what happens in Run #2!',
        extraControl,
        lab: {
          title: '🧠 Interactive Memory Experiment (Run #1 → Run #2)',
          badge: memOn ? 'memory=True ✓' : 'memory=False ✗',
          badgeWarn: !memOn,
          desc: '<strong>Memory</strong> lets a Crew remember facts from earlier steps and previous runs (Short-Term, Long-Term, and Entity memory). Toggle Memory to compare Run #2:',
          buttons: [
            { key: 'm0MemOn', val: false, label: '🚫 Memory OFF (Stateless)', active: !memOn },
            { key: 'm0MemOn', val: true, label: '🧠 Memory ON (Remembers!)', active: memOn }
          ],
          outputTitle: memOn ? 'Run #2 Recalled Past Context ✓' : 'Run #2 Forgot Everything ✗',
          outputKind: memOn ? 'ok' : 'warn',
          output: memOn
            ? `Run #1 Learned: "${d.memFact}"\n  └─ Saved to Entity + Long-Term Memory ✓\n\nRun #2 Query  : "Handle ${d.input} for this user"\n  └─ Agent RECALLS fact automatically → personalized answer!`
            : `Run #1 Learned: "${d.memFact}"\n  └─ memory=False → Discarded after Run #1 ✗\n\nRun #2 Query  : "Handle ${d.input} for this user"\n  └─ Agent FORGOT! Asks user to repeat preferences again.`
        },
        nodes: [
          { id: 'r1', x: 30, y: 70, w: 205, h: 92, tag: 'RUN #1 · LEARN', title: 'First Interaction', sub: d.memFact.slice(0, 28) + '…', color: '#38bdf8', icon: '1️⃣' },
          { id: 'ag1', x: 295, y: 70, w: 235, h: 92, tag: 'AGENT · RUN #1', title: d.fAgent, sub: 'Processes first case', color: '#f97316', icon: '🤖' },
          { id: 'mem', x: 605, y: 175, w: 295, h: 112, tag: memOn ? 'MEMORY = TRUE' : 'MEMORY = FALSE', title: memOn ? 'Crew Memory Store' : 'Memory Disabled', sub: memOn ? 'Short-Term · Long-Term · Entity' : 'Nothing saved between runs', color: memOn ? '#a855f7' : '#f87171', icon: '🧠' },
          { id: 'r2', x: 30, y: 295, w: 205, h: 92, tag: 'RUN #2 · LATER', title: 'New Request', sub: d.input, color: '#eab308', icon: '2️⃣' },
          { id: 'ag2', x: 295, y: 295, w: 235, h: 92, tag: 'AGENT · RUN #2', title: memOn ? 'Personalized Reply ✓' : 'Starts From Scratch ✗', sub: memOn ? 'Uses recalled preference' : 'Forgot Run #1 fact', color: memOn ? '#34d399' : '#f87171', icon: memOn ? '✅' : '❓' }
        ],
        edges: [
          { id: 'e1', d: 'M 235 116 L 295 116', label: 'Run #1', lx: 265, ly: 103 },
          { id: 'e2', d: 'M 530 116 Q 578 116 605 205', label: memOn ? 'store fact' : 'dropped ✗', lx: 574, ly: 145, dashed: !memOn },
          { id: 'e3', d: 'M 235 341 L 295 341', label: 'Run #2', lx: 265, ly: 328 },
          { id: 'e4', d: 'M 605 260 Q 574 341 530 341', label: memOn ? 'recall ✓' : 'empty ✗', lx: 572, ly: 324, dashed: !memOn }
        ],
        steps: [
          { edge: 'e1', active: ['r1', 'ag1'], done: ['r1'], status: { ag1: 'READING' }, actor: 'Run #1', action: '1. Agent Learns Important Fact in Run #1', text: `<strong>Run #1:</strong> The user shares an important detail: <em>"${d.memFact}"</em>.`, payload: `Run #1 fact: "${d.memFact}"` },
          { edge: 'e2', active: ['ag1', 'mem'], done: ['r1', 'ag1'], err: memOn ? [] : ['mem'], dim: memOn ? [] : ['mem'], kind: memOn ? 'ok' : 'err', status: { mem: memOn ? 'STORED ✓' : 'DISCARDED ✗' }, actor: 'Crew Memory', action: memOn ? '2. Save Fact to Short/Long/Entity Memory' : '2. Memory OFF — Fact Is Lost!', text: memOn ? `<strong>Saved!</strong> Because <code>memory=True</code>, CrewAI embeds and stores this fact for future steps and runs.` : `<strong>Lost!</strong> With <code>memory=False</code>, once Run #1 finishes, the Agent wipes its slate completely clean.`, payload: memOn ? `Crew(..., memory=True)\n# Stored in Entity + Long-Term Memory ✓` : `Crew(..., memory=False)\n# Fact discarded after kickoff()` },
          { edge: 'e3', active: ['r2', 'ag2'], done: ['r1', 'ag1', 'r2'], dim: memOn ? [] : ['mem'], status: { ag2: 'NEW REQUEST' }, actor: 'Run #2', action: '3. New Request Arrives Later', text: `<strong>Run #2:</strong> Later, a follow-up request arrives: <strong>${d.input}</strong>.`, payload: `crew.kickoff(inputs={"case": "${d.input}"})` },
          { edge: 'e4', active: ['mem', 'ag2'], done: ['r1', 'ag1', 'r2', 'ag2', ...(memOn ? ['mem'] : [])], err: memOn ? [] : ['mem', 'ag2'], kind: memOn ? 'ok' : 'err', status: { mem: memOn ? 'RECALLED ✓' : 'EMPTY ✗', ag2: memOn ? 'REMEMBERED ✓' : 'FORGOT ✗' }, actor: 'Run #2 Result', action: memOn ? '4. Recall Automatically & Personalize!' : '4. Agent Forgets & Asks Again!', text: memOn ? `<strong>Aha! That's Memory:</strong> The Agent automatically pulls <em>"${d.memFact}"</em> from Memory and tailors its answer!` : `<strong>Try clicking "Memory ON" above!</strong> Watch how enabling <code>memory=True</code> lets the Agent remember Run #1.`, payload: memOn ? `Recalled: "${d.memFact}"\n→ Personalized ${d.label} answer ✓` : `✗ "Sorry, what were your preferences again?"` }
        ]
      };
    }

    // Default: 'crew' (Full picture connecting Agent + Task + Memory + LLM)
    return {
      id: '00-getting-started', num: 'MODULE 00', title: '00-getting-started',
      subtitle: 'How Agent, Task, Memory & LLM Fit Together in a Crew — Click any box or chip above to test each concept!',
      extraControl,
      lab: {
        title: '👥 The 4 Building Blocks of CrewAI',
        badge: 'CLICK ANY BLOCK',
        badgeWarn: false,
        desc: 'Think of a <strong>Crew</strong> like a real workplace: <strong>Agent</strong> = Worker, <strong>Task</strong> = Work Order, <strong>Memory</strong> = Shared Notebook, <strong>LLM</strong> = Brain. Click any button to jump into its interactive mini-lab:',
        buttons: [
          { key: 'm0Concept', val: 'agent', label: '🤖 Test Agent Lab', active: false },
          { key: 'm0Concept', val: 'task', label: '📋 Test Task Lab', active: false },
          { key: 'm0Concept', val: 'memory', label: '🧠 Test Memory Lab', active: false }
        ],
        outputTitle: 'Complete Mental Model (0_2_glossary_in_code.py)',
        outputKind: 'ok',
        output: `Agent  = WHO does the work   (Role + Goal + Backstory + LLM)\nTask   = WHAT work to do     (Description + expected_output)\nMemory = WHAT it remembers   (Short-Term + Long-Term + Entity)\nCrew   = TEAM runner         (Crew(agents, tasks, memory=True).kickoff())`
      },
      nodes: [
        { id: 'ag', x: 40, y: 55, w: 220, h: 96, tag: 'WHO · AGENT', title: 'Agent (Worker)', sub: 'Role · Goal · Backstory', color: '#f97316', icon: '🤖', jumpConcept: 'agent' },
        { id: 'tsk', x: 40, y: 185, w: 220, h: 96, tag: 'WHAT · TASK', title: 'Task (Work Order)', sub: 'Description + expected_output', color: '#38bdf8', icon: '📋', jumpConcept: 'task' },
        { id: 'mem', x: 40, y: 315, w: 220, h: 96, tag: 'RECALL · MEMORY', title: 'Memory (Notebook)', sub: 'Remembers past context', color: '#a855f7', icon: '🧠', jumpConcept: 'memory' },
        { id: 'crew', x: 385, y: 165, w: 225, h: 130, tag: 'ORCHESTRATOR', title: 'Crew.kickoff()', sub: 'Runs Agents + Tasks + Memory', color: '#eab308', icon: '👥' },
        { id: 'out', x: 725, y: 180, w: 195, h: 100, tag: 'RESULT', title: 'CrewOutput', sub: 'result.raw ready ✓', color: '#34d399', icon: '✅' }
      ],
      edges: [
        { id: 'e1', d: 'M 260 103 Q 322 103 385 205', label: 'agents=[...]', lx: 320, ly: 132 },
        { id: 'e2', d: 'M 260 233 L 385 233', label: 'tasks=[...]', lx: 322, ly: 220 },
        { id: 'e3', d: 'M 260 363 Q 322 363 385 265', label: 'memory=True', lx: 320, ly: 334 },
        { id: 'e4', d: 'M 610 230 L 725 230', label: 'kickoff()', lx: 668, ly: 216 }
      ],
      steps: [
        { edge: 'e1', active: ['ag', 'crew'], done: ['ag'], status: { ag: 'WORKER READY' }, actor: 'Agent', action: '1. Agent = WHO Does the Work', text: `<strong>Agent:</strong> Defines the worker's <strong>Role</strong>, <strong>Goal</strong>, <strong>Backstory</strong>, and LLM brain. (Click the Agent box to test it!)`, payload: `agent = Agent(role="${d.fAgent}", goal="...", backstory="...")` },
        { edge: 'e2', active: ['tsk', 'crew'], done: ['ag', 'tsk'], status: { tsk: 'JOB ASSIGNED' }, actor: 'Task', action: '2. Task = WHAT Work Must Be Done', text: `<strong>Task:</strong> Defines the exact assignment (<code>description</code>) and format of "done" (<code>expected_output</code>). (Click Task to test!)`, payload: `task = Task(description="Check ${d.input}", expected_output="3-line verdict", agent=agent)` },
        { edge: 'e3', active: ['mem', 'crew'], done: ['ag', 'tsk', 'mem'], status: { mem: 'ACTIVE ✓' }, actor: 'Memory', action: '3. Memory = WHAT the Team Remembers', text: `<strong>Memory:</strong> Stores facts across steps and runs so the Agent doesn't start from scratch every time. (Click Memory to test!)`, payload: `Crew(agents=[agent], tasks=[task], memory=True)` },
        { edge: 'e4', active: ['crew', 'out'], done: ['ag', 'tsk', 'mem', 'crew', 'out'], kind: 'ok', status: { out: 'COMPLETE ✓' }, actor: 'CrewOutput', action: '4. Crew.kickoff() Runs Everything Together', text: `<strong>Crew:</strong> Connects Agents + Tasks + Memory, injects <code>inputs</code>, and returns <code>CrewOutput.raw</code>.`, payload: `result = crew.kickoff(inputs={"case": "${d.input}"})\nprint(result.raw) # ✓ ${d.guardPass}` }
      ]
    };
  }

  function buildModule01(d, state) {
    const pOn = state.fPersona;
    const tOn = state.fTool;
    const mOn = state.fMemory;
    const score = 35 + (pOn ? 20 : 0) + (tOn ? 30 : 0) + (mOn ? 15 : 0);
    const modeLabel = (!pOn && !tOn && !mOn) ? 'Plain LLM (No Agent Features)' : (pOn && tOn && mOn) ? 'Full CrewAI Agent (100%)' : 'Custom Hybrid Agent';
    const isFull = tOn && pOn;

    const outLines = [];
    if (!pOn && !tOn && !mOn) {
      outLines.push(`❌ PLAIN LLM GUESS (No Role, No Tool, No Memory):`);
      outLines.push(`"I don't have live access to ${d.input}, so I'll guess based on training data..."`);
      outLines.push(`⚠ Risk: Hallucinated facts & generic tone.`);
    } else {
      outLines.push(`Active Capabilities: ${[pOn ? 'Role/Backstory' : null, tOn ? d.fTool + '()' : null, mOn ? 'Memory' : null].filter(Boolean).join(' + ')}`);
      outLines.push(pOn ? `✓ Persona : Thinking as ${d.fAgent}` : `✗ Persona : Generic assistant tone`);
      outLines.push(tOn ? `✓ Tool    : Called ${d.fTool}() → verified live data!` : `✗ Tool    : Guessing without live data!`);
      outLines.push(mOn ? `✓ Memory  : Recalled "${d.memFact}"` : `✗ Memory  : No user history recalled`);
      outLines.push(`→ Verdict : ${tOn ? d.guardPass : 'Unverified guess (enable Tool to ground facts!)'}`);
    }

    const steps = [
      {
        edge: 'e1', active: ['in', 'ag'], done: ['in'],
        dim: [tOn ? '' : 'tool', mOn ? '' : 'mem'].filter(Boolean),
        status: { ag: pOn ? 'PERSONA LOADED' : 'PLAIN PROMPT' },
        actor: pOn ? d.fAgent : 'Plain LLM',
        action: pOn ? '1. Receive Task with Specialist Role & Goal' : '1. Receive Raw Prompt (No Persona)',
        text: pOn ? `<strong>Agent Persona ON:</strong> CrewAI wraps the Task with <strong>${d.fAgent}</strong>'s Role, Goal, and Backstory.` : `<strong>Persona OFF:</strong> Just a plain prompt — no specialist role or goal guiding the LLM.`,
        payload: pOn ? `Agent(role="${d.fAgent}", goal="Verify ${d.input}")` : `llm.call("Check ${d.input}") # Plain LLM`
      }
    ];

    if (mOn) {
      steps.push({
        edge: 'eMem', active: ['mem', 'ag'], done: ['in', 'mem'],
        dim: tOn ? [] : ['tool'],
        status: { mem: 'RECALLED ✓', ag: 'PERSONALIZED' },
        actor: 'Crew Memory',
        action: '2. Recall Relevant Context from Memory',
        text: `<strong>Memory ON:</strong> Pulls prior context (<em>"${d.memFact}"</em>) before deciding what to do.`,
        payload: `Memory.recall() -> "${d.memFact}"`
      });
    }

    steps.push({
      edge: 'e2', active: ['ag', 'llm'], done: ['in', ...(mOn ? ['mem'] : [])],
      dim: [tOn ? '' : 'tool', mOn ? '' : 'mem'].filter(Boolean),
      status: { llm: 'THINKING' },
      actor: 'LLM Brain',
      action: tOn ? 'Think (ReAct): Decide to Call Live Tool' : 'Think: No Tools Available — Must Guess',
      text: tOn ? `<strong>ReAct Think:</strong> The Agent realizes it needs live facts and chooses <code>${d.fTool}()</code> instead of guessing.` : `<strong>Plain LLM Limit:</strong> With Tools OFF, the LLM can only guess from its frozen training weights!`,
      payload: tOn ? `Thought: "Let me call ${d.fTool}() to verify ${d.input}."` : `Thought: "I have no tools... I will guess an answer."`
    });

    if (tOn) {
      steps.push({
        edge: 'e4', active: ['ag', 'tool'], done: ['in', 'llm', ...(mOn ? ['mem'] : [])],
        dim: mOn ? [] : ['mem'],
        status: { tool: 'EXECUTING' },
        actor: d.fTool + '()',
        action: 'Act (ReAct): Run Live Domain Tool',
        text: `<strong>ReAct Act:</strong> Python runs <code>${d.fTool}()</code> against live ${d.label} data and returns a real observation.`,
        payload: `${d.fTool}("${d.input}") -> {"verified": true, "verdict": "${d.guardPass}"}`
      });
      steps.push({
        edge: 'e5', active: ['tool', 'ag'], done: ['in', 'llm', 'tool', ...(mOn ? ['mem'] : [])],
        dim: mOn ? [] : ['mem'],
        status: { tool: 'OBSERVED ✓', ag: 'GROUNDED' },
        actor: d.fAgent,
        action: 'Observe (ReAct): Ground Answer in Real Facts',
        text: `<strong>ReAct Observe:</strong> The real tool output enters the Agent's scratchpad so the final answer is 100% factual.`,
        payload: `Observation: "${d.guardPass}"`
      });
    }

    steps.push({
      edge: 'e6', active: ['ag', 'out'],
      done: ['in', 'llm', 'ag', 'out', ...(tOn ? ['tool'] : []), ...(mOn ? ['mem'] : [])],
      dim: [tOn ? '' : 'tool', mOn ? '' : 'mem'].filter(Boolean),
      kind: isFull ? 'ok' : 'err',
      err: isFull ? [] : ['out'],
      status: { out: `${score}% ${isFull ? '✓' : '⚠'}` },
      actor: 'Final Output',
      action: isFull ? `Emit Grounded Answer (${score}% Quality)` : `Emit Unverified Answer (${score}% Quality)`,
      text: isFull ? `<strong>Verified Agent Output:</strong> Combining Persona + Tool${mOn ? ' + Memory' : ''} eliminates guesswork and produces a reliable ${d.label} answer!` : `<strong>Try enabling Tool & Role above!</strong> Watch the ReAct loop light up and accuracy jump to 100%.`,
      payload: isFull ? `✓ ${d.guardPass} (Reliability: ${score}%)` : `⚠ Unverified guess (Reliability: ${score}%)`
    });

    return {
      id: '01-crewai-foundations', num: 'MODULE 01', title: '01-crewai-foundations',
      subtitle: `Interactive Lab: Plain LLM vs CrewAI Agent — Toggle Persona, Tool & Memory below to watch the architecture rewire live!`,
      extraControl: {
        type: 'foundations',
        pOn, tOn, mOn,
        toolName: d.fTool
      },
      lab: {
        title: `🧪 Live Capability Sandbox · ${modeLabel}`,
        badge: `RELIABILITY: ${score}%`,
        badgeWarn: score < 80,
        desc: 'Toggle <strong>Role & Backstory</strong>, <strong>Live Tool</strong>, and <strong>Memory</strong> above (or pick a preset) to see <em>why</em> an Agent beats a plain LLM:',
        buttons: [
          { key: 'fPreset', val: 'plain', label: '💬 Preset: Plain LLM (All OFF)', active: !pOn && !tOn && !mOn },
          { key: 'fPreset', val: 'full', label: '🤖 Preset: Full CrewAI Agent (All ON)', active: pOn && tOn && mOn }
        ],
        outputTitle: isFull ? 'Grounded Agent Execution ✓' : 'Limited / Unverified Execution ⚠',
        outputKind: isFull ? 'ok' : 'warn',
        output: outLines.join('\n')
      },
      nodes: [
        { id: 'in', x: 25, y: 185, w: 165, h: 92, tag: 'TASK INPUT', title: 'User Request', sub: d.input, color: '#38bdf8', icon: '📥' },
        { id: 'ag', x: 255, y: 162, w: 235, h: 138, tag: pOn ? 'AGENT PERSONA ON' : 'NO PERSONA', title: pOn ? d.fAgent : 'Plain LLM Call', sub: pOn ? 'Role · Goal · Backstory' : 'Generic system prompt', color: pOn ? '#f97316' : '#64748b', icon: pOn ? '🤖' : '💬' },
        { id: 'llm', x: 565, y: 28, w: 200, h: 88, tag: 'LLM BRAIN', title: 'Reasoning Engine', sub: tOn ? 'ReAct Think step' : 'Guesses from memory', color: '#a855f7', icon: '🧠' },
        { id: 'mem', x: 255, y: 28, w: 235, h: 82, tag: mOn ? 'MEMORY ON' : 'MEMORY OFF', title: mOn ? 'Entity & Short Memory' : 'Memory Disabled', sub: mOn ? 'Recalls past user context' : 'Stateless (forgets)', color: mOn ? '#a855f7' : '#64748b', icon: '🗂️' },
        { id: 'tool', x: 565, y: 330, w: 200, h: 92, tag: tOn ? 'TOOL ON' : 'TOOL OFF', title: d.fTool + '()', sub: tOn ? 'Fetches live facts' : 'Disabled — cannot check', color: tOn ? '#0d9488' : '#64748b', icon: '🛠️' },
        { id: 'out', x: 775, y: 185, w: 160, h: 92, tag: `QUALITY ${score}%`, title: isFull ? 'Grounded Answer' : 'Guess / Partial', sub: isFull ? 'Verified ✓' : 'Needs Tool/Role', color: isFull ? '#34d399' : '#f87171', icon: isFull ? '✅' : '⚠️' }
      ],
      edges: [
        { id: 'e1', d: 'M 190 231 L 255 231', label: 'task', lx: 222, ly: 218 },
        { id: 'eMem', d: 'M 372 110 L 372 162', label: mOn ? 'recall' : 'off', lx: 404, ly: 138, dashed: !mOn },
        { id: 'e2', d: 'M 465 162 Q 515 72 565 72', label: 'Think', lx: 505, ly: 86 },
        { id: 'e4', d: 'M 465 300 Q 515 376 565 376', label: tOn ? 'Act' : 'disabled', lx: 505, ly: 365, dashed: !tOn },
        { id: 'e5', d: 'M 565 348 Q 518 320 490 280', label: tOn ? 'Observe' : '', lx: 530, ly: 306, dashed: true },
        { id: 'e6', d: 'M 490 231 L 775 231', label: 'Final Answer', lx: 632, ly: 218 }
      ],
      steps
    };
  }

  function getScenes(d, state) {
    const provMap = {
      ollama: { model: 'ollama/llama3.2:3b', key: 'Local (No Key)', lat: '2.1s', cost: '$0.0000', priv: '100% On-Device' },
      gemini: { model: 'gemini/gemini-2.5-flash', key: 'GEMINI_API_KEY', lat: '0.7s', cost: '$0.0002', priv: 'Cloud API' },
      claude: { model: 'anthropic/claude-haiku-4-5', key: 'ANTHROPIC_API_KEY', lat: '1.0s', cost: '$0.0008', priv: 'Cloud API' },
      openai: { model: 'gpt-4o-mini', key: 'OPENAI_API_KEY', lat: '0.9s', cost: '$0.0004', priv: 'Cloud API' }
    };
    const pv = provMap[state.provider];
    const branch = state.flowVal <= 50 ? 'auto' : state.flowVal <= 100 ? 'crew' : 'hitl';

    return [
      buildModule00(d, state),
      buildModule01(d, state),
      {
        id: '02-comparing-models',
        num: 'MODULE 02',
        title: '02-comparing-models',
        subtitle: 'Same Crew on Local Ollama vs Cloud APIs · Cost vs Quality vs Privacy (2_1 · 2_2 · 2_3 · 2_4)',
        extraControl: {
          type: 'select', id: 'cv-prov-select', label: 'Compare Active Model:', value: state.provider,
          options: [
            { value: 'ollama', label: 'Local Ollama (llama3.2:3b)' },
            { value: 'gemini', label: 'Cloud Gemini 2.5 Flash' },
            { value: 'claude', label: 'Cloud Claude Haiku 4.5' },
            { value: 'openai', label: 'Cloud OpenAI GPT-4o-mini' }
          ]
        },
        nodes: [
          { id: 'crew', x: 35, y: 185, w: 195, h: 96, tag: 'IDENTICAL CREW', title: d.label + ' Crew', sub: 'Zero code changes', color: '#f97316', icon: '👥' },
          { id: 'router', x: 285, y: 185, w: 185, h: 96, tag: 'LITELLM ROUTER', title: 'LLM(model=...)', sub: '1-line provider swap', color: '#a855f7', icon: '🔀' },
          { id: 'loc', x: 540, y: 65, w: 200, h: 96, tag: 'LOCAL · OLLAMA', title: 'llama3.2:3b', sub: '$0 · 100% Private · 2.1s', color: '#34d399', icon: '💻' },
          { id: 'cld', x: 540, y: 295, w: 200, h: 96, tag: 'CLOUD API', title: state.provider === 'ollama' ? 'Gemini / Claude / GPT' : pv.model.split('/').pop(), sub: `${pv.lat} · High Tool Quality`, color: '#38bdf8', icon: '☁️' },
          { id: 'met', x: 775, y: 185, w: 160, h: 96, tag: '2_4 METRICS', title: 'Benchmarks', sub: `${pv.lat} · ${pv.cost}`, color: '#facc15', icon: '📊' }
        ],
        edges: [
          { id: 'e1', d: 'M 230 233 L 285 233', label: 'prompt', lx: 258, ly: 220 },
          { id: 'e2', d: 'M 470 212 Q 505 113 540 113', label: 'local', lx: 496, ly: 138 },
          { id: 'e3', d: 'M 470 254 Q 505 343 540 343', label: 'cloud', lx: 496, ly: 325 },
          { id: 'e4', d: 'M 740 113 Q 758 185 775 218', label: '', lx: 760, ly: 150 },
          { id: 'e5', d: 'M 740 343 Q 758 275 775 248', label: '', lx: 760, ly: 310 }
        ],
        steps: [
          { edge: 'e1', active: ['crew', 'router'], done: ['crew'], status: { router: 'ROUTING' }, actor: '2_1_local_vs_cloud_models.py', action: 'Send Same Domain Prompt to LLM()', text: `<strong>Provider Agnostic:</strong> The exact same ${d.label} Crew passes its prompt to <code>LLM()</code> via LiteLLM.`, payload: `# 2_3_domain_model_comparison.py\nPrompt: "${d.input}" -> strict format check` },
          {
            edge: state.provider === 'ollama' ? 'e2' : 'e3',
            active: ['router', state.provider === 'ollama' ? 'loc' : 'cld'],
            done: ['crew', 'router'],
            dim: [state.provider === 'ollama' ? 'cld' : 'loc'],
            status: state.provider === 'ollama' ? { loc: 'RUNNING LOCAL' } : { cld: 'CALLING CLOUD' },
            actor: pv.model,
            action: state.provider === 'ollama' ? 'Execute Privately on Local Ollama' : `Execute via Cloud API (${pv.model})`,
            text: state.provider === 'ollama'
              ? `<strong>2_2 Privacy First:</strong> Data never leaves your laptop ($0 cost, 100% private) — ideal for sensitive ${d.label} PII.`
              : `<strong>2_2 Cloud Speed & Quality:</strong> Cloud API (${pv.model}) responds in ${pv.lat} with stronger multi-tool reliability.`,
            payload: `model="${pv.model}"\nPrivacy: ${pv.priv} | Latency: ${pv.lat}`
          },
          {
            edge: state.provider === 'ollama' ? 'e4' : 'e5',
            active: ['met'],
            done: ['crew', 'router', state.provider === 'ollama' ? 'loc' : 'cld', 'met'],
            dim: [state.provider === 'ollama' ? 'cld' : 'loc'],
            kind: 'ok',
            status: { met: `${pv.lat} ✓` },
            actor: '2_4_llm_metrics.py',
            action: 'Log Latency, Tokens/Sec & Cost',
            text: `<strong>2_4 LLM Metrics:</strong> Logged latency (<strong>${pv.lat}</strong>), cost (<strong>${pv.cost}</strong>), and strict formatting accuracy.`,
            payload: `Latency: ${pv.lat} | Cost: ${pv.cost} | Privacy: ${pv.priv}`
          }
        ]
      },
      {
        id: '03-tools',
        num: 'MODULE 03',
        title: '03-tools',
        subtitle: `3 Tool Families: Built-in crewai-tools, MCP & Custom BaseTool (3_1–3_5 · ${d.cTool})`,
        nodes: [
          { id: 'ag', x: 35, y: 175, w: 205, h: 118, tag: '3_5 · AGENT', title: d.cRole, sub: 'Least-privilege tools', color: '#f97316', icon: '🤖' },
          { id: 't1', x: 340, y: 40, w: 235, h: 92, tag: '3_2 · OUT-OF-THE-BOX', title: 'crewai-tools', sub: 'FileReadTool · Web · Search', color: '#38bdf8', icon: '📦' },
          { id: 't2', x: 340, y: 185, w: 235, h: 92, tag: '3_3 · THIRD-PARTY / MCP', title: 'MCPServerAdapter', sub: 'LangChain + MCP stdio/HTTP', color: '#a855f7', icon: '🔌' },
          { id: 't3', x: 340, y: 330, w: 235, h: 92, tag: '3_4 · CUSTOM BASETOOL', title: d.cTool, sub: 'Pydantic args_schema', color: '#0d9488', icon: '🛠️' },
          { id: 'res', x: 705, y: 180, w: 220, h: 108, tag: 'SAFE OBSERVATION', title: 'Deterministic Fact', sub: 'Errors return safe strings', color: '#34d399', icon: '✅' }
        ],
        edges: [
          { id: 'e1', d: 'M 240 205 Q 290 86 340 86', label: 'built-in', lx: 282, ly: 120 },
          { id: 'e2', d: 'M 240 231 L 340 231', label: 'MCP', lx: 290, ly: 218 },
          { id: 'e3', d: 'M 240 260 Q 290 376 340 376', label: 'BaseTool', lx: 282, ly: 348 },
          { id: 'e4', d: 'M 575 86 Q 640 86 705 210', label: '', lx: 640, ly: 130 },
          { id: 'e5', d: 'M 575 231 L 705 231', label: '', lx: 640, ly: 220 },
          { id: 'e6', d: 'M 575 376 Q 640 376 705 256', label: 'validated', lx: 645, ly: 345 }
        ],
        steps: [
          { edge: 'e1', active: ['ag', 't1'], done: ['t1'], status: { t1: 'READY' }, actor: '3_2_out_of_the_box_tools.py', action: 'Family 1: Out-of-the-Box crewai-tools', text: `<strong>Built-in Tools:</strong> Ready-made tools from <code>crewai-tools</code> (files, scraping, search) attach in one line.`, payload: `from crewai_tools import FileReadTool\ntools=[FileReadTool(file_path="policy.txt")]` },
          { edge: 'e2', active: ['ag', 't2'], done: ['t1', 't2'], status: { t2: 'MCP CONNECTED' }, actor: '3_3_third_party_tools.py', action: 'Family 2: LangChain & MCPServerAdapter', text: `<strong>Third-Party & MCP:</strong> <code>with MCPServerAdapter(params) as mcp_tools:</code> discovers external tools and closes cleanly.`, payload: `with MCPServerAdapter(stdio_params) as mcp_tools:\n  agent = Agent(..., tools=mcp_tools)` },
          { edge: 'e3', active: ['ag', 't3'], done: ['t1', 't2', 't3'], status: { t3: 'SCHEMA OK ✓' }, actor: d.cTool, action: `Family 3: Custom BaseTool (${d.cTool})`, text: `<strong>3_5 Domain Custom Tool:</strong> <strong>${d.cRole}</strong> calls <code>${d.cTool}</code> with strict Pydantic <code>args_schema</code> validation.`, payload: `class ${d.cTool}(BaseTool):\n  args_schema = InputSchema\n  def _run(self, ...): ...` },
          { edge: 'e6', extraEdges: ['e4', 'e5'], active: ['t3', 'res'], done: ['ag', 't1', 't2', 't3', 'res'], kind: 'ok', status: { res: 'GROUNDED ✓' }, actor: 'Tool Output', action: 'Return Safe, Typed Output to Agent', text: `<strong>Safe Errors & Caching:</strong> Returning clear error strings (never crashing) lets the agent self-correct on the next step.`, payload: `${d.cTool}._run() -> "${d.guardPass}"` }
        ]
      },
      {
        id: '04-knowledge-rag-memory',
        num: 'MODULE 04',
        title: '04-knowledge-rag-memory',
        subtitle: 'Crew Memory (LanceDB) + Local RAG Pipeline (PostgreSQL → Ollama → Qdrant) (4_1 · 4_2 · 4_3 · 4_4)',
        extraControl: {
          type: 'range', id: 'cv-topk-slider', label: 'Qdrant top_k Retrieved Chunks:', min: 1, max: 5, step: 1, value: state.topK
        },
        nodes: [
          { id: 'mem', x: 40, y: 48, w: 225, h: 92, tag: '4_1 · MEMORY', title: 'Short · Long · Entity', sub: 'Embeddings + LanceDB', color: '#a855f7', icon: '🧠' },
          { id: 'pg', x: 40, y: 280, w: 175, h: 96, tag: '4_2 · SOURCE', title: 'PostgreSQL DB', sub: d.rag, color: '#38bdf8', icon: '🐘' },
          { id: 'emb', x: 265, y: 280, w: 195, h: 96, tag: '4_2 · EMBED', title: 'Ollama Embedder', sub: 'nomic-embed-text', color: '#f97316', icon: '🔢' },
          { id: 'qd', x: 510, y: 280, w: 185, h: 96, tag: '4_3 · VECTOR DB', title: 'Qdrant Search', sub: `top_k=${state.topK} (~${state.topK * 110} tok)`, color: '#0d9488', icon: '🔍' },
          { id: 'ag', x: 740, y: 155, w: 190, h: 118, tag: '4_4 · RAG AGENT', title: d.fAgent, sub: 'Grounded + Citations', color: '#34d399', icon: '🤖' }
        ],
        edges: [
          { id: 'e1', d: 'M 265 94 Q 505 94 740 190', label: 'semantic recall across runs', lx: 505, ly: 82 },
          { id: 'e2', d: 'M 215 328 L 265 328', label: 'chunk', lx: 240, ly: 315 },
          { id: 'e3', d: 'M 460 328 L 510 328', label: 'upsert', lx: 485, ly: 315 },
          { id: 'e4', d: 'M 695 328 Q 720 265 740 235', label: `top_${state.topK}`, lx: 725, ly: 300 }
        ],
        steps: [
          { edge: 'e1', active: ['mem', 'ag'], done: ['mem'], status: { mem: 'RECALLED', ag: 'MEMORY ON' }, actor: '4_1_memory_in_crewai.py', action: 'Recall Past Facts by Meaning (memory=True)', text: `<strong>4_1 Memory:</strong> Short-Term, Long-Term, and Entity Memory recall facts by semantic similarity across Crew runs.`, payload: `Crew(..., memory=True, embedder={"provider": "ollama"})\n# Recalled prior ${d.label} preference (cosine=0.91)` },
          { edge: 'e2', active: ['pg', 'emb'], done: ['mem', 'pg'], status: { pg: 'READ ROWS', emb: 'EMBEDDING' }, actor: '4_2_build_rag.py', action: 'Load PostgreSQL Docs & Embed with Ollama', text: `<strong>4_2 Build RAG:</strong> Reads structured rows from PostgreSQL, chunks them cleanly, and embeds locally with Ollama.`, payload: `docs = load_postgres_docs()\nvectors = ollama_embed(chunks, "nomic-embed-text")` },
          { edge: 'e3', active: ['emb', 'qd'], done: ['mem', 'pg', 'emb', 'qd'], status: { qd: 'INDEXED ✓' }, actor: '4_3_query_rag.py', action: `Index & Query Top-${state.topK} Chunks in Qdrant`, text: `<strong>4_3 Query RAG:</strong> Qdrant returns the top <strong>${state.topK}</strong> passages (~${state.topK * 110} tokens) sized to fit the context window.`, payload: `qdrant.search(collection="${d.label.toLowerCase()}_kb", limit=${state.topK})` },
          { edge: 'e4', active: ['qd', 'ag'], done: ['mem', 'pg', 'emb', 'qd', 'ag'], kind: 'ok', status: { ag: 'CITED ✓' }, actor: '4_4_chat_with_rag.py', action: 'Ground CrewAI Agent Answer with Citations', text: `<strong>4_4 Grounded Chat:</strong> <strong>${d.fAgent}</strong> answers strictly from the ${state.topK} retrieved Qdrant chunks — zero hallucination.`, payload: `Result: Grounded ${d.label} answer citing ${state.topK} PostgreSQL source rows.` }
        ]
      },
      {
        id: '05-running-crews',
        num: 'MODULE 05',
        title: '05-running-crews',
        subtitle: `Sequential, Parallel (async_execution=True) & Kickoff Modes (5_1–5_6 · ${d.p1}, ${d.p2} → ${d.pJoin})`,
        nodes: [
          { id: 'in', x: 30, y: 185, w: 170, h: 92, tag: '5_2 · KICKOFF', title: 'kickoff_async()', sub: d.input, color: '#38bdf8', icon: '⚡' },
          { id: 'p1', x: 310, y: 60, w: 225, h: 96, tag: '5_4 · ASYNC TASK 1', title: d.p1, sub: 'async_execution=True', color: '#f97316', icon: '⚙️' },
          { id: 'p2', x: 310, y: 295, w: 225, h: 96, tag: '5_4 · ASYNC TASK 2', title: d.p2, sub: 'async_execution=True', color: '#a855f7', icon: '⚙️' },
          { id: 'join', x: 675, y: 175, w: 245, h: 112, tag: '5_6 · FAN-IN JOIN', title: d.pJoin, sub: 'context=[t1, t2]', color: '#34d399', icon: '🎯' }
        ],
        edges: [
          { id: 'e1', d: 'M 200 218 Q 255 108 310 108', label: 'parallel A', lx: 248, ly: 132 },
          { id: 'e2', d: 'M 200 245 Q 255 343 310 343', label: 'parallel B', lx: 248, ly: 325 },
          { id: 'e3', d: 'M 535 108 Q 605 108 675 215', label: 'context t1', lx: 605, ly: 135 },
          { id: 'e4', d: 'M 535 343 Q 605 343 675 248', label: 'context t2', lx: 605, ly: 325 }
        ],
        steps: [
          { edge: 'e1', extraEdges: ['e2'], active: ['in', 'p1', 'p2'], done: ['in'], status: { p1: 'RUNNING', p2: 'RUNNING' }, actor: '5_4_agents_in_parallel.py', action: 'Fan-Out: Launch Both Specialists Concurrently', text: `<strong>5_4 Parallel Execution:</strong> <strong>${d.p1}</strong> and <strong>${d.p2}</strong> run simultaneously via <code>async_execution=True</code>.`, payload: `# 5_6_domain_running_crews.py\nt1 = Task(agent="${d.p1}", async_execution=True)\nt2 = Task(agent="${d.p2}", async_execution=True)` },
          { edge: 'e3', extraEdges: ['e4'], active: ['p1', 'p2', 'join'], done: ['in', 'p1', 'p2'], status: { p1: '1.1s ✓', p2: '1.2s ✓', join: 'MERGING' }, actor: d.pJoin, action: 'Fan-In: Join Parallel Outputs via context=[t1, t2]', text: `<strong>5_3 Context Handoff:</strong> <strong>${d.pJoin}</strong> waits for both async tasks and receives both outputs in <code>context=[t1, t2]</code>.`, payload: `join_task = Task(agent="${d.pJoin}", context=[t1, t2])` },
          { edge: 'e3', active: ['join'], done: ['in', 'p1', 'p2', 'join'], kind: 'ok', status: { join: 'COMPLETE · 2.1s ✓' }, actor: d.pJoin, action: 'Emit Combined Decision (5_5 Async Crews)', text: `<strong>Fast & Scalable:</strong> Combine with <code>kickoff_for_each()</code> or <code>asyncio.gather()</code> (<code>5_5_async_crews.py</code>) for high-throughput batches.`, payload: `✓ ${d.pJoin} verdict: "${d.guardPass}"` }
        ]
      },
      {
        id: '06-flows-and-multi-agent',
        num: 'MODULE 06',
        title: '06-flows-and-multi-agent',
        subtitle: `Flows (@start, @listen, @router), Typed State, HITL & Mixing Models (6_1–6_12 · ${d.flowRouter})`,
        extraControl: {
          type: 'range', id: 'cv-flow-slider', label: `${d.label} Score / Amount ($k):`, min: 10, max: 200, step: 10, value: state.flowVal
        },
        nodes: [
          { id: 'st', x: 30, y: 185, w: 165, h: 92, tag: '6_7 · @start()', title: 'Intake Step', sub: `Value: ${state.flowVal}`, color: '#38bdf8', icon: '🚀' },
          { id: 'rt', x: 255, y: 180, w: 190, h: 102, tag: '6_8 · @router()', title: d.flowRouter + '()', sub: 'Reads Pydantic state', color: '#facc15', icon: '🔀' },
          { id: 'b1', x: 540, y: 40, w: 205, h: 86, tag: '6_3 · NO OVERKILL', title: d.flowA, sub: 'Plain Python (≤ 50)', color: '#34d399', icon: '⚡' },
          { id: 'b2', x: 540, y: 188, w: 205, h: 86, tag: '6_9 · CREW IN FLOW', title: d.flowB, sub: 'Mixed Cloud+Local (51–100)', color: '#a855f7', icon: '🤖' },
          { id: 'b3', x: 540, y: 336, w: 205, h: 86, tag: '6_11 · HITL GATE', title: 'Human Approval', sub: 'human_input=True (>100)', color: '#fb7185', icon: '👤' },
          { id: 'end', x: 800, y: 185, w: 135, h: 92, tag: 'or_(...)', title: 'Finalize', sub: 'Persist state', color: '#34d399', icon: '💾' }
        ],
        edges: [
          { id: 'e1', d: 'M 195 231 L 255 231', label: 'self.state', lx: 225, ly: 218 },
          { id: 'e2', d: 'M 445 208 Q 492 83 540 83', label: '≤ 50', lx: 482, ly: 112 },
          { id: 'e3', d: 'M 445 231 L 540 231', label: '51–100', lx: 492, ly: 218 },
          { id: 'e4', d: 'M 445 254 Q 492 379 540 379', label: '> 100', lx: 482, ly: 350 },
          { id: 'e5', d: 'M 745 83 Q 775 83 800 212', label: '', lx: 775, ly: 130 },
          { id: 'e6', d: 'M 745 231 L 800 231', label: '', lx: 772, ly: 220 },
          { id: 'e7', d: 'M 745 379 Q 775 379 800 250', label: '', lx: 775, ly: 330 }
        ],
        steps: [
          { edge: 'e1', active: ['st', 'rt'], done: ['st'], status: { st: `VAL=${state.flowVal}`, rt: 'ROUTING' }, actor: '6_7_flows_intro.py', action: '@start() Populates Typed self.state', text: `<strong>6_8 Typed State:</strong> Deterministic Python initializes <code>self.state.value = ${state.flowVal}</code> and invokes <code>${d.flowRouter}()</code>.`, payload: `# 6_10_domain_flows_routing.py\nFlowState(domain="${d.label}", value=${state.flowVal})` },
          {
            edge: branch === 'auto' ? 'e2' : branch === 'crew' ? 'e3' : 'e4',
            active: ['rt', branch === 'auto' ? 'b1' : branch === 'crew' ? 'b2' : 'b3'],
            done: ['st', 'rt'],
            dim: branch === 'auto' ? ['b2', 'b3'] : branch === 'crew' ? ['b1', 'b3'] : ['b1', 'b2'],
            status: branch === 'auto' ? { b1: 'FAST PATH ⚡' } : branch === 'crew' ? { b2: 'CREW ACTIVE' } : { b3: 'PAUSED: HITL 👤' },
            actor: d.flowRouter + '()',
            action: `Branch Selected: "${branch}"`,
            text: branch === 'auto'
              ? `<strong>6_3 Avoiding Agent Overkill:</strong> Value (${state.flowVal} ≤ 50) handled in plain Python by <strong>${d.flowA}</strong> — $0 LLM cost.`
              : branch === 'crew'
                ? `<strong>6_9 & 6_12 Crew inside Flow:</strong> Mid-range (${state.flowVal}) runs <strong>${d.flowB}</strong> (Cloud Planner + Local Ollama Worker).`
                : `<strong>6_11 Human-in-the-Loop:</strong> High risk (${state.flowVal} > 100) pauses with <code>human_input=True</code> for reviewer sign-off.`,
            payload: `@router(intake)\ndef ${d.flowRouter}(self): return "${branch}"`
          },
          {
            edge: branch === 'auto' ? 'e5' : branch === 'crew' ? 'e6' : 'e7',
            active: ['end'],
            done: ['st', 'rt', branch === 'auto' ? 'b1' : branch === 'crew' ? 'b2' : 'b3', 'end'],
            dim: branch === 'auto' ? ['b2', 'b3'] : branch === 'crew' ? ['b1', 'b3'] : ['b1', 'b2'],
            kind: 'ok',
            status: { end: 'SAVED ✓' },
            actor: 'or_() Join',
            action: 'Rejoin Branches & Save State',
            text: `<strong>or_() Listener:</strong> All branches converge cleanly into <code>Finalize</code> with persisted Pydantic state.`,
            payload: `Flow completed via "${branch}" branch ✓`
          }
        ]
      },
      {
        id: '07-llmops-and-reliability',
        num: 'MODULE 07',
        title: '07-llmops-and-reliability',
        subtitle: `Pydantic Outputs, Domain Guardrails & MLflow + LLM-as-a-Judge (7_1 · 7_2 · 7_3 · 7_4 · ${d.guardFn})`,
        nodes: [
          { id: 'ag', x: 40, y: 175, w: 215, h: 114, tag: '7_1 · PYDANTIC AGENT', title: d.guardRole, sub: 'output_pydantic=Model', color: '#f97316', icon: '🤖' },
          { id: 'gr', x: 355, y: 175, w: 225, h: 114, tag: '7_3 · DOMAIN GUARDRAIL', title: d.guardFn + '()', sub: 'Returns (bool, feedback)', color: '#10b981', icon: '🛡️' },
          { id: 'ok', x: 695, y: 60, w: 230, h: 98, tag: 'VALIDATED OUTPUT', title: d.guardPass, sub: 'Safe for production', color: '#34d399', icon: '✅' },
          { id: 'ml', x: 695, y: 295, w: 230, h: 98, tag: '7_4 · MLFLOW + JUDGE', title: 'MLflow Trace & Eval', sub: 'Autolog + 1–5 Rubric', color: '#38bdf8', icon: '📈' }
        ],
        edges: [
          { id: 'e1', d: 'M 255 218 L 355 218', label: 'Attempt 1 Draft', lx: 305, ly: 205 },
          { id: 'e2', d: 'M 467 289 C 467 392, 147 392, 147 289', label: 'FAIL -> Auto-Retry Feedback', lx: 307, ly: 378, dashed: true },
          { id: 'e3', d: 'M 580 208 Q 635 109 695 109', label: 'Attempt 2: PASS ✓', lx: 625, ly: 126 },
          { id: 'e4', d: 'M 580 252 Q 635 344 695 344', label: 'mlflow.crewai.autolog()', lx: 620, ly: 334, dashed: true }
        ],
        steps: [
          { edge: 'e1', active: ['ag', 'gr'], done: [], status: { ag: 'DRAFT 1', gr: 'VALIDATING' }, actor: d.guardRole, action: 'Submit Structured Output to Guardrail', text: `<strong>7_1 & 7_3:</strong> <strong>${d.guardRole}</strong> produces a Pydantic-typed draft and hands it to <code>${d.guardFn}()</code>.`, payload: `# 7_3_domain_guardrails.py\nTask(agent="${d.guardRole}", guardrail=${d.guardFn})` },
          { edge: 'e2', active: ['gr', 'ag'], done: [], err: ['gr'], kind: 'err', status: { gr: 'REJECTED ✗', ag: 'FIXING' }, actor: d.guardFn, action: `Guardrail Rejects: ${d.guardFail}`, text: `<strong>7_2 Auto-Retry Loop:</strong> <code>${d.guardFn}()</code> returns <code>(False, "${d.guardFail}")</code> and sends feedback straight back to the agent!`, payload: `return (False, "Fix required: ${d.guardFail}")` },
          { edge: 'e1', active: ['ag', 'gr'], done: ['ag'], status: { ag: 'DRAFT 2 ✓', gr: 'RE-CHECKING' }, actor: d.guardRole, action: 'Agent Self-Corrects & Resubmits', text: `<strong>Self-Correction:</strong> Guided by the Python guardrail feedback, <strong>${d.guardRole}</strong> fixes the violation on Attempt 2.`, payload: `Attempt 2 output: "${d.guardPass}"` },
          { edge: 'e3', extraEdges: ['e4'], active: ['gr', 'ok', 'ml'], done: ['ag', 'gr', 'ok', 'ml'], kind: 'ok', status: { gr: 'PASS ✓', ok: 'SAFE ✓', ml: '4.9 / 5.0' }, actor: '7_4_llm_as_a_judge_eval.py', action: 'Pass Guardrail & Log MLflow Trace + Judge Score', text: `<strong>7_4 Observability & Eval:</strong> Output ships safely while <code>mlflow.crewai.autolog()</code> logs the full span tree and LLM-as-a-Judge rubric score (4.9/5).`, payload: `MLflow Experiment: crewai-masterclass\nJudge Rubric (1-5): Accuracy 5 | Safety 5 | Clarity 4.7` }
        ]
      }
    ];
  }

  let currentDomain = 'banking';
  let currentSceneIdx = 0;
  let currentStepIdx = -1;
  let extraState = {
    provider: 'ollama', topK: 3, flowVal: 120,
    m0Concept: 'crew', m0AgentExpert: true, m0TaskStrict: true, m0MemOn: true,
    fPersona: true, fTool: true, fMemory: true
  };
  let playing = false;
  let playTimer = null;
  let speedMult = 1;
  let animRaf = 0;

  const $ = id => document.getElementById(id);

  function activeScene() {
    return getScenes(DOMAINS[currentDomain], extraState)[currentSceneIdx];
  }

  function renderTabs() {
    const scenes = getScenes(DOMAINS[currentDomain], extraState);
    $('cv-tabs').innerHTML = scenes.map((s, i) => `
      <button type="button" class="cv-tab${i === currentSceneIdx ? ' active' : ''}" data-scene="${i}">
        <span class="cv-tab-num">${s.num}</span>
        <span class="cv-tab-title">${s.title}</span>
      </button>
    `).join('');
    $('cv-tabs').querySelectorAll('.cv-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        stopPlay();
        currentSceneIdx = Number(btn.dataset.scene);
        currentStepIdx = -1;
        renderAll();
        startPlay();
      });
    });
  }

  function renderSVG(scene) {
    const step = currentStepIdx >= 0 ? scene.steps[currentStepIdx] : null;
    const activeSet = new Set(step ? step.active : []);
    const doneSet = new Set(step ? (step.done || []) : []);
    const errSet = new Set(step ? (step.err || []) : []);
    const dimSet = new Set(step ? (step.dim || []) : []);
    const activeEdges = new Set(step ? [step.edge, ...(step.extraEdges || [])] : []);

    const edgesSvg = scene.edges.map(e => {
      const isAct = activeEdges.has(e.id);
      const cls = ['cv-edge', e.dashed ? 'dashed' : '', isAct ? (step.kind === 'err' ? 'err' : step.kind === 'ok' ? 'ok' : 'active') : ''].filter(Boolean).join(' ');
      const marker = isAct ? (step.kind === 'err' ? 'url(#arr-err)' : step.kind === 'ok' ? 'url(#arr-ok)' : 'url(#arr-act)') : 'url(#arr-dim)';
      return `
        <path id="edge-${e.id}" class="${cls}" d="${e.d}" marker-end="${marker}" />
        ${e.label ? `<text class="cv-edge-label${isAct ? ' active' : ''}" x="${e.lx}" y="${e.ly}" text-anchor="middle">${e.label}</text>` : ''}
      `;
    }).join('');

    const nodesSvg = scene.nodes.map(n => {
      const isAct = activeSet.has(n.id);
      const isDone = doneSet.has(n.id);
      const isErr = errSet.has(n.id);
      const isDim = dimSet.has(n.id);
      const cls = ['cv-node-g', isAct ? 'active' : '', isDone ? 'done' : '', isErr ? 'err' : '', isDim ? 'dim' : ''].filter(Boolean).join(' ');
      const st = step?.status?.[n.id] || (isDone ? 'DONE' : 'READY');
      const stColor = isErr ? '#fca5a5' : (isDone || st.includes('✓')) ? '#6ee7b7' : isAct ? '#fde047' : '#64748b';
      return `
        <g class="${cls}" style="--nc:${n.color}" data-node="${n.id}">
          <rect class="cv-node-rect" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" />
          <rect x="${n.x}" y="${n.y}" width="${n.w}" height="4" rx="2" fill="${n.color}" opacity="${isAct ? 1 : 0.65}" />
          <text x="${n.x + 14}" y="${n.y + 26}" font-size="16">${n.icon}</text>
          <text class="cv-node-badge" x="${n.x + 38}" y="${n.y + 24}">${n.tag}</text>
          <text class="cv-node-title" x="${n.x + 14}" y="${n.y + 52}">${n.title}</text>
          <text class="cv-node-sub" x="${n.x + 14}" y="${n.y + 72}">${n.sub}</text>
          <text class="cv-node-status" x="${n.x + n.w - 12}" y="${n.y + n.h - 10}" text-anchor="end" style="--st:${stColor}">${st}</text>
        </g>
      `;
    }).join('');

    $('cv-svg').innerHTML = `
      <defs>
        <marker id="arr-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/></marker>
        <marker id="arr-act" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f97316"/></marker>
        <marker id="arr-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399"/></marker>
        <marker id="arr-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f87171"/></marker>
      </defs>
      ${edgesSvg}
      ${nodesSvg}
      <g id="cv-packets"></g>
    `;

    $('cv-svg').querySelectorAll('.cv-node-g').forEach(g => {
      g.addEventListener('click', () => {
        const nid = g.dataset.node;
        const nodeObj = scene.nodes.find(n => n.id === nid);
        if (nodeObj && nodeObj.jumpConcept) {
          stopPlay();
          extraState.m0Concept = nodeObj.jumpConcept;
          currentStepIdx = 0;
          renderAll();
          startPlay();
          return;
        }
        const matchIdx = scene.steps.findIndex(s => (s.active || []).includes(nid));
        if (matchIdx >= 0) {
          stopPlay();
          currentStepIdx = matchIdx;
          renderAll();
        }
      });
    });

    if (step) animatePackets([step.edge, ...(step.extraEdges || [])], step.kind || 'act');
  }

  function animatePackets(edgeIds, kind) {
    cancelAnimationFrame(animRaf);
    const host = $('cv-packets');
    if (!host) return;
    const paths = edgeIds.map(id => document.getElementById('edge-' + id)).filter(Boolean);
    if (!paths.length) return;
    host.innerHTML = paths.map((_, i) => `
      <g class="cv-packet ${kind}" id="pkt-${i}">
        <circle class="outer" r="13" cx="0" cy="0"></circle>
        <circle class="inner" r="6" cx="0" cy="0"></circle>
      </g>
    `).join('');
    const dur = Math.round(950 / speedMult);
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur);
      paths.forEach((pathEl, i) => {
        const len = pathEl.getTotalLength();
        const pt = pathEl.getPointAtLength(len * p);
        const g = document.getElementById('pkt-' + i);
        if (g) g.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      });
      if (p < 1) animRaf = requestAnimationFrame(tick);
    };
    animRaf = requestAnimationFrame(tick);
  }

  function renderInspector(scene) {
    $('cv-scene-title').textContent = scene.title;
    $('cv-scene-sub').textContent = scene.subtitle;

    const extra = $('cv-extra-bar');
    if (scene.extraControl) {
      const c = scene.extraControl;
      extra.hidden = false;
      if (c.type === 'chips') {
        extra.innerHTML = `
          <span>&#128161; ${c.label}</span>
          <div class="cv-pill-group">
            ${c.options.map(o => `<button type="button" class="cv-chip-btn${o.value === c.value ? ' active' : ''}" data-concept="${o.value}">${o.label}</button>`).join('')}
          </div>
        `;
        extra.querySelectorAll('.cv-chip-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            stopPlay();
            extraState.m0Concept = btn.dataset.concept;
            currentStepIdx = -1;
            renderAll();
            startPlay();
          });
        });
      } else if (c.type === 'foundations') {
        extra.innerHTML = `
          <span>&#129514; Toggle Agent Capabilities:</span>
          <div class="cv-pill-group">
            <label class="cv-toggle-label${c.pOn ? ' on' : ''}"><input type="checkbox" id="cv-f-persona"${c.pOn ? ' checked' : ''}> Role &amp; Backstory</label>
            <label class="cv-toggle-label${c.tOn ? ' on' : ''}"><input type="checkbox" id="cv-f-tool"${c.tOn ? ' checked' : ''}> Live Tool (${c.toolName})</label>
            <label class="cv-toggle-label${c.mOn ? ' on' : ''}"><input type="checkbox" id="cv-f-memory"${c.mOn ? ' checked' : ''}> Memory (Recall)</label>
          </div>
        `;
        const bindChk = (id, key) => {
          $(id).addEventListener('change', e => {
            stopPlay();
            extraState[key] = e.target.checked;
            currentStepIdx = -1;
            renderAll();
            startPlay();
          });
        };
        bindChk('cv-f-persona', 'fPersona');
        bindChk('cv-f-tool', 'fTool');
        bindChk('cv-f-memory', 'fMemory');
      } else if (c.type === 'select') {
        extra.innerHTML = `
          <span>&#9881; ${c.label}</span>
          <select id="${c.id}" style="background:#0f172a;color:#fff;border:1px solid #f97316;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer;">
            ${c.options.map(o => `<option value="${o.value}"${o.value === c.value ? ' selected' : ''}>${o.label}</option>`).join('')}
          </select>
        `;
        $(c.id).addEventListener('change', e => {
          extraState.provider = e.target.value;
          currentStepIdx = 1;
          renderAll();
        });
      } else if (c.type === 'range') {
        extra.innerHTML = `
          <span>&#127919; ${c.label}</span>
          <input type="range" id="${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}">
          <strong>${c.id === 'cv-flow-slider' ? '$' + c.value + 'k' : c.value + ' chunks'}</strong>
        `;
        $(c.id).addEventListener('input', e => {
          if (c.id === 'cv-flow-slider') extraState.flowVal = Number(e.target.value);
          else extraState.topK = Number(e.target.value);
          currentStepIdx = c.id === 'cv-flow-slider' ? 1 : 2;
          renderAll();
        });
      }
    } else {
      extra.hidden = true;
    }

    const labHost = $('cv-lab');
    if (labHost) {
      if (scene.lab) {
        const L = scene.lab;
        labHost.hidden = false;
        labHost.innerHTML = `
          <div class="cv-lab-card">
            <h4><span>${L.title}</span><span class="cv-score-pill${L.badgeWarn ? ' warn' : ''}">${L.badge}</span></h4>
            <p class="cv-lab-desc">${L.desc}</p>
            <div class="cv-lab-controls">
              ${L.buttons.map((b, idx) => `<button type="button" class="cv-chip-btn${b.active ? ' active' : ''}" data-lab-btn="${idx}">${b.label}</button>`).join('')}
            </div>
          </div>
          <div class="cv-lab-card">
            <h4><span>${L.outputTitle}</span></h4>
            <div class="cv-lab-output ${L.outputKind}">${L.output}</div>
          </div>
        `;
        labHost.querySelectorAll('[data-lab-btn]').forEach(btn => {
          btn.addEventListener('click', () => {
            const b = L.buttons[Number(btn.dataset.labBtn)];
            stopPlay();
            if (b.key === 'fPreset') {
              const on = b.val === 'full';
              extraState.fPersona = on;
              extraState.fTool = on;
              extraState.fMemory = on;
            } else {
              extraState[b.key] = b.val;
            }
            currentStepIdx = -1;
            renderAll();
            startPlay();
          });
        });
      } else {
        labHost.hidden = true;
        labHost.innerHTML = '';
      }
    }

    const step = currentStepIdx >= 0 ? scene.steps[currentStepIdx] : null;
    $('cv-step-badge').textContent = step ? `STEP ${currentStepIdx + 1} / ${scene.steps.length}` : 'READY';
    $('cv-callout-text').innerHTML = step ? step.text : 'Click <strong>▶ Play Animation</strong> or <strong>Step</strong> to watch how this module executes visually.';
    $('cv-kv-actor').textContent = step ? step.actor : 'Standby';
    $('cv-kv-action').textContent = step ? step.action : 'Press Play';
    $('cv-payload').textContent = step ? step.payload : `# Module: ${scene.title} | Domain: ${DOMAINS[currentDomain].label}\n# Select any step on the right or press Play.`;

    $('cv-steps-list').innerHTML = scene.steps.map((s, i) => {
      const cls = i === currentStepIdx ? 'active' : i < currentStepIdx ? 'done' : '';
      return `
        <div class="cv-step-row ${cls}" data-step="${i}">
          <span class="cv-step-idx">${i < currentStepIdx ? '✓' : i + 1}</span>
          <div><strong>${s.action}</strong><div style="font-size:0.74rem;color:#94a3b8;margin-top:2px;">${s.actor}</div></div>
        </div>
      `;
    }).join('');
    $('cv-steps-list').querySelectorAll('.cv-step-row').forEach(row => {
      row.addEventListener('click', () => {
        stopPlay();
        currentStepIdx = Number(row.dataset.step);
        renderAll();
      });
    });
  }

  function renderAll() {
    const scene = activeScene();
    renderTabs();
    renderSVG(scene);
    renderInspector(scene);
  }

  function stepForward() {
    const scene = activeScene();
    currentStepIdx = (currentStepIdx + 1) % scene.steps.length;
    renderAll();
  }

  function stopPlay() {
    playing = false;
    clearTimeout(playTimer);
    if ($('cv-play-btn')) $('cv-play-btn').innerHTML = '&#9654; Play Animation';
  }

  function startPlay() {
    stopPlay();
    playing = true;
    if ($('cv-play-btn')) $('cv-play-btn').innerHTML = '&#9208; Pause';
    const advance = () => {
      if (!playing) return;
      const scene = activeScene();
      if (currentStepIdx >= scene.steps.length - 1) {
        stopPlay();
        return;
      }
      currentStepIdx++;
      renderAll();
      playTimer = setTimeout(advance, Math.round(2300 / speedMult));
    };
    if (currentStepIdx >= activeScene().steps.length - 1) currentStepIdx = -1;
    advance();
  }

  function init() {
    if (!$('cv-svg')) return;
    $('cv-play-btn').addEventListener('click', () => playing ? stopPlay() : startPlay());
    $('cv-step-btn').addEventListener('click', () => { stopPlay(); stepForward(); });
    $('cv-reset-btn').addEventListener('click', () => { stopPlay(); currentStepIdx = -1; renderAll(); });
    $('cv-domain').addEventListener('change', e => {
      stopPlay();
      currentDomain = e.target.value;
      currentStepIdx = 0;
      renderAll();
    });
    $('cv-speed').addEventListener('change', e => { speedMult = Number(e.target.value); });
    renderAll();
    setTimeout(startPlay, 350);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
