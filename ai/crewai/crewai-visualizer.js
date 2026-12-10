/* CrewAI Pictorial Visual Studio — Beginner-Friendly Interactive Learning Lab */
(() => {
  'use strict';

  const STORAGE_KEY = 'tinitiate_crewai_demo_progress_v1';

  const DOMAINS = {
    banking: {
      label: 'Banking',
      input: 'Wire Transfer #W-882 ($18,500)',
      shortInput: 'Wire #W-882 ($18.5k)',
      a1: 'Fraud Monitor', a2: 'Compliance Analyst', a3: 'Branch Manager',
      tool: 'AccountLimitTool', shortTool: 'AccountLimit', rag: 'KYC Policy KB',
      guardFail: 'Missing AML Risk Score', guardPass: 'AML Verified · BLOCK'
    },
    retail: {
      label: 'Retail',
      input: 'Order #904 Return & Restock',
      shortInput: 'Order #904 Return',
      a1: 'Inventory Analyst', a2: 'Pricing Strategist', a3: 'Store Ops Lead',
      tool: 'InventoryLookupTool', shortTool: 'InventoryTool', rag: '30-Day Return Policy',
      guardFail: 'Exceeded $500 Refund Cap', guardPass: 'Within Policy · APPROVE'
    },
    medical: {
      label: 'Medical',
      input: 'Patient Rx Interaction Check',
      shortInput: 'Patient Rx Check',
      a1: 'Triage Nurse Agent', a2: 'Pharmacist Agent', a3: 'Care Coordinator',
      tool: 'DrugInteractionTool', shortTool: 'DrugCheckTool', rag: 'Clinical Guidelines KB',
      guardFail: 'Missing Clinician Disclaimer', guardPass: 'Disclaimer Added · SAFE'
    },
    education: {
      label: 'Education',
      input: 'Student Essay & Study Plan',
      shortInput: 'Essay & Study Plan',
      a1: 'Rubric Grader', a2: 'Curriculum Coach', a3: 'Academic Dean',
      tool: 'GradebookLookupTool', shortTool: 'GradebookTool', rag: 'Syllabus & Rubrics KB',
      guardFail: 'Missing Practice Drills', guardPass: '2 Drills Included · READY'
    }
  };

  const PRIMER_BLOCKS = [
    {
      id: 'agent', icon: '🤖', tag: 'THE WORKER', name: 'Agent', color: '#f97316',
      analogy: 'A specialist teammate with a clear job title',
      detail: 'An <strong>Agent</strong> is an AI worker given a <code>role</code> (job title), a <code>goal</code> (what success looks like), and a <code>backstory</code> (experience & style). Instead of one generic chatbot doing everything, you hire focused specialists.',
      scenes: [0, 1], jumpScene: 0
    },
    {
      id: 'task', icon: '📋', tag: 'THE ASSIGNMENT', name: 'Task', color: '#38bdf8',
      analogy: 'A sticky note describing one concrete job',
      detail: 'A <strong>Task</strong> tells an Agent <em>what to do</em> (<code>description</code>) and <em>what the finished result must look like</em> (<code>expected_output</code>). You can pass one task\'s answer to the next using <code>context=[prev_task]</code>.',
      scenes: [2, 3], jumpScene: 2
    },
    {
      id: 'tool', icon: '🛠️', tag: 'THE HANDS', name: 'Tool', color: '#0d9488',
      analogy: 'The calculator, phone, or database on their desk',
      detail: 'An AI model alone can only guess from training data. A <strong>Tool</strong> gives an Agent hands — letting it search the web, query a live database, read PDFs, or call an external <code>MCP</code> server for real facts.',
      scenes: [0, 1, 5], jumpScene: 5
    },
    {
      id: 'crew', icon: '👥', tag: 'THE TEAM', name: 'Crew', color: '#a855f7',
      analogy: 'The whole team collaborating on a project',
      detail: 'A <strong>Crew</strong> combines your Agents + Tasks and chooses how they coordinate: <code>Process.sequential</code> (assembly line), <code>async_execution=True</code> (parallel), or <code>Process.hierarchical</code> (manager delegates).',
      scenes: [2, 3, 4], jumpScene: 2
    },
    {
      id: 'flow', icon: '🔀', tag: 'THE TRAFFIC COP', name: 'Flow & Safety', color: '#34d399',
      analogy: 'Strict business rules, approvals & quality checks',
      detail: 'A <strong>Flow</strong> wraps your Crews in predictable Python code: <code>@router()</code> sends cheap cases down fast paths, <code>human_input=True</code> pauses for a human boss, and <code>guardrail</code> auto-fixes mistakes before anyone sees them.',
      scenes: [6, 7], jumpScene: 6
    }
  ];

  const GLOSSARY = [
    { key: 'agent', term: 'Agent', code: 'Agent(role, goal, backstory)', def: 'An AI specialist with a defined job, personality, and optional tools. Like hiring a Fraud Analyst instead of asking a random person to do everything.', analogy: 'Analogy: A specialist employee on your team.' },
    { key: 'task', term: 'Task', code: 'Task(description, expected_output)', def: 'One specific piece of work assigned to an Agent, with clear instructions and the exact format you expect back.', analogy: 'Analogy: A clear ticket or sticky-note assignment.' },
    { key: 'tool', term: 'Tool (BaseTool)', code: 'tools=[MyTool()]', def: 'A Python function or API an Agent can call to look up live facts, run math, or read files instead of guessing.', analogy: 'Analogy: Giving your teammate a calculator and database access.' },
    { key: 'crew', term: 'Crew', code: 'Crew(agents=[...], tasks=[...])', def: 'A group of Agents and Tasks working together under a chosen coordination style (Sequential, Parallel, or Hierarchical).', analogy: 'Analogy: A project team working toward one deliverable.' },
    { key: 'react', term: 'ReAct Loop', code: 'Think → Act → Observe', def: 'Short for "Reason + Act". The AI thinks about what it needs, calls a tool (Act), reads the real result (Observe), and repeats until it has a verified answer.', analogy: 'Analogy: Checking the fridge before writing a grocery list.' },
    { key: 'kickoff', term: 'Kickoff', code: 'crew.kickoff(inputs={...})', def: 'The "Go!" button that starts a Crew or Flow with your starting input data and returns the final CrewOutput.', analogy: 'Analogy: Blowing the starting whistle on a relay race.' },
    { key: 'context', term: 'Task Context', code: 'context=[task1]', def: 'Automatically passes the finished output of earlier Task(s) into a later Task so the next Agent builds on its teammate\'s work.', analogy: 'Analogy: Handing a completed folder to the next desk.' },
    { key: 'sequential', term: 'Sequential Process', code: 'Process.sequential', def: 'Runs Tasks one by one in order (1 → 2 → 3). Simple, predictable, and easy to debug.', analogy: 'Analogy: A factory assembly line or relay race.' },
    { key: 'parallel', term: 'Parallel / Async Tasks', code: 'async_execution=True', def: 'Runs independent Tasks at the exact same time, then waits for all of them to finish before combining their results.', analogy: 'Analogy: Three chefs chopping veggies, boiling pasta, and making sauce simultaneously.' },
    { key: 'hierarchical', term: 'Hierarchical Process', code: 'Process.hierarchical', def: 'A Manager Agent reads the big goal, decides which specialist does what, checks their work, and approves the final answer.', analogy: 'Analogy: A project manager delegating to specialists and reviewing drafts.' },
    { key: 'rag', term: 'RAG (Retrieval-Augmented Generation)', code: 'Qdrant / Knowledge Base', def: 'Searches your private documents (PDFs, policies, manuals) for the most relevant paragraphs and hands them to the Agent before it answers.', analogy: 'Analogy: An open-book exam where the AI looks up the exact page first.' },
    { key: 'mcp', term: 'MCP (Model Context Protocol)', code: 'MCPServerAdapter', def: 'A universal plug-and-play standard that lets any AI Agent connect to external tools (databases, files, SaaS apps) without writing custom glue code.', analogy: 'Analogy: USB-C for AI tools — plug any server right in.' },
    { key: 'flow', term: 'CrewAI Flow & @router', code: '@start / @router / @listen', def: 'An event-driven Python workflow that controls exact if/else branching, shared state, and decides WHEN to call an AI Crew vs plain Python.', analogy: 'Analogy: Railway switches that route each train onto the right track.' },
    { key: 'hitl', term: 'Human-in-the-Loop (HITL)', code: 'human_input=True', def: 'Pauses the AI before a high-stakes action so a real human can inspect, approve, or give feedback.', analogy: 'Analogy: Requiring a manager\'s signature for purchases over $10,000.' },
    { key: 'guardrail', term: 'Guardrail', code: 'guardrail=check_fn', def: 'A Python safety check that inspects an Agent\'s draft output. If it breaks a rule, CrewAI sends your error message back so the Agent fixes itself automatically.', analogy: 'Analogy: An automated spellchecker & compliance inspector before sending an email.' },
    { key: 'memory', term: 'Memory', code: 'memory=True', def: 'Allows Agents to remember facts from earlier steps and past runs by meaning (semantic search) rather than starting from zero every time.', analogy: 'Analogy: A shared team notebook everyone can search.' },
    { key: 'pydantic', term: 'Pydantic Output', code: 'output_pydantic=Model', def: 'Forces the Agent to return clean, typed structured data (like JSON with exact fields) instead of messy free-form paragraphs.', analogy: 'Analogy: Asking someone to fill out a strict form instead of writing a random note.' }
  ];

  const CHEAT_SHEET = [
    { title: '💬 Plain LLM (No CrewAI)', desc: 'Best for simple one-off writing, summarizing text you already have, or brainstorming.', when: 'Use when: No live data or multi-step checks are needed.', scene: 1 },
    { title: '🤖 Single Agent + Tools', desc: 'One specialist that thinks, looks up live records via a Tool, and returns a grounded answer.', when: 'Use when: One job needs live API/DB facts.', scene: 0 },
    { title: '➡️ Sequential Crew', desc: '2–4 specialists pass work down an assembly line (Research → Draft → Polish).', when: 'Use when: Step B strictly depends on Step A.', scene: 2 },
    { title: '⚡ Parallel (Async) Crew', desc: 'Independent checks run simultaneously, then one final Agent merges everything.', when: 'Use when: Speed matters and checks don\'t depend on each other.', scene: 3 },
    { title: '👔 Hierarchical Crew', desc: 'A Manager Agent dynamically plans, delegates to specialists, and reviews quality.', when: 'Use when: Tasks are open-ended and need a supervisor.', scene: 4 },
    { title: '🔀 Flow + HITL + Guardrails', desc: 'Deterministic Python routing combined with Crews, human sign-off, and auto-retry safety.', when: 'Use when: Moving to production with strict rules & budgets.', scene: 6 }
  ];

  function termBtn(key, label) {
    return `<button type="button" class="cv-term-link" data-term="${key}">${label}</button>`;
  }

  function clip(str, max) {
    return str && str.length > max ? str.slice(0, max - 1) + '…' : (str || '');
  }

  function getScenes(d, opts) {
    const { loanAmt, hitlDecision, guardSimulateFail } = opts;
    const branch = loanAmt <= 50 ? 'auto' : loanAmt <= 100 ? 'crew' : 'hitl';

    const hitlSteps = hitlDecision === 'revise'
      ? [
          {
            edge: 'e4', active: ['rt', 'b3'], done: ['st', 'rt'], dim: ['b1', 'b2'], err: ['b3'], kind: 'err',
            status: { b3: 'REVISION ASKED ↩' }, actor: 'Human Reviewer', action: 'Human Requests Revision',
            plainText: `<strong>You clicked "Request Revision"!</strong> Because ${termBtn('hitl', 'Human-in-the-Loop')} paused the workflow, the reviewer caught an issue and sent feedback back before anything went live.`,
            devText: `<strong>HITL Revision:</strong> <code>human_input=True</code> captured reviewer feedback and looped back to re-run the analysis before finalizing.`,
            why: 'Why this matters: High-stakes AI decisions never execute blindly — humans stay in control.',
            plainBreakdown: 'In real life: Like a manager saying "Hold on, double-check the customer ID before we approve this wire."',
            payload: `human_feedback = "Please re-verify identity docs before sign-off."\n# Flow stays safe — nothing approved yet!`
          },
          {
            edge: 'e7', active: ['end'], done: ['st', 'rt', 'b3', 'end'], dim: ['b1', 'b2'], kind: 'ok',
            status: { end: 'REVISED & SAVED ✓' }, actor: 'or_() Join', action: 'Save Updated Decision',
            plainText: `<strong>Safely Updated:</strong> After the revision is logged, the workflow saves the final state cleanly so there is a full audit trail.`,
            devText: `<strong>or_() Join:</strong> Persists revised <code>FlowState</code> with <code>human_approved=False, status="REVISED"</code>.`,
            why: 'Why this matters: Every branch ends in one clean, auditable final step.',
            plainBreakdown: 'Everything gets recorded in one place, whether auto-approved, crew-handled, or revised by a human.',
            payload: `FlowState(amount=${loanAmt}, branch="hitl", status="REVISED_BY_HUMAN")`
          }
        ]
      : [
          {
            edge: branch === 'auto' ? 'e2' : branch === 'crew' ? 'e3' : 'e4',
            active: ['rt', branch === 'auto' ? 'b1' : branch === 'crew' ? 'b2' : 'b3'],
            done: ['st', 'rt'],
            dim: branch === 'auto' ? ['b2', 'b3'] : branch === 'crew' ? ['b1', 'b3'] : ['b1', 'b2'],
            status: branch === 'auto' ? { b1: 'FAST PYTHON ⚡' } : branch === 'crew' ? { b2: 'CREW RUNNING' } : { b3: hitlDecision === 'approve' ? 'APPROVED BY YOU ✓' : 'WAITING ON YOU 👤' },
            actor: '@router',
            action: branch === 'auto' ? 'Take Fast Auto-Approve Track' : branch === 'crew' ? 'Send to AI Specialist Crew' : 'Pause for Human Sign-Off',
            plainText: branch === 'auto'
              ? `<strong>Smart Traffic Control (Auto):</strong> Since $${loanAmt}k is small (≤ $50k), plain Python approves it instantly — <strong>no AI cost and zero waiting!</strong>`
              : branch === 'crew'
                ? `<strong>Smart Traffic Control (AI Crew):</strong> Since $${loanAmt}k is medium ($51k–$100k), the ${termBtn('flow', 'Flow')} wakes up your specialist AI Crew to investigate.`
                : hitlDecision === 'approve'
                  ? `<strong>You Approved It!</strong> Because $${loanAmt}k is large (&gt; $100k), ${termBtn('hitl', 'Human-in-the-Loop')} paused and waited for your click before continuing.`
                  : `<strong>Paused for Human Approval:</strong> $${loanAmt}k is high-stakes (&gt; $100k), so ${termBtn('hitl', 'Human-in-the-Loop')} stops here. Try clicking <strong>Approve</strong> or <strong>Request Revision</strong> above!`,
            devText: branch === 'auto'
              ? `<strong>@router → "auto":</strong> Amount ($${loanAmt}k ≤ $50k) triggers <code>@listen("auto")</code> in pure Python — zero LLM calls.`
              : branch === 'crew'
                ? `<strong>@router → "crew":</strong> Mid-tier ($${loanAmt}k) triggers <code>@listen("crew")</code> and runs a Crew inside the Flow.`
                : `<strong>@router → "hitl":</strong> High-value ($${loanAmt}k > $100k) triggers <code>@listen("hitl")</code> with <code>human_input=True</code>.`,
            why: 'Why this matters: You don\'t need an AI for every step — Flows let you mix fast Python rules, AI Crews, and human checks.',
            plainBreakdown: branch === 'auto'
              ? 'Plain English: Small routine cases skip the AI completely, saving money and time.'
              : branch === 'crew'
                ? 'Plain English: Medium cases get reviewed by your AI team automatically.'
                : 'Plain English: Big, risky cases ALWAYS pause for a real human boss to click Approve.',
            payload: `def route_case(self):\n  if self.state.amount <= 50: return "auto"\n  if self.state.amount <= 100: return "crew"\n  return "hitl"  # currently -> "${branch}"`
          },
          {
            edge: branch === 'auto' ? 'e5' : branch === 'crew' ? 'e6' : 'e7',
            active: ['end'],
            done: ['st', 'rt', branch === 'auto' ? 'b1' : branch === 'crew' ? 'b2' : 'b3', 'end'],
            dim: branch === 'auto' ? ['b2', 'b3'] : branch === 'crew' ? ['b1', 'b3'] : ['b1', 'b2'],
            kind: 'ok',
            status: { end: 'SAVED ✓' },
            actor: 'or_() Join',
            action: 'Rejoin & Save Final Result',
            plainText: `<strong>Clean Finish:</strong> Whichever path ran, all tracks merge back into <strong>Finalize</strong> so the result is saved consistently.`,
            devText: `<strong>or_() Listener:</strong> Rejoins whichever <code>@listen</code> branch executed and persists typed <code>self.state</code>.`,
            why: 'Why this matters: One final step handles logging and saving no matter which branch was chosen.',
            plainBreakdown: 'Plain English: All three checkout lanes lead to the same receipt printer at the exit.',
            payload: `FlowState(amount=${loanAmt}, branch="${branch}", status="COMPLETED")`
          }
        ];

    const guardrailSteps = guardSimulateFail
      ? [
          {
            edge: 'e1', active: ['ag', 'gr'], done: [], status: { ag: 'DRAFT 1', gr: 'CHECKING' }, actor: d.a2, action: 'Submit First Draft for Inspection',
            plainText: `<strong>Draft 1 Ready:</strong> <strong>${d.a2}</strong> writes a first answer, but before showing it to users, CrewAI hands it to a ${termBtn('guardrail', 'Guardrail')} inspector.`,
            devText: `<strong>Attempt 1:</strong> <strong>${d.a2}</strong> produces output matching <code>output_pydantic</code> and invokes the Python <code>guardrail</code> validator.`,
            why: 'Why this matters: Never trust a first AI draft blindly in production — always check critical rules automatically.',
            plainBreakdown: 'Plain English: Before an email goes to a customer, an automated checklist verifies nothing important was forgotten.',
            payload: `# Task(..., guardrail=safety_check)\nAttempt 1 draft -> safety_check(output)`
          },
          {
            edge: 'e2', active: ['gr', 'ag'], done: [], err: ['gr'], kind: 'err', status: { gr: 'CAUGHT ISSUE ✗', ag: 'FIXING' }, actor: 'Guardrail Inspector', action: `Catch Mistake: ${d.guardFail}`,
            plainText: `<strong>Mistake Caught Automatically!</strong> The ${termBtn('guardrail', 'Guardrail')} spots: <em>"${d.guardFail}"</em> and sends a clear fix-it note right back to the Agent.`,
            devText: `<strong>Auto-Retry Feedback:</strong> Guardrail returns <code>(False, "${d.guardFail}")</code>. CrewAI injects this error into the Agent\'s retry prompt.`,
            why: 'Why this matters: Instead of crashing or shipping bad output, the Agent learns what was wrong and fixes itself.',
            plainBreakdown: `Plain English: The inspector hands the draft back with a red sticky note: "Fix this: ${d.guardFail}."`,
            payload: `def safety_check(result):\n  return (False, "Fix required: ${d.guardFail}")`
          },
          {
            edge: 'e1', active: ['ag', 'gr'], done: ['ag'], status: { ag: 'DRAFT 2 ✓', gr: 'RE-CHECKING' }, actor: d.a2, action: 'Agent Fixes Mistake & Resubmits',
            plainText: `<strong>Self-Correction:</strong> Reading the inspector\'s note, <strong>${d.a2}</strong> fixes the missing piece and submits Draft 2.`,
            devText: `<strong>Retry Attempt 2:</strong> <strong>${d.a2}</strong> incorporates the guardrail feedback and regenerates a compliant output.`,
            why: 'Why this matters: Self-correcting loops turn fragile AI scripts into reliable software.',
            plainBreakdown: `Plain English: Your teammate adds the missing detail ("${d.guardPass}") and hands it back for re-check.`,
            payload: `Attempt 2 output: "${d.guardPass}"`
          },
          {
            edge: 'e3', extraEdges: ['e4'], active: ['gr', 'ok', 'ml'], done: ['ag', 'gr', 'ok', 'ml'], kind: 'ok', status: { gr: 'PASSED ✓', ok: 'RELEASED ✓', ml: 'LOGGED 4.9/5' }, actor: 'Guardrail + MLflow', action: 'Approve Output & Save Audit Log',
            plainText: `<strong>Safe & Logged!</strong> Draft 2 passes every rule, gets released to the user, and <strong>MLflow</strong> saves a full scorecard (retries, cost, quality score).`,
            devText: `<strong>Production Safe:</strong> Guardrail returns <code>(True, output)</code>; <code>mlflow.crewai.autolog()</code> logs spans, token usage, and LLM-as-a-Judge score.`,
            why: 'Why this matters: You get both automatic quality control AND a black-box flight recorder for every run.',
            plainBreakdown: 'Plain English: Passed inspection! The answer ships safely, and a flight recorder logs how long it took and how well it scored.',
            payload: `MLflow Trace tr-9a21f:\n- Retries: 1 | Tokens: 940 | Judge Score: 4.9/5`
          }
        ]
      : [
          {
            edge: 'e1', active: ['ag', 'gr'], done: [], status: { ag: 'CLEAN DRAFT', gr: 'CHECKING' }, actor: d.a2, action: 'Submit Clean Draft 1',
            plainText: `<strong>Draft 1 Ready:</strong> <strong>${d.a2}</strong> remembers all rules on the first try and hands its output to the ${termBtn('guardrail', 'Guardrail')} inspector.`,
            devText: `<strong>Attempt 1:</strong> <strong>${d.a2}</strong> submits a compliant output directly to <code>guardrail(output)</code>.`,
            why: 'Why this matters: When the draft already follows every rule, guardrails add near-zero overhead.',
            plainBreakdown: 'Plain English: The checklist verifies everything is already complete — no rework needed!',
            payload: `Attempt 1 output: "${d.guardPass}"`
          },
          {
            edge: 'e3', extraEdges: ['e4'], active: ['gr', 'ok', 'ml'], done: ['ag', 'gr', 'ok', 'ml'], kind: 'ok', status: { gr: 'PASS 1st TRY ✓', ok: 'RELEASED ✓', ml: 'LOGGED 5.0/5' }, actor: 'Guardrail + MLflow', action: 'Pass Immediately & Log Trace',
            plainText: `<strong>Instant Pass!</strong> Zero retries needed. Output ships immediately and <strong>MLflow</strong> records a clean 0-retry run.`,
            devText: `<strong>Immediate Pass:</strong> Guardrail returns <code>(True, output)</code> on attempt 1; <code>mlflow.crewai.autolog()</code> logs 0 retries.`,
            why: 'Why this matters: Toggle "Simulate Draft 1 Violation" above to compare what happens when the AI makes a mistake!',
            plainBreakdown: 'Plain English: Green light on the very first check — fast, cheap, and verified.',
            payload: `MLflow Trace tr-9a22a:\n- Retries: 0 | Tokens: 490 | Judge Score: 5.0/5`
          }
        ];

    return [
      {
        id: 'react',
        num: '01 · Basics',
        title: 'How One Agent Thinks (ReAct)',
        subtitle: 'Watch how a single AI worker uses its Brain (LLM) and Hands (Tool) instead of guessing.',
        analogy: `<strong>Everyday Analogy:</strong> Imagine a chef checking the fridge before cooking instead of guessing what's inside. An ${termBtn('agent', 'Agent')} follows <strong>Think → Act → Observe</strong> (${termBtn('react', 'ReAct')}) until it has real facts.`,
        devGoal: `<strong>Key APIs:</strong> <code>Agent(role, goal, backstory, tools=[...], max_iter=5)</code> executing the ReAct tool-calling loop and returning <code>CrewOutput.raw</code>.`,
        nodes: [
          { id: 'input', x: 35, y: 185, w: 175, h: 92, tag: 'INPUT', title: 'Kickoff Task', sub: d.shortInput, color: '#38bdf8', icon: '📥', explain: 'This is the starting request you hand to the team when you call kickoff().', analogy: 'Like handing a customer ticket to the front desk.', api: 'crew.kickoff(inputs={...})' },
          { id: 'agent', x: 280, y: 165, w: 225, h: 132, tag: 'CREWAI AGENT', title: d.a1, sub: 'Role · Goal · Backstory', color: '#f97316', icon: '🤖', explain: 'Your specialist AI worker. It coordinates between the LLM brain and its tools until the task is done.', analogy: 'A trained employee with a clear job description.', api: `Agent(role="${d.a1}", tools=[...])` },
          { id: 'llm', x: 585, y: 45, w: 205, h: 96, tag: 'BRAIN (LLM)', title: 'AI Model (LLM)', sub: 'Reasons & picks action', color: '#a855f7', icon: '🧠', explain: 'The language model (OpenAI, Claude, Gemini, or local Ollama) that does the reasoning and decides which tool to call.', analogy: 'The worker\'s brain deciding what to do next.', api: 'LLM(model="gpt-4o-mini")' },
          { id: 'tool', x: 585, y: 315, w: 205, h: 96, tag: 'HANDS (TOOL)', title: clip(d.tool, 20), sub: 'Reads live system data', color: '#0d9488', icon: '🛠️', explain: 'A real Python function that fetches live data from your database or API so the AI never has to guess.', analogy: 'A calculator or computer terminal on the desk.', api: `class ${d.tool}(BaseTool)` },
          { id: 'out', x: 765, y: 185, w: 165, h: 92, tag: 'RESULT', title: 'Final Answer', sub: 'Verified CrewOutput', color: '#34d399', icon: '✅', explain: 'The finished, fact-checked response returned back to your application.', analogy: 'The signed final report delivered to your inbox.', api: 'result = crew.kickoff(); result.raw' }
        ],
        edges: [
          { id: 'e1', d: 'M 210 231 L 280 231', label: 'task prompt', lx: 245, ly: 218 },
          { id: 'e2', d: 'M 470 165 Q 520 93 585 93', label: '1. Think', lx: 505, ly: 100 },
          { id: 'e3', d: 'M 585 122 Q 520 148 505 190', label: 'Pick tool', lx: 548, ly: 162, dashed: true },
          { id: 'e4', d: 'M 470 297 Q 520 360 585 360', label: '2. Act', lx: 505, ly: 355 },
          { id: 'e5', d: 'M 585 332 Q 525 310 505 275', label: '3. Observe', lx: 554, ly: 306, dashed: true },
          { id: 'e6', d: 'M 505 231 L 765 231', label: '4. Final Answer', lx: 635, ly: 220 }
        ],
        steps: [
          {
            edge: 'e1', active: ['input', 'agent'], done: [], status: { input: 'SENT', agent: 'RECEIVED' }, actor: d.a1, action: 'Receive the Job Assignment',
            plainText: `<strong>Step 1 — Start:</strong> You hand the request (<em>${d.input}</em>) to your ${termBtn('agent', 'Agent')} (<strong>${d.a1}</strong>), along with its job title and goal.`,
            devText: `<strong>Kickoff:</strong> CrewAI injects Role, Goal, Backstory, and <code>${d.input}</code> into <strong>${d.a1}</strong>.`,
            why: 'Why this matters: Giving the AI a specific role and goal keeps it focused instead of giving generic answers.',
            plainBreakdown: `Plain English: You tap ${d.a1} on the shoulder and say, "Please check ${d.input}."`,
            payload: `agent = Agent(\n  role="${d.a1}",\n  goal="Verify ${d.shortInput}",\n  tools=[${d.tool}()],\n  max_iter=5  # safety limit on retries\n)`
          },
          {
            edge: 'e2', active: ['agent', 'llm'], done: ['input'], status: { agent: 'THINKING', llm: 'REASONING' }, actor: 'AI Brain (LLM)', action: 'Think: "Do I need live data?"',
            plainText: `<strong>Step 2 — Think:</strong> The Agent asks its <strong>Brain (LLM)</strong> what to do first. Instead of guessing, the Brain realizes: <em>"I should look up live records!"</em>`,
            devText: `<strong>ReAct Think:</strong> The Agent sends context + tool schemas to the LLM, which determines an external lookup is required.`,
            why: 'Why this matters: Good Agents recognize when they don\'t know something yet.',
            plainBreakdown: 'Plain English: The worker thinks, "I don\'t have the account numbers memorized — let me open the lookup tool."',
            payload: `# Internal LLM Thought:\n"I shouldn't guess. I need to call ${d.tool} first."`
          },
          {
            edge: 'e3', active: ['llm', 'agent'], done: ['input'], status: { llm: 'DECIDED', agent: 'READY TO ACT' }, actor: 'AI Brain (LLM)', action: 'Choose the Right Tool & Inputs',
            plainText: `<strong>Step 3 — Plan the Action:</strong> The Brain hands back a neat instruction saying: <em>"Run ${d.tool} for ID REQ-882."</em>`,
            devText: `<strong>Structured Tool Call:</strong> The LLM emits a JSON tool call matching <code>${d.tool}</code>\'s <code>args_schema</code>.`,
            why: 'Why this matters: The LLM never touches your database directly — it only asks CrewAI to run an approved tool.',
            plainBreakdown: `Plain English: The Brain writes a clean form saying which tool to press and what ID to type in.`,
            payload: `{"action": "${d.tool}", "args": {"id": "REQ-882"}}`
          },
          {
            edge: 'e4', active: ['agent', 'tool'], done: ['input', 'llm'], status: { agent: 'RUNNING TOOL', tool: 'LOOKING UP' }, actor: d.tool, action: 'Act: Run the Live Tool',
            plainText: `<strong>Step 4 — Act:</strong> CrewAI runs the real Python ${termBtn('tool', 'Tool')} (<strong>${d.tool}</strong>) safely to fetch today\'s live facts.`,
            devText: `<strong>ReAct Act:</strong> CrewAI validates arguments with Pydantic and runs <code>${d.tool}._run()</code> in Python.`,
            why: 'Why this matters: Tools are regular Python code — 100% deterministic and auditable.',
            plainBreakdown: `Plain English: The worker actually clicks "Search" in ${d.tool} to pull up the live record.`,
            payload: `${d.tool}._run(id="REQ-882")  # queries live database`
          },
          {
            edge: 'e5', active: ['tool', 'agent'], done: ['input', 'llm', 'tool'], status: { tool: 'RETURNED', agent: 'READING FACTS' }, actor: d.a1, action: 'Observe: Read the Real Result',
            plainText: `<strong>Step 5 — Observe:</strong> The real data comes back to <strong>${d.a1}</strong> so it can base its final answer on truth, not imagination.`,
            devText: `<strong>ReAct Observe:</strong> Tool output is appended to the Agent\'s scratchpad as an Observation.`,
            why: 'Why this matters: This "Observe" step is what stops AI hallucinations!',
            plainBreakdown: 'Plain English: The worker reads the screen result ("VERIFIED") before writing the reply.',
            payload: `Observation: {"status": "VERIFIED", "source": "live_db"}`
          },
          {
            edge: 'e6', active: ['agent', 'out'], done: ['input', 'llm', 'tool', 'agent', 'out'], status: { agent: 'DONE', out: 'COMPLETE ✓' }, kind: 'ok', actor: 'Final Answer', action: 'Deliver Verified Answer',
            plainText: `<strong>Step 6 — Finish:</strong> Now that the Agent has real facts, it stops the ${termBtn('react', 'ReAct')} loop and delivers a clear, grounded <strong>Final Answer</strong>!`,
            devText: `<strong>Complete:</strong> Loop terminates within <code>max_iter</code> and returns grounded <code>CrewOutput.raw</code>.`,
            why: 'Why this matters: Every CrewAI Agent repeats Think → Act → Observe only as many times as needed, then finishes.',
            plainBreakdown: `Plain English: Job done! You receive a fact-checked answer backed by ${d.tool}.`,
            payload: `result = crew.kickoff()\nprint(result.raw)  # "Verified ${d.shortInput}"`
          }
        ],
        quiz: {
          q: 'Quick Check: Why does a CrewAI Agent use a Tool in the ReAct loop instead of answering immediately?',
          options: [
            'To fetch real, up-to-date facts instead of guessing from memory',
            'Because LLMs cannot write English sentences without a tool',
            'To make the program run slower on purpose'
          ],
          answer: 0,
          explainOk: 'Spot on! Tools give the Agent "hands" to look up live facts so it observes real data before answering.',
          explainNo: 'Not quite — an LLM can write great text on its own, but it cannot see your live databases or APIs without a Tool!'
        }
      },
      {
        id: 'llm-vs-agent',
        num: '02 · Why Agents?',
        title: 'Plain Chatbot vs CrewAI Agent',
        subtitle: 'Compare what happens when you ask a plain AI chatbot vs a CrewAI Agent about live business data.',
        analogy: `<strong>Everyday Analogy:</strong> A plain LLM is like someone locked in a room with old books. A CrewAI ${termBtn('agent', 'Agent')} has a phone and a computer to check today's live numbers!`,
        devGoal: `<strong>Key Difference:</strong> One-shot <code>llm.call()</code> relies only on static training weights, whereas an <code>Agent</code> executes a multi-step tool loop.`,
        nodes: [
          { id: 'q1', x: 40, y: 75, w: 185, h: 86, tag: 'USER QUESTION', title: 'Live Question', sub: d.shortInput, color: '#38bdf8', icon: '❓', explain: 'A real-world question that requires checking live, private, or up-to-the-minute company data.', analogy: 'Asking "Did wire #W-882 clear?"', api: 'prompt = "..."' },
          { id: 'plain', x: 310, y: 75, w: 205, h: 86, tag: 'PLAIN CHATBOT', title: 'LLM Alone', sub: 'No tools · One shot', color: '#94a3b8', icon: '💬', explain: 'A standard LLM call with no tools and no loop — it can only reply from what it memorized during training.', analogy: 'Guessing the weather without looking out the window.', api: 'llm.call(prompt)' },
          { id: 'wall', x: 605, y: 75, w: 255, h: 86, tag: 'DEAD END', title: 'Guesses or Refuses', sub: '"No live system access"', color: '#f87171', icon: '🚫', explain: 'Because a plain LLM cannot look up your records, it either refuses or worse — invents a plausible-sounding fake answer.', analogy: 'Hitting a locked door without a key.', api: '# Risk: Hallucination or refusal' },
          { id: 'q2', x: 40, y: 290, w: 185, h: 86, tag: 'SAME QUESTION', title: 'Live Question', sub: d.shortInput, color: '#38bdf8', icon: '❓', explain: 'The exact same question, now sent to a CrewAI Agent.', analogy: 'Asking the same question to an employee with system access.', api: 'crew.kickoff(inputs={...})' },
          { id: 'ag', x: 285, y: 290, w: 185, h: 86, tag: 'CREWAI AGENT', title: clip(d.a1, 18), sub: 'Can use tools', color: '#f97316', icon: '🤖', explain: 'Your CrewAI Agent sees it has a live tool available and decides to use it first.', analogy: 'An analyst who knows which dashboard to open.', api: `Agent(role="${d.a1}", tools=[...])` },
          { id: 'tl', x: 525, y: 290, w: 175, h: 86, tag: 'LIVE TOOL', title: d.shortTool, sub: 'Checks real record', color: '#0d9488', icon: '🛠️', explain: 'Fetches the exact current status from your real database or API.', analogy: 'Checking the official ledger.', api: `${d.tool}()._run(...)` },
          { id: 'ok', x: 750, y: 290, w: 175, h: 86, tag: 'VERIFIED', title: 'Accurate Answer', sub: 'Backed by facts', color: '#34d399', icon: '✅', explain: 'An accurate, auditable response you can actually trust.', analogy: 'A receipt with real numbers.', api: 'CrewOutput.raw' }
        ],
        edges: [
          { id: 'e1', d: 'M 225 118 L 310 118', label: 'one-shot', lx: 267, ly: 105 },
          { id: 'e2', d: 'M 515 118 L 605 118', label: 'no lookup', lx: 560, ly: 105 },
          { id: 'e3', d: 'M 225 333 L 285 333', label: 'assign', lx: 255, ly: 320 },
          { id: 'e4', d: 'M 470 333 L 525 333', label: 'calls', lx: 497, ly: 320 },
          { id: 'e5', d: 'M 700 333 L 750 333', label: 'verified', lx: 725, ly: 320 }
        ],
        steps: [
          {
            edge: 'e1', active: ['q1', 'plain'], done: [], status: { plain: 'THINKING ALONE' }, actor: 'Plain Chatbot', action: 'Ask a Plain LLM (No Tools)',
            plainText: `<strong>Top Track (Plain LLM):</strong> You ask a normal chatbot about <em>${d.input}</em>. It has zero access to your live systems.`,
            devText: `<strong>Top Track:</strong> Direct <code>llm.call()</code> receives <code>${d.input}</code> with static training weights only.`,
            why: 'Why this matters: Plain LLMs are great at general knowledge, not private or real-time records.',
            plainBreakdown: 'Plain English: Like asking a smart friend who has never seen your company\'s computer.',
            payload: `llm.call("Check live status for ${d.shortInput}")`
          },
          {
            edge: 'e2', active: ['plain', 'wall'], done: [], err: ['wall'], kind: 'err', status: { wall: 'CANNOT VERIFY ✗' }, actor: 'Plain Chatbot', action: 'Hits a Brick Wall',
            plainText: `<strong>Stuck!</strong> The plain chatbot either says <em>"I don\'t have access"</em> or guesses wrong — because it can\'t check live data.`,
            devText: `<strong>Knowledge Cutoff:</strong> Without tools or observation loops, a plain LLM refuses or hallucinates.`,
            why: 'Why this matters: Guessing on banking, medical, or order data is a deal-breaker.',
            plainBreakdown: 'Plain English: No tool = no live facts = unreliable answer.',
            payload: `Output: "Sorry, I cannot access your live ${d.label} database."`
          },
          {
            edge: 'e3', active: ['q2', 'ag'], done: ['q2'], status: { ag: 'PLANNING' }, actor: d.a1, action: 'Give Same Question to an Agent',
            plainText: `<strong>Bottom Track (CrewAI Agent):</strong> Now we give the exact same question to <strong>${d.a1}</strong>, who HAS a ${termBtn('tool', 'Tool')}.`,
            devText: `<strong>CrewAI Agent:</strong> <strong>${d.a1}</strong> inspects its attached <code>tools=[${d.tool}()]</code>.`,
            why: 'Why this matters: Same AI model underneath — the superpower is giving it tools and a goal!',
            plainBreakdown: 'Plain English: Now the AI has permission and a tool to look up the truth.',
            payload: `Agent(role="${d.a1}", tools=[${d.tool}()])`
          },
          {
            edge: 'e4', active: ['ag', 'tl'], done: ['q2', 'ag'], status: { tl: 'FETCHING DATA' }, actor: d.tool, action: 'Look Up Live Facts',
            plainText: `<strong>Checking the Source:</strong> The Agent runs <strong>${d.tool}</strong> and pulls the exact live record in milliseconds.`,
            devText: `<strong>Tool Execution:</strong> <code>${d.tool}._run()</code> executes deterministically against the live backend.`,
            why: 'Why this matters: Live tools turn an AI from a talker into a doer.',
            plainBreakdown: 'Plain English: Instead of guessing, the Agent opens the live database and reads the exact row.',
            payload: `${d.tool}() -> {"record": "FOUND", "verified": True}`
          },
          {
            edge: 'e5', active: ['tl', 'ok'], done: ['q2', 'ag', 'tl', 'ok'], kind: 'ok', status: { ok: 'VERIFIED ✓' }, actor: d.a1, action: 'Deliver Fact-Checked Answer',
            plainText: `<strong>Winner!</strong> The Agent answers with 100% grounded live facts — no guessing, no hallucination.`,
            devText: `<strong>Grounded Output:</strong> Verified <code>CrewOutput</code> backed by deterministic tool observation.`,
            why: 'Why this matters: Use a plain LLM for writing/brainstorming; use a CrewAI Agent whenever real data or actions are needed.',
            plainBreakdown: `Plain English: Verified answer ("${d.guardPass}") you can actually act on!`,
            payload: `Result: "${d.guardPass}" (verified by ${d.tool})`
          }
        ],
        quiz: {
          q: 'Quick Check: When is a CrewAI Agent much better than a plain ChatGPT/LLM prompt?',
          options: [
            'When you need to look up live business records or take real actions',
            'When you just want a quick poem about cats',
            'Never — plain LLMs can automatically log into your private database'
          ],
          answer: 0,
          explainOk: 'Exactly! For creative writing a plain LLM is plenty; for live data or multi-step workflows, Agents shine.',
          explainNo: 'Close! Plain LLMs cannot log into your private systems on their own — Agents use Tools to look up live facts safely.'
        }
      },
      {
        id: 'sequential',
        num: '03 · Assembly Line',
        title: 'Sequential Team (Step-by-Step)',
        subtitle: 'One specialist finishes Task 1 and hands their work directly to Task 2, then Task 3.',
        analogy: `<strong>Everyday Analogy:</strong> A relay race or pizza assembly line — Person 1 gathers facts, hands the folder (${termBtn('context', 'context')}) to Person 2 to analyze, who hands it to Person 3 to polish!`,
        devGoal: `<strong>Key APIs:</strong> <code>Crew(process=Process.sequential)</code> passing outputs via <code>Task(..., context=[t1])</code>.`,
        timingBadge: '⏱️ Sequential Total Time: ~4.8s (1.6s + 1.7s + 1.5s — one after another)',
        nodes: [
          { id: 'in', x: 30, y: 190, w: 145, h: 90, tag: 'START', title: 'Kickoff Data', sub: d.shortInput, color: '#38bdf8', icon: '⚡', explain: 'Your starting data dictionary passed into crew.kickoff().', analogy: 'The order slip placed at the start of the kitchen line.', api: 'crew.kickoff(inputs={...})' },
          { id: 'a1', x: 225, y: 180, w: 185, h: 110, tag: 'TASK 1', title: clip(d.a1, 19), sub: 'Gathers facts', color: '#f97316', icon: '🔎', explain: 'First specialist on the line. Focuses 100% on researching and gathering clean facts.', analogy: 'The researcher who fills out the fact sheet.', api: 't1 = Task(agent=agent1, ...)' },
          { id: 'a2', x: 470, y: 180, w: 185, h: 110, tag: 'TASK 2', title: clip(d.a2, 19), sub: 'Uses Task 1 output', color: '#a855f7', icon: '✍️', explain: 'Second specialist. Automatically receives everything Task 1 found via context=[t1].', analogy: 'The analyst who reads the fact sheet and drafts the recommendation.', api: 't2 = Task(context=[t1], ...)' },
          { id: 'a3', x: 715, y: 180, w: 205, h: 110, tag: 'TASK 3 · FINAL', title: clip(d.a3, 19), sub: 'Polishes final brief', color: '#34d399', icon: '📋', explain: 'Final specialist who reviews Task 2\'s draft and formats the polished deliverable.', analogy: 'The editor doing a final quality check before publishing.', api: 't3 = Task(context=[t2], ...)' }
        ],
        edges: [
          { id: 'e1', d: 'M 175 235 L 225 235', label: 'inputs', lx: 200, ly: 222 },
          { id: 'e2', d: 'M 410 235 L 470 235', label: 'context=[t1]', lx: 440, ly: 218 },
          { id: 'e3', d: 'M 655 235 L 715 235', label: 'context=[t2]', lx: 685, ly: 218 }
        ],
        steps: [
          {
            edge: 'e1', active: ['in', 'a1'], done: ['in'], status: { a1: 'WORKING (1.6s)' }, actor: d.a1, action: 'Task 1: Gather the Facts',
            plainText: `<strong>Station 1:</strong> ${termBtn('sequential', 'Sequential Process')} starts at the front of the line — <strong>${d.a1}</strong> investigates <em>${d.input}</em>.`,
            devText: `<strong>Step 1:</strong> <code>Process.sequential</code> launches Task 1 on <strong>${d.a1}</strong> with kickoff <code>inputs</code>.`,
            why: 'Why this matters: Splitting a big job into small tasks makes each Agent far more accurate than one mega-prompt.',
            plainBreakdown: `Plain English: ${d.a1} goes first and focuses ONLY on collecting accurate facts.`,
            payload: `crew = Crew(\n  agents=[a1, a2, a3],\n  tasks=[t1, t2, t3],\n  process=Process.sequential\n)`
          },
          {
            edge: 'e2', active: ['a1', 'a2'], done: ['in', 'a1'], status: { a1: 'DONE ✓', a2: 'WORKING (1.7s)' }, actor: d.a2, action: 'Baton Pass → Task 2 Analyzes',
            plainText: `<strong>Baton Pass 1:</strong> Task 1 finishes and hands its notes via ${termBtn('context', 'context=[t1]')} directly to <strong>${d.a2}</strong>.`,
            devText: `<strong>Handoff 1:</strong> <code>Task1.output</code> is injected into <strong>${d.a2}</strong> via <code>context=[t1]</code>.`,
            why: 'Why this matters: You don\'t have to copy-paste between steps — CrewAI passes the baton automatically.',
            plainBreakdown: `Plain English: ${d.a2} opens ${d.a1}'s completed folder and writes the detailed analysis.`,
            payload: `t2 = Task(\n  description="Analyze findings",\n  agent=a2,\n  context=[t1]  # automatic handoff!\n)`
          },
          {
            edge: 'e3', active: ['a2', 'a3'], done: ['in', 'a1', 'a2', 'a3'], kind: 'ok', status: { a2: 'DONE ✓', a3: 'FINAL ✓' }, actor: d.a3, action: 'Baton Pass → Task 3 Polishes',
            plainText: `<strong>Finish Line:</strong> <strong>${d.a3}</strong> receives the analysis, polishes it into a clean final brief, and returns the completed result!`,
            devText: `<strong>Handoff 2:</strong> <strong>${d.a3}</strong> produces the final <code>CrewOutput.raw</code> while keeping all intermediate <code>tasks_output</code>.`,
            why: 'Why this matters: Sequential is the #1 best starting point for beginners — predictable and easy to trace.',
            plainBreakdown: `Plain English: Clean, polished final output ("${d.guardPass}") — and you can inspect every station's work!`,
            payload: `result = crew.kickoff(inputs={"case": "${d.shortInput}"})\n# result.tasks_output holds [t1, t2, t3]`
          }
        ],
        quiz: {
          q: 'Quick Check: How does Task 2 automatically receive the work that Task 1 just finished?',
          options: [
            'By setting context=[t1] on Task 2',
            'You have to manually copy-paste it while the script runs',
            'Task 2 guesses what Task 1 probably wrote'
          ],
          answer: 0,
          explainOk: 'Nailed it! Setting context=[t1] passes Task 1\'s output right into Task 2 like a relay baton.',
          explainNo: 'Not quite — CrewAI handles the handoff automatically when you pass context=[t1] into Task 2!'
        }
      },
      {
        id: 'parallel',
        num: '04 · Parallel',
        title: 'Parallel Team (All at Once)',
        subtitle: 'Run independent checks at the exact same time, then merge all answers into one final decision.',
        analogy: `<strong>Everyday Analogy:</strong> Making dinner faster — Chef A chops veggies, Chef B boils pasta, and Chef C simmers sauce <strong>at the same time</strong>, then Chef D plates the dish!`,
        devGoal: `<strong>Key APIs:</strong> Set <code>async_execution=True</code> on independent Tasks, then join them in one downstream Task using <code>context=[tA, tB, tC]</code>.`,
        timingBadge: '🚀 Parallel Speedup: ~2.1s instead of ~4.8s (~60% faster!)',
        nodes: [
          { id: 'start', x: 35, y: 190, w: 165, h: 92, tag: 'START', title: 'Incoming Case', sub: d.shortInput, color: '#38bdf8', icon: '⚡', explain: 'One incoming request that needs 3 separate checks.', analogy: 'A dinner order arriving in the kitchen.', api: 'crew.kickoff(inputs={...})' },
          { id: 'p1', x: 315, y: 45, w: 220, h: 90, tag: 'PARALLEL WORKER A', title: clip(d.a1, 21), sub: 'async_execution=True', color: '#f97316', icon: '⚙️', explain: 'Runs immediately at time 0.0s without waiting on Workers B or C.', analogy: 'Chef A working on station 1 simultaneously.', api: 'tA = Task(..., async_execution=True)' },
          { id: 'p2', x: 315, y: 190, w: 220, h: 90, tag: 'PARALLEL WORKER B', title: clip(d.a2, 21), sub: 'async_execution=True', color: '#a855f7', icon: '⚙️', explain: 'Runs at the exact same time as Worker A.', analogy: 'Chef B working on station 2 simultaneously.', api: 'tB = Task(..., async_execution=True)' },
          { id: 'p3', x: 315, y: 335, w: 220, h: 90, tag: 'PARALLEL WORKER C', title: d.shortTool + ' Check', sub: 'async_execution=True', color: '#0d9488', icon: '⚙️', explain: 'Runs a third independent lookup at the exact same time.', analogy: 'Chef C working on station 3 simultaneously.', api: 'tC = Task(..., async_execution=True)' },
          { id: 'join', x: 675, y: 180, w: 240, h: 112, tag: 'MERGE & DECIDE', title: clip(d.a3, 22), sub: 'Waits for A, B & C', color: '#34d399', icon: '🎯', explain: 'Automatically waits until ALL three parallel tasks finish, then combines their reports into one verdict.', analogy: 'Head chef plating all 3 dishes together.', api: 'join = Task(context=[tA, tB, tC])' }
        ],
        edges: [
          { id: 'e1', d: 'M 200 220 Q 255 90 315 90', label: 'fan-out', lx: 240, ly: 115 },
          { id: 'e2', d: 'M 200 236 L 315 236', label: 'at once', lx: 257, ly: 225 },
          { id: 'e3', d: 'M 200 252 Q 255 380 315 380', label: 'fan-out', lx: 240, ly: 360 },
          { id: 'e4', d: 'M 535 90 Q 605 90 675 215', label: 'tA', lx: 608, ly: 130 },
          { id: 'e5', d: 'M 535 235 L 675 235', label: 'tB', lx: 605, ly: 224 },
          { id: 'e6', d: 'M 535 380 Q 605 380 675 258', label: 'tC', lx: 608, ly: 345 }
        ],
        steps: [
          {
            edge: 'e1', extraEdges: ['e2', 'e3'], active: ['start', 'p1', 'p2', 'p3'], done: ['start'], status: { p1: 'RUNNING', p2: 'RUNNING', p3: 'RUNNING' }, actor: '3 Workers at Once', action: 'Fan-Out: Launch All 3 Simultaneously',
            plainText: `<strong>All Hands On Deck!</strong> Because Checks A, B, and C don\'t depend on each other, ${termBtn('parallel', 'async_execution=True')} starts all 3 at the exact same moment!`,
            devText: `<strong>Fan-Out:</strong> Tasks A, B, and C have <code>async_execution=True</code>, launching concurrently in worker threads.`,
            why: 'Why this matters: Why wait 3x longer when tasks are independent?',
            plainBreakdown: 'Plain English: Three people start their checks at the exact same second instead of standing in line.',
            payload: `tA = Task(..., async_execution=True)\ntB = Task(..., async_execution=True)\ntC = Task(..., async_execution=True)`
          },
          {
            edge: 'e4', extraEdges: ['e5', 'e6'], active: ['p1', 'p2', 'p3', 'join'], done: ['start', 'p1', 'p2', 'p3'], status: { p1: '1.1s ✓', p2: '1.2s ✓', p3: '0.9s ✓', join: 'MERGING' }, actor: d.a3, action: 'Fan-In: Combine All 3 Reports',
            plainText: `<strong>Bring It Together:</strong> <strong>${d.a3}</strong> automatically waits for the slowest worker (1.2s), then receives all 3 reports at once!`,
            devText: `<strong>Fan-In Join:</strong> The final synchronous Task declares <code>context=[tA, tB, tC]</code> and blocks until all futures resolve.`,
            why: 'Why this matters: CrewAI handles the waiting and merging automatically — zero threading code required.',
            plainBreakdown: `Plain English: ${d.a3} gets all 3 sticky notes on their desk at once and combines them.`,
            payload: `final_task = Task(\n  agent=a3,\n  context=[tA, tB, tC]  # waits for all 3!\n)`
          },
          {
            edge: 'e5', active: ['join'], done: ['start', 'p1', 'p2', 'p3', 'join'], kind: 'ok', status: { join: 'DONE · 60% FASTER ✓' }, actor: d.a3, action: 'Deliver Combined Verdict Faster',
            plainText: `<strong>60% Faster!</strong> Total wait time was only <strong>2.1 seconds</strong> instead of 4.8 seconds one-by-one.`,
            devText: `<strong>Latency Savings:</strong> Wall-clock latency equals <code>max(tA, tB, tC) + tJoin</code> instead of their sum.`,
            why: 'Why this matters: Great for user-facing apps where every second of latency counts.',
            plainBreakdown: `Plain English: Same thorough 3-way check ("${d.guardPass}"), finished in less than half the time!`,
            payload: `# Sequential: 1.6 + 1.7 + 1.5 = 4.8s\n# Parallel:   max(1.1, 1.2, 0.9) + 0.9 = 2.1s ✓`
          }
        ],
        quiz: {
          q: 'Quick Check: When should you use async_execution=True (Parallel)?',
          options: [
            'When multiple tasks are independent and don\'t need each other\'s output yet',
            'When Task B cannot possibly start until Task A finishes',
            'Only when you have 1 single task'
          ],
          answer: 0,
          explainOk: 'Right! Independent tasks can run side-by-side, and a final join task can combine them afterward.',
          explainNo: 'Remember: if Task B needs Task A\'s output first, use Sequential! Parallel is for independent tasks that can run at the same time.'
        }
      },
      {
        id: 'hierarchical',
        num: '05 · Manager-Led',
        title: 'Hierarchical Manager Team',
        subtitle: 'A Manager Agent acts like a team lead: breaks down work, delegates to specialists, and reviews results.',
        analogy: `<strong>Everyday Analogy:</strong> Telling a Project Manager "Handle this client case" — the Manager decides who researches, who writes, inspects their work, and signs off!`,
        devGoal: `<strong>Key APIs:</strong> <code>Crew(process=Process.hierarchical, manager_llm=...)</code> or a custom <code>manager_agent</code>.`,
        nodes: [
          { id: 'mgr', x: 355, y: 35, w: 250, h: 105, tag: 'MANAGER AGENT', title: clip(d.a3, 22), sub: 'Plans · Delegates · Reviews', color: '#a855f7', icon: '👔', explain: 'The team boss. Reads the big objective, assigns subtasks to the right specialists, and checks quality before approving.', analogy: 'A project manager running standup and reviewing deliverables.', api: 'process=Process.hierarchical' },
          { id: 'w1', x: 75, y: 265, w: 220, h: 102, tag: 'SPECIALIST 1', title: clip(d.a1, 21), sub: 'Research & Evidence', color: '#38bdf8', icon: '🔎', explain: 'A specialist worker waiting for the Manager to assign a focused research subtask.', analogy: 'The investigator on the team.', api: 'Agent(role="...", allow_delegation=False)' },
          { id: 'w2', x: 370, y: 265, w: 220, h: 102, tag: 'SPECIALIST 2', title: clip(d.a2, 21), sub: 'Analysis & Drafting', color: '#f97316', icon: '📊', explain: 'Second specialist called in by the Manager once evidence is ready.', analogy: 'The report writer on the team.', api: 'Agent(role="...", allow_delegation=False)' },
          { id: 'w3', x: 665, y: 265, w: 220, h: 102, tag: 'APPROVED RESULT', title: 'Signed-Off Output', sub: 'Verified by Manager', color: '#34d399', icon: '✅', explain: 'Only released after the Manager confirms it meets every requirement.', analogy: 'A deliverable stamped "Approved" by the boss.', api: 'CrewOutput.raw' }
        ],
        edges: [
          { id: 'e1', d: 'M 410 140 L 185 265', label: '1. Delegate', lx: 250, ly: 185 },
          { id: 'e2', d: 'M 230 265 L 445 140', label: '2. Report back', lx: 365, ly: 215, dashed: true },
          { id: 'e3', d: 'M 480 140 L 480 265', label: '3. Assign draft', lx: 488, ly: 205 },
          { id: 'e4', d: 'M 545 140 L 765 265', label: '4. Approve', lx: 690, ly: 188 }
        ],
        steps: [
          {
            edge: 'e1', active: ['mgr', 'w1'], done: [], status: { mgr: 'DELEGATING', w1: 'WORKING' }, actor: d.a3 + ' (Manager)', action: 'Manager Delegates Fact-Finding',
            plainText: `<strong>Boss Takes Charge:</strong> In ${termBtn('hierarchical', 'Hierarchical Process')}, Manager <strong>${d.a3}</strong> breaks down the goal and assigns research to <strong>${d.a1}</strong>.`,
            devText: `<strong>Delegation 1:</strong> Manager Agent invokes built-in <code>delegate_work</code> targeting <strong>${d.a1}</strong>.`,
            why: 'Why this matters: You don\'t have to hard-code every tiny step when tasks vary from case to case.',
            plainBreakdown: `Plain English: The boss says, "${d.a1}, please go pull the evidence on ${d.shortInput}."`,
            payload: `Crew(\n  agents=[a1, a2],\n  process=Process.hierarchical,\n  manager_llm="gpt-4o"\n)`
          },
          {
            edge: 'e2', active: ['w1', 'mgr'], done: ['w1'], status: { w1: 'DONE ✓', mgr: 'REVIEWING' }, actor: d.a1, action: 'Specialist 1 Reports Back',
            plainText: `<strong>Check-In:</strong> <strong>${d.a1}</strong> hands verified evidence back up to the Manager. If anything is missing, the Manager can ask for a redo!`,
            devText: `<strong>Review Loop:</strong> Specialist 1 returns findings to the Manager, who validates completeness before proceeding.`,
            why: 'Why this matters: Built-in supervision catches weak answers before the next step starts.',
            plainBreakdown: `Plain English: ${d.a1} drops the verified facts on the Manager's desk for review.`,
            payload: `${d.a1} -> Manager: "Evidence verified and ready."`
          },
          {
            edge: 'e3', active: ['mgr', 'w2'], done: ['w1', 'w2'], status: { mgr: 'ASSIGNING', w2: 'DRAFTING' }, actor: d.a2, action: 'Manager Assigns Writing to Specialist 2',
            plainText: `<strong>Smart Handoff:</strong> Satisfied with the facts, the Manager forwards them to <strong>${d.a2}</strong> to write the final recommendation.`,
            devText: `<strong>Delegation 2:</strong> Manager delegates synthesis to <strong>${d.a2}</strong> with the verified evidence attached.`,
            why: 'Why this matters: Each specialist still stays focused on just what they do best.',
            plainBreakdown: `Plain English: Boss hands the notes to ${d.a2}: "Now turn these facts into our recommendation."`,
            payload: `Manager -> delegate_work(coworker="${d.a2}")`
          },
          {
            edge: 'e4', active: ['mgr', 'w3'], done: ['mgr', 'w1', 'w2', 'w3'], kind: 'ok', status: { mgr: 'APPROVED ✓', w3: 'DELIVERED ✓' }, actor: d.a3 + ' (Manager)', action: 'Manager Reviews & Signs Off',
            plainText: `<strong>Signed & Shipped!</strong> The Manager checks the draft against your goal and releases the approved final output.`,
            devText: `<strong>Sign-Off:</strong> Manager validates against <code>expected_output</code> and returns final <code>CrewOutput</code>.`,
            why: 'Why this matters: Tip for beginners — give the Manager your smartest LLM, and workers faster/cheaper LLMs.',
            plainBreakdown: `Plain English: Final stamp of approval ("${d.guardPass}")!`,
            payload: `# Result approved by Manager:\n"${d.guardPass}"`
          }
        ],
        quiz: {
          q: 'Quick Check: What is the Manager Agent\'s main job in Process.hierarchical?',
          options: [
            'Planning, delegating subtasks to specialists, and reviewing their work',
            'Doing every task alone with zero other agents',
            'Deleting all tools so agents work faster'
          ],
          answer: 0,
          explainOk: 'Correct! The Manager coordinates the specialists and reviews quality before signing off.',
          explainNo: 'Hint: Think of a real project manager — they delegate work to specialists and review the results!'
        }
      },
      {
        id: 'tools-rag-mcp',
        num: '06 · Knowledge',
        title: 'Memory, Private Docs (RAG) & MCP',
        subtitle: 'Give your Agent a notebook (Memory), company manuals (RAG), custom tools, and plug-and-play MCP apps.',
        analogy: `<strong>Everyday Analogy:</strong> An open-book exam! ${termBtn('memory', 'Memory')} is past notes, ${termBtn('rag', 'RAG')} is your company handbook, and ${termBtn('mcp', 'MCP')} is USB-C plugins to external apps.`,
        devGoal: `<strong>Key APIs:</strong> <code>memory=True</code>, Qdrant/Vector RAG search, custom <code>BaseTool</code> with Pydantic, and <code>MCPServerAdapter</code>.`,
        nodes: [
          { id: 'agent', x: 365, y: 175, w: 230, h: 120, tag: 'CREWAI AGENT', title: clip(d.a1, 21), sub: 'memory=True · tools=[...]', color: '#f97316', icon: '🤖', explain: 'Your Agent sits in the center, pulling context from Memory, company docs (RAG), custom tools, and MCP servers.', analogy: 'An employee with notebooks, manuals, and apps right on their desk.', api: 'Crew(..., memory=True)' },
          { id: 'mem', x: 45, y: 55, w: 220, h: 96, tag: 'MEMORY', title: 'Team Notebook', sub: 'Recalls past runs', color: '#a855f7', icon: '🧠', explain: 'Remembers facts from earlier steps and previous runs by meaning so the Agent doesn\'t start from zero.', analogy: 'Searching your own past meeting notes.', api: 'Crew(memory=True)' },
          { id: 'rag', x: 45, y: 315, w: 220, h: 96, tag: 'PRIVATE DOCS (RAG)', title: clip(d.rag, 21), sub: 'Searches company PDFs', color: '#38bdf8', icon: '📚', explain: 'Finds the exact top-matching paragraphs from your private PDFs/policies and feeds them to the Agent.', analogy: 'Looking up the exact rule page in an employee handbook.', api: 'Knowledge / Qdrant Vector Search' },
          { id: 'basetool', x: 695, y: 55, w: 220, h: 96, tag: 'CUSTOM TOOL', title: clip(d.tool, 20), sub: 'Your Python function', color: '#0d9488', icon: '🛠️', explain: 'A custom Python tool you write for your own company\'s APIs or databases.', analogy: 'A custom internal app built by your IT team.', api: `class ${d.tool}(BaseTool)` },
          { id: 'mcp', x: 695, y: 315, w: 220, h: 96, tag: 'MCP PLUGINS', title: 'MCPServerAdapter', sub: 'USB-C for external tools', color: '#34d399', icon: '🔌', explain: 'Connects your Agent to ready-made external tool servers (Postgres, GitHub, Slack, PDFs) using the universal MCP standard.', analogy: 'Plugging any USB-C gadget right into your laptop.', api: 'with MCPServerAdapter(params) as tools:' }
        ],
        edges: [
          { id: 'e1', d: 'M 265 103 L 365 205', label: 'Recall past', lx: 295, ly: 135 },
          { id: 'e2', d: 'M 265 363 L 365 265', label: 'Find policy', lx: 292, ly: 332 },
          { id: 'e3', d: 'M 595 205 L 695 103', label: 'Run Python', lx: 650, ly: 135 },
          { id: 'e4', d: 'M 595 265 L 695 363', label: 'Plug in MCP', lx: 650, ly: 332 }
        ],
        steps: [
          {
            edge: 'e1', active: ['mem', 'agent'], done: ['mem'], status: { mem: 'RECALLED', agent: 'REMEMBERS' }, actor: 'Memory', action: 'Check Past Notes (Memory)',
            plainText: `<strong>1. Remember the Past:</strong> With ${termBtn('memory', 'memory=True')}, the Agent recalls helpful facts from earlier runs automatically.`,
            devText: `<strong>Semantic Memory:</strong> CrewAI queries Short/Long/Entity memory by vector similarity before prompting the LLM.`,
            why: 'Why this matters: You don\'t have to repeat customer preferences or past decisions every single time.',
            plainBreakdown: 'Plain English: Like flipping open your notebook to remember what happened last week.',
            payload: `crew = Crew(\n  agents=[agent],\n  tasks=[task],\n  memory=True  # turns on recall!\n)`
          },
          {
            edge: 'e2', active: ['rag', 'agent'], done: ['mem', 'rag'], status: { rag: '3 PAGES FOUND', agent: 'OPEN-BOOK' }, actor: 'RAG Knowledge Base', action: 'Look Up Company Docs (RAG)',
            plainText: `<strong>2. Open-Book Lookup:</strong> ${termBtn('rag', 'RAG')} searches <strong>${d.rag}</strong> and hands the Agent the top 3 matching policy paragraphs.`,
            devText: `<strong>Local RAG:</strong> Embeds query and retrieves top-3 chunks from Qdrant collection <code>${d.label.toLowerCase()}_kb</code>.`,
            why: 'Why this matters: Your private company documents stay private and up to date without retraining the AI.',
            plainBreakdown: `Plain English: Instead of guessing company rules, the Agent reads the exact paragraphs from ${d.rag}.`,
            payload: `# RAG retrieves top-3 matching policy snippets:\nresults = qdrant.search(query, top_k=3)`
          },
          {
            edge: 'e3', active: ['agent', 'basetool'], done: ['mem', 'rag', 'basetool'], status: { basetool: 'VERIFIED ✓' }, actor: d.tool, action: 'Call Custom Python Tool',
            plainText: `<strong>3. Run Custom Tool:</strong> The Agent calls your Python ${termBtn('tool', 'Tool')} (<strong>${d.tool}</strong>) to verify live numbers.`,
            devText: `<strong>Custom BaseTool:</strong> Executes <code>${d.tool}._run()</code> with Pydantic-validated <code>args_schema</code>.`,
            why: 'Why this matters: Any Python function you can write can become an Agent superpower in 10 lines.',
            plainBreakdown: `Plain English: Runs your custom ${d.tool} script to pull today's live record.`,
            payload: `class ${d.tool}(BaseTool):\n  name = "${d.tool}"\n  def _run(self, id: str): ...`
          },
          {
            edge: 'e4', active: ['agent', 'mcp'], done: ['mem', 'rag', 'basetool', 'mcp', 'agent'], kind: 'ok', status: { mcp: 'CONNECTED ✓', agent: 'READY ✓' }, actor: 'MCP Server', action: 'Plug Into External Apps (MCP)',
            plainText: `<strong>4. Plug-and-Play Tools:</strong> ${termBtn('mcp', 'MCPServerAdapter')} connects to external apps (databases, files, SaaS) like USB-C — no custom wrapper code needed!`,
            devText: `<strong>MCP Integration:</strong> <code>with MCPServerAdapter(params) as mcp_tools:</code> discovers & cleans up MCP server tools automatically.`,
            why: 'Why this matters: Instead of building 20 custom integrations, plug into existing MCP servers in 3 lines.',
            plainBreakdown: 'Plain English: Your Agent now has memory + company docs + custom code + plug-and-play external apps!',
            payload: `with MCPServerAdapter(server_params) as mcp_tools:\n  agent = Agent(role="${d.a1}", tools=mcp_tools)`
          }
        ],
        quiz: {
          q: 'Quick Check: What is the difference between RAG and a Custom Tool?',
          options: [
            'RAG searches your documents/policies for text; a Tool runs code or live API/DB lookups',
            'They are the exact same thing with two names',
            'RAG is only used for generating images'
          ],
          answer: 0,
          explainOk: 'Awesome! Think of RAG as "reading the handbook" and Tools as "running live actions & lookups".',
          explainNo: 'Tip: Think of RAG as searching your company handbook (open-book reading), while Tools run live functions or API calls!'
        }
      },
      {
        id: 'flows-hitl',
        num: '07 · Flows & HITL',
        title: 'Smart Routing (Flows) & Human Approval',
        subtitle: 'Drag the dollar slider below — watch how a Flow chooses fast Python, an AI Crew, or Human Approval!',
        analogy: `<strong>Everyday Analogy:</strong> Airport security lanes — small routine items go through fast auto-scan (Python), medium items get an inspector (AI Crew), and high-value items require a supervisor's signature (${termBtn('hitl', 'HITL')})!`,
        devGoal: `<strong>Key APIs:</strong> <code>Flow[FlowState]</code> with <code>@start()</code>, <code>@router()</code>, <code>@listen()</code>, <code>or_()</code>, and <code>human_input=True</code>.`,
        extraSlider: { label: 'Try It — Drag Case Value ($k):', min: 10, max: 200, step: 10, value: loanAmt, isHitl: branch === 'hitl' },
        nodes: [
          { id: 'st', x: 30, y: 185, w: 165, h: 92, tag: '@start()', title: '1. Start Flow', sub: `Value: $${loanAmt}k`, color: '#38bdf8', icon: '🚀', explain: 'The entry point of a CrewAI Flow. Loads your data into a clean shared state object.', analogy: 'Checking in at the entrance gate.', api: '@start() def intake(self):' },
          { id: 'rt', x: 260, y: 180, w: 185, h: 102, tag: '@router()', title: '2. If/Else Switch', sub: 'Checks $ amount', color: '#facc15', icon: '🔀', explain: 'Plain, predictable Python if/else logic that picks which lane the case goes down.', analogy: 'A railway switch steering the train onto the right track.', api: '@router(intake) def route(self):' },
          { id: 'b1', x: 540, y: 40, w: 205, h: 86, tag: 'LANE 1 (≤ $50k)', title: 'Auto-Approve', sub: 'Fast Python · $0 AI cost', color: '#34d399', icon: '⚡', explain: 'Small cases don\'t even need an AI! Pure Python approves them in 1 millisecond.', analogy: 'Express self-checkout lane.', api: '@listen("auto")' },
          { id: 'b2', x: 540, y: 188, w: 205, h: 86, tag: 'LANE 2 ($51k–$100k)', title: 'AI Specialist Crew', sub: 'Crew runs inside Flow', color: '#a855f7', icon: '🤖', explain: 'Medium cases launch a full CrewAI specialist team to investigate thoroughly.', analogy: 'Sending a case to the specialist review desk.', api: '@listen("crew")' },
          { id: 'b3', x: 540, y: 336, w: 205, h: 86, tag: 'LANE 3 (> $100k)', title: 'Human Approval', sub: 'human_input=True', color: '#fb7185', icon: '👤', explain: 'High-stakes cases pause and ask a real human to Approve or Request Revision.', analogy: 'Requiring a bank manager\'s signature.', api: 'Task(..., human_input=True)' },
          { id: 'end', x: 800, y: 185, w: 135, h: 92, tag: 'or_(...)', title: 'Finalize', sub: 'Save state', color: '#34d399', icon: '💾', explain: 'Whichever lane ran, all paths finish here so logging and saving happen in one place.', analogy: 'The shared exit & receipt printer.', api: '@listen(or_(...))' }
        ],
        edges: [
          { id: 'e1', d: 'M 195 231 L 260 231', label: 'self.state', lx: 227, ly: 218 },
          { id: 'e2', d: 'M 445 208 Q 492 83 540 83', label: '≤ $50k', lx: 482, ly: 112 },
          { id: 'e3', d: 'M 445 231 L 540 231', label: '$51k–$100k', lx: 492, ly: 218 },
          { id: 'e4', d: 'M 445 254 Q 492 379 540 379', label: '> $100k', lx: 482, ly: 350 },
          { id: 'e5', d: 'M 745 83 Q 775 83 800 212', label: '', lx: 775, ly: 130 },
          { id: 'e6', d: 'M 745 231 L 800 231', label: '', lx: 772, ly: 220 },
          { id: 'e7', d: 'M 745 379 Q 775 379 800 250', label: '', lx: 775, ly: 330 }
        ],
        steps: [
          {
            edge: 'e1', active: ['st', 'rt'], done: ['st'], status: { st: `$${loanAmt}k`, rt: 'CHECKING RULES' }, actor: 'Flow @start', action: 'Load Case Into Shared State',
            plainText: `<strong>Start the Flow:</strong> Regular Python loads the case amount (<strong>$${loanAmt}k</strong>) into shared state and sends it to the ${termBtn('flow', '@router')} switch.`,
            devText: `<strong>@start():</strong> Populates typed Pydantic <code>self.state.amount = ${loanAmt}</code> and passes control to <code>@router</code>.`,
            why: 'Why this matters: Flows give you 100% predictable Python control around your AI teams.',
            plainBreakdown: `Plain English: Case arrives with value $${loanAmt}k. Time to decide which lane it belongs in!`,
            payload: `class CaseState(BaseModel):\n  amount: int = ${loanAmt}\n  status: str = "PENDING"`
          },
          ...hitlSteps
        ],
        quiz: {
          q: 'Quick Check: Why put a CrewAI Flow (@router) in front of your AI Crew?',
          options: [
            'So simple rules run in fast free Python, AI handles complex cases, and risky ones pause for humans',
            'Because CrewAI Agents don\'t work without sliders',
            'To send every single tiny request to the most expensive LLM'
          ],
          answer: 0,
          explainOk: 'Bingo! Flows combine the best of both worlds: strict Python control + flexible AI Crews + Human safety.',
          explainNo: 'Close! A Flow lets you use cheap deterministic Python for easy cases, AI Crews for judgment calls, and Human approval for high-risk ones.'
        }
      },
      {
        id: 'guardrails-mlflow',
        num: '08 · Safety & Logs',
        title: 'Guardrails (Auto-Fix) & MLflow',
        subtitle: 'Catch mistakes automatically before users see them, let the Agent fix itself, and log every run.',
        analogy: `<strong>Everyday Analogy:</strong> A built-in quality inspector (${termBtn('guardrail', 'Guardrail')}) checks every draft before shipping — and a flight recorder (<strong>MLflow</strong>) logs cost, speed, and quality!`,
        devGoal: `<strong>Key APIs:</strong> <code>Task(..., output_pydantic=Model, guardrail=check_fn)</code> + <code>mlflow.crewai.autolog()</code>.`,
        guardrailToggle: true,
        nodes: [
          { id: 'ag', x: 45, y: 175, w: 205, h: 112, tag: 'AGENT + FORMAT', title: clip(d.a2, 20), sub: 'Structured output', color: '#f97316', icon: '🤖', explain: 'Writes the draft answer in a strict Pydantic structure and fixes it if the Guardrail flags a problem.', analogy: 'A writer filling out a required form.', api: 'output_pydantic=ReportModel' },
          { id: 'gr', x: 355, y: 175, w: 225, h: 112, tag: 'QUALITY INSPECTOR', title: 'Python Guardrail', sub: 'Returns (Pass?, Feedback)', color: '#10b981', icon: '🛡️', explain: 'A plain Python function you write that returns (True, result) to approve or (False, "fix message") to retry.', analogy: 'An automated compliance checklist.', api: 'guardrail=validate_output' },
          { id: 'ok', x: 695, y: 65, w: 225, h: 98, tag: 'SAFE OUTPUT', title: clip(d.guardPass, 22), sub: 'Verified & compliant', color: '#34d399', icon: '✅', explain: 'Only drafts that pass your Python checks ever reach your users.', analogy: 'Stamped "Passed QA" and shipped.', api: 'CrewOutput.pydantic' },
          { id: 'ml', x: 695, y: 295, w: 225, h: 98, tag: 'FLIGHT RECORDER', title: 'MLflow Trace & Score', sub: 'Steps · Tokens · Eval', color: '#38bdf8', icon: '📈', explain: 'Records every prompt, tool call, retry, token cost, and quality score so you can debug and improve over time.', analogy: 'An airplane black box + report card.', api: 'mlflow.crewai.autolog()' }
        ],
        edges: [
          { id: 'e1', d: 'M 250 218 L 355 218', label: 'Submit Draft', lx: 302, ly: 205 },
          { id: 'e2', d: 'M 467 287 C 467 390, 147 390, 147 287', label: 'FAIL → Auto-Retry with feedback', lx: 307, ly: 376, dashed: true },
          { id: 'e3', d: 'M 580 210 Q 635 114 695 114', label: 'PASS ✓', lx: 625, ly: 130 },
          { id: 'e4', d: 'M 580 250 Q 635 344 695 344', label: 'Log trace', lx: 620, ly: 335, dashed: true }
        ],
        steps: guardrailSteps,
        quiz: {
          q: 'Quick Check: What happens when a CrewAI Guardrail returns (False, "Missing disclaimer")?',
          options: [
            'CrewAI automatically sends that message back so the Agent fixes its draft and retries',
            'The broken draft is immediately shown to the customer anyway',
            'Your whole computer shuts down'
          ],
          answer: 0,
          explainOk: 'You got it! Returning (False, feedback) triggers an automatic self-correction loop so the Agent fixes the exact mistake.',
          explainNo: 'Not quite — CrewAI passes your exact feedback string back to the Agent so it can fix the issue automatically!'
        }
      }
    ];
  }

  /* ===================== State ===================== */
  let currentDomain = 'banking';
  let currentMode = 'beginner'; // 'beginner' | 'developer'
  let inspectorPane = 'plain';  // 'plain' | 'code'
  let currentSceneIdx = 0;
  let currentStepIdx = -1;
  let selectedNodeId = null;
  let selectedPrimerId = 'agent';
  let loanAmount = 120;
  let hitlDecision = 'pending'; // 'pending' | 'approve' | 'revise'
  let guardSimulateFail = true;
  let playing = false;
  let playTimer = null;
  let speedMult = 1;
  let animRaf = 0;
  let builderProcess = 'sequential';
  let simTimers = [];

  let progress = loadProgress();
  const quizAnswers = {}; // sceneId -> chosenIdx

  const $ = id => document.getElementById(id);

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          visited: Array.isArray(p.visited) ? p.visited : [],
          quizzes: Array.isArray(p.quizzes) ? p.quizzes : []
        };
      }
    } catch { /* ignore storage errors */ }
    return { visited: [], quizzes: [] };
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
    renderProgress();
  }

  function markVisited(sceneId) {
    if (!progress.visited.includes(sceneId)) {
      progress.visited.push(sceneId);
      saveProgress();
    }
  }

  function markQuizPassed(sceneId) {
    if (!progress.quizzes.includes(sceneId)) {
      progress.quizzes.push(sceneId);
      saveProgress();
    }
  }

  function activeScene() {
    return getScenes(DOMAINS[currentDomain], { loanAmt: loanAmount, hitlDecision, guardSimulateFail })[currentSceneIdx];
  }

  /* ===================== Progress Bar ===================== */
  function renderProgress() {
    const v = progress.visited.length;
    const q = progress.quizzes.length;
    const pct = Math.round(((v + q) / 16) * 100);
    if ($('cv-progress-text')) {
      $('cv-progress-text').textContent = `${v} / 8 lessons explored • ${q} / 8 quick checks passed`;
    }
    if ($('cv-progress-fill')) {
      $('cv-progress-fill').style.width = `${pct}%`;
    }
  }

  /* ===================== 60-Second Mental Model Primer ===================== */
  function renderPrimer() {
    const grid = $('cv-blocks-grid');
    if (!grid) return;
    grid.innerHTML = PRIMER_BLOCKS.map(b => `
      <button type="button" class="cv-block-card${b.id === selectedPrimerId ? ' active' : ''}" style="--bc:${b.color}" data-primer="${b.id}">
        <div class="cv-block-top">
          <span class="cv-block-icon">${b.icon}</span>
          <span class="cv-block-tag">${b.tag}</span>
        </div>
        <strong>${b.name}</strong>
        <span class="cv-block-analogy">${b.analogy}</span>
      </button>
    `).join('');

    grid.querySelectorAll('.cv-block-card').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedPrimerId = btn.dataset.primer;
        renderPrimer();
        renderTabs();
      });
    });

    const blk = PRIMER_BLOCKS.find(b => b.id === selectedPrimerId) || PRIMER_BLOCKS[0];
    $('cv-block-detail').innerHTML = `
      <div class="cv-block-detail-text">${blk.detail}</div>
      <button type="button" class="cv-btn sm primary" id="cv-primer-jump">Watch Lesson ${blk.jumpScene + 1} &rarr;</button>
    `;
    $('cv-primer-jump').addEventListener('click', () => jumpToScene(blk.jumpScene));
  }

  /* ===================== Tabs ===================== */
  function renderTabs() {
    const scenes = getScenes(DOMAINS[currentDomain], { loanAmt: loanAmount, hitlDecision, guardSimulateFail });
    const blk = PRIMER_BLOCKS.find(b => b.id === selectedPrimerId);
    const related = new Set(blk ? blk.scenes : []);

    $('cv-tabs').innerHTML = scenes.map((s, i) => {
      const doneQuiz = progress.quizzes.includes(s.id);
      const seen = progress.visited.includes(s.id);
      const badge = doneQuiz ? '★' : seen ? '✓' : '';
      const cls = ['cv-tab', i === currentSceneIdx ? 'active' : '', related.has(i) && i !== currentSceneIdx ? 'related' : ''].filter(Boolean).join(' ');
      return `
        <button type="button" class="${cls}" data-scene="${i}">
          <div class="cv-tab-head">
            <span class="cv-tab-num">${s.num}</span>
            ${badge ? `<span class="cv-tab-badge" title="${doneQuiz ? 'Quick check passed' : 'Explored'}">${badge}</span>` : ''}
          </div>
          <span class="cv-tab-title">${s.title}</span>
        </button>
      `;
    }).join('');

    $('cv-tabs').querySelectorAll('.cv-tab').forEach(btn => {
      btn.addEventListener('click', () => jumpToScene(Number(btn.dataset.scene)));
    });
  }

  function jumpToScene(idx) {
    stopPlay();
    currentSceneIdx = Math.max(0, Math.min(7, idx));
    currentStepIdx = -1;
    selectedNodeId = null;
    hitlDecision = 'pending';
    renderAll();
    startPlay();
    const stage = document.querySelector('.cv-workspace');
    if (stage && window.scrollY > stage.offsetTop + 120) {
      stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ===================== SVG Canvas ===================== */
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
      const isSel = selectedNodeId === n.id;
      const cls = ['cv-node-g', isAct ? 'active' : '', isDone ? 'done' : '', isErr ? 'err' : '', isDim ? 'dim' : '', isSel ? 'selected' : ''].filter(Boolean).join(' ');
      const st = step?.status?.[n.id] || (isDone ? 'DONE' : 'READY');
      const stColor = isErr ? '#fca5a5' : (isDone || st.includes('✓')) ? '#6ee7b7' : isAct ? '#fde047' : '#64748b';
      return `
        <g class="${cls}" style="--nc:${n.color}" data-node="${n.id}" tabindex="0" role="button" aria-label="Inspect ${n.title}">
          <rect class="cv-node-rect" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" />
          <rect x="${n.x}" y="${n.y}" width="${n.w}" height="4" rx="2" fill="${n.color}" opacity="${isAct ? 1 : 0.7}" />
          <text x="${n.x + 14}" y="${n.y + 26}" font-size="16">${n.icon}</text>
          <text class="cv-node-badge" x="${n.x + 38}" y="${n.y + 24}" fill="${n.color}">${n.tag}</text>
          <text class="cv-node-title" x="${n.x + 14}" y="${n.y + 52}">${n.title}</text>
          <text class="cv-node-sub" x="${n.x + 14}" y="${n.y + 72}">${n.sub}</text>
          <text class="cv-node-status" x="${n.x + n.w - 12}" y="${n.y + n.h - 10}" text-anchor="end" fill="${stColor}">${st}</text>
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

    // Make every SVG box clickable + keyboard-accessible!
    $('cv-svg').querySelectorAll('.cv-node-g').forEach(g => {
      const openNode = () => {
        stopPlay();
        selectedNodeId = g.dataset.node;
        renderNodeInspector(scene);
        renderSVG(scene);
      };
      g.addEventListener('click', openNode);
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNode(); }
      });
    });

    if (step) animatePackets([step.edge, ...(step.extraEdges || [])], step.kind || 'act');
  }

  function renderNodeInspector(scene) {
    const box = $('cv-node-inspector');
    const node = scene.nodes.find(n => n.id === selectedNodeId);
    if (!node) {
      box.hidden = true;
      return;
    }
    const stepIdx = scene.steps.findIndex(s => s.active.includes(node.id));
    box.hidden = false;
    box.innerHTML = `
      <div class="cv-node-insp-main">
        <div class="cv-node-insp-title">
          <span>${node.icon}</span>
          <span>${node.title}</span>
          <span class="cv-node-insp-tag">${node.tag}</span>
        </div>
        <p class="cv-node-insp-desc">${node.explain}</p>
        <div class="cv-node-insp-meta">
          <span>&#128161; <strong>Analogy:</strong> ${node.analogy}</span>
          <span>&#128187; <code>${node.api}</code></span>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        ${stepIdx >= 0 ? `<button type="button" class="cv-btn sm primary" id="cv-node-jump">Jump to Its Step</button>` : ''}
        <button type="button" class="cv-btn sm" id="cv-node-close">&times; Close</button>
      </div>
    `;
    const jmp = $('cv-node-jump');
    if (jmp) {
      jmp.addEventListener('click', () => {
        currentStepIdx = stepIdx;
        renderAll();
      });
    }
    $('cv-node-close').addEventListener('click', () => {
      selectedNodeId = null;
      renderNodeInspector(scene);
      renderSVG(scene);
    });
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

  /* ===================== Inspector, Analogy, Extra Bar & Quiz ===================== */
  function renderInspector(scene) {
    $('cv-scene-title').textContent = scene.title;
    $('cv-scene-sub').textContent = scene.subtitle;

    // Beginner Analogy vs Dev Goal bar
    $('cv-analogy-bar').innerHTML = `
      <span class="cv-analogy-icon">${currentMode === 'beginner' ? '💡' : '⚙️'}</span>
      <div>${currentMode === 'beginner' ? scene.analogy : scene.devGoal}</div>
    `;
    wireGlossaryLinks($('cv-analogy-bar'));

    // Extra Interactive Bar (Slider + HITL buttons / Guardrail toggle / Timing)
    const extra = $('cv-extra-bar');
    if (scene.extraSlider) {
      extra.hidden = false;
      extra.innerHTML = `
        <span>&#127919; ${scene.extraSlider.label}</span>
        <input type="range" id="cv-loan-slider" min="${scene.extraSlider.min}" max="${scene.extraSlider.max}" step="${scene.extraSlider.step}" value="${loanAmount}">
        <strong>$${loanAmount}k</strong>
        <span style="color:#cbd5e1;">(≤$50k Auto · $51k–$100k AI Crew · &gt;$100k Human Approval)</span>
        ${scene.extraSlider.isHitl ? `
          <div style="display:flex;gap:6px;margin-left:auto;">
            <button type="button" class="cv-btn sm success" id="cv-hitl-approve">&#9989; Approve as Human</button>
            <button type="button" class="cv-btn sm danger" id="cv-hitl-revise">&#8617;&#65039; Request Revision</button>
          </div>
        ` : ''}
      `;
      $('cv-loan-slider').addEventListener('input', e => {
        stopPlay();
        loanAmount = Number(e.target.value);
        hitlDecision = 'pending';
        currentStepIdx = 1;
        renderAll();
      });
      if ($('cv-hitl-approve')) {
        $('cv-hitl-approve').addEventListener('click', () => {
          stopPlay();
          hitlDecision = 'approve';
          currentStepIdx = 1;
          renderAll();
        });
      }
      if ($('cv-hitl-revise')) {
        $('cv-hitl-revise').addEventListener('click', () => {
          stopPlay();
          hitlDecision = 'revise';
          currentStepIdx = 1;
          renderAll();
        });
      }
    } else if (scene.guardrailToggle) {
      extra.hidden = false;
      extra.innerHTML = `
        <span>&#128737;&#65039; <strong>Try Guardrail Scenarios:</strong></span>
        <button type="button" class="cv-btn sm ${guardSimulateFail ? 'primary' : ''}" id="cv-gr-fail">Simulate Draft 1 Mistake (Auto-Retry)</button>
        <button type="button" class="cv-btn sm ${!guardSimulateFail ? 'success' : ''}" id="cv-gr-pass">Simulate Clean First Draft (Instant Pass)</button>
      `;
      $('cv-gr-fail').addEventListener('click', () => {
        stopPlay(); guardSimulateFail = true; currentStepIdx = 0; renderAll(); startPlay();
      });
      $('cv-gr-pass').addEventListener('click', () => {
        stopPlay(); guardSimulateFail = false; currentStepIdx = 0; renderAll(); startPlay();
      });
    } else if (scene.timingBadge) {
      extra.hidden = false;
      extra.innerHTML = `<span>${scene.timingBadge}</span>`;
    } else {
      extra.hidden = true;
    }

    // Thin step progress bar
    const stepPct = currentStepIdx >= 0 ? Math.round(((currentStepIdx + 1) / scene.steps.length) * 100) : 0;
    $('cv-step-progress-fill').style.width = `${stepPct}%`;

    // Step Callout & Right Inspector
    const step = currentStepIdx >= 0 ? scene.steps[currentStepIdx] : null;
    $('cv-step-badge').textContent = step ? `STEP ${currentStepIdx + 1} / ${scene.steps.length}` : 'READY';
    $('cv-callout-text').innerHTML = step
      ? (currentMode === 'beginner' ? step.plainText : step.devText)
      : 'Click <strong>&#9654; Play</strong> or <strong>Next</strong> to walk through this lesson step by step.';
    $('cv-callout-why').textContent = step ? `💡 ${step.why}` : 'Tip: Click any diagram box above to learn what it does in plain English.';
    wireGlossaryLinks($('cv-callout-text'));

    $('cv-kv-actor').textContent = step ? step.actor : 'Standby';
    $('cv-kv-action').textContent = step ? step.action : 'Press Play';

    // Plain English vs Python Code mini-tabs
    $('cv-tab-plain').classList.toggle('active', inspectorPane === 'plain');
    $('cv-tab-code').classList.toggle('active', inspectorPane === 'code');
    const payloadEl = $('cv-payload');
    if (inspectorPane === 'plain') {
      payloadEl.classList.add('plain-mode');
      payloadEl.textContent = step
        ? step.plainBreakdown
        : `Example: ${DOMAINS[currentDomain].label} (${DOMAINS[currentDomain].input}). Press Play or click any step below to see a plain-English walkthrough.`;
    } else {
      payloadEl.classList.remove('plain-mode');
      payloadEl.textContent = step
        ? step.payload
        : `# Example: ${DOMAINS[currentDomain].label}\n# Press Play or click any step below to see the exact CrewAI Python code.`;
    }

    // Steps timeline list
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

    renderNodeInspector(scene);
    renderQuiz(scene);

    // Lesson Footer Prev / Next
    $('cv-lesson-counter').textContent = `Lesson ${currentSceneIdx + 1} of 8`;
    $('cv-prev-scene-btn').disabled = currentSceneIdx === 0;
    $('cv-next-scene-btn').textContent = currentSceneIdx === 7 ? 'Go to Hands-On Builder ↓' : 'Next Lesson →';
  }

  function renderQuiz(scene) {
    const box = $('cv-quiz-box');
    const q = scene.quiz;
    const chosen = quizAnswers[scene.id];
    const passed = progress.quizzes.includes(scene.id);

    box.innerHTML = `
      <div class="cv-quiz-head">
        <span class="cv-quiz-pill${passed ? ' passed' : ''}">${passed ? '★ Quick Check Passed' : '🧠 1-Question Quick Check'}</span>
        <span style="font-size:0.74rem;color:#94a3b8;">Test what you just saw</span>
      </div>
      <p class="cv-quiz-q">${q.q}</p>
      <div class="cv-quiz-opts">
        ${q.options.map((opt, idx) => {
          let cls = 'cv-quiz-opt';
          if (chosen !== undefined) {
            if (idx === q.answer) cls += ' correct';
            else if (idx === chosen) cls += ' wrong';
          }
          return `<button type="button" class="${cls}" data-opt="${idx}">${opt}</button>`;
        }).join('')}
      </div>
      ${chosen !== undefined ? `
        <div class="cv-quiz-feedback ${chosen === q.answer ? 'ok' : 'no'}">
          ${chosen === q.answer ? '✅ ' + q.explainOk : '💡 ' + q.explainNo}
        </div>
      ` : ''}
    `;

    box.querySelectorAll('.cv-quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.opt);
        quizAnswers[scene.id] = idx;
        if (idx === q.answer) markQuizPassed(scene.id);
        renderQuiz(scene);
        renderTabs();
      });
    });
  }

  /* ===================== Build Your First Crew Playground ===================== */
  function renderBuilder() {
    const d = DOMAINS[currentDomain];
    const useTool = $('cb-tool').checked;
    const useMem = $('cb-memory').checked;
    const useGuard = $('cb-guardrail').checked;
    const useHitl = $('cb-hitl').checked;

    const procLabel = builderProcess === 'sequential' ? 'Sequential' : builderProcess === 'parallel' ? 'Parallel' : 'Hierarchical';
    const agentCount = builderProcess === 'hierarchical' ? '2 Specialists + Manager' : '2 Agents';
    $('cv-builder-badge').textContent = `${procLabel} • ${agentCount}`;

    // Mini Blueprint
    const bpNodes = [];
    bpNodes.push(`<div class="cv-bp-node" style="--bpc:#38bdf8"><strong>📥 Input</strong><span>${d.shortInput}</span></div>`);
    if (builderProcess === 'hierarchical') {
      bpNodes.push('<span class="cv-bp-arrow">&rarr;</span>');
      bpNodes.push(`<div class="cv-bp-node" style="--bpc:#a855f7"><strong>👔 Manager</strong><span>${d.a3}</span></div>`);
    }
    bpNodes.push('<span class="cv-bp-arrow">&rarr;</span>');
    bpNodes.push(`<div class="cv-bp-node" style="--bpc:#f97316"><strong>🤖 ${d.a1}</strong><span>${useTool ? '🛠️ ' + d.shortTool : 'LLM reasoning'}${builderProcess === 'parallel' ? ' · Async' : ''}</span></div>`);
    bpNodes.push(`<span class="cv-bp-arrow">${builderProcess === 'parallel' ? '+' : '&rarr;'}</span>`);
    bpNodes.push(`<div class="cv-bp-node" style="--bpc:#a855f7"><strong>🤖 ${d.a2}</strong><span>${useHitl ? '👤 Human check' : 'Drafts verdict'}${builderProcess === 'parallel' ? ' · Async' : ''}</span></div>`);
    if (useGuard) {
      bpNodes.push('<span class="cv-bp-arrow">&rarr;</span>');
      bpNodes.push(`<div class="cv-bp-node" style="--bpc:#10b981"><strong>🛡️ Guardrail</strong><span>Auto-check & retry</span></div>`);
    }
    bpNodes.push('<span class="cv-bp-arrow">&rarr;</span>');
    bpNodes.push(`<div class="cv-bp-node" style="--bpc:#34d399"><strong>✅ Output</strong><span>${useMem ? '🧠 Saved to Memory' : 'CrewOutput.raw'}</span></div>`);
    $('cv-builder-blueprint').innerHTML = bpNodes.join('');

    // Live Beginner-Commented Python Code
    const lines = [
      `# =====================================================`,
      `# My First CrewAI Team (${d.label} Example)`,
      `# Install: pip install crewai`,
      `# =====================================================`,
      `from crewai import Agent, Task, Crew, Process`,
      ...(useTool ? [`from crewai.tools import BaseTool`] : []),
      ``
    ];

    if (useTool) {
      lines.push(
        `# 1. Give your agent "hands" to look up live facts`,
        `class ${d.tool}(BaseTool):`,
        `    name: str = "${d.tool}"`,
        `    description: str = "Looks up live ${d.label.toLowerCase()} records."`,
        `    def _run(self, case_id: str) -> str:`,
        `        return f"Verified live data for {case_id}"`,
        ``
      );
    }

    if (useGuard) {
      lines.push(
        `# Safety Guardrail: catches mistakes & tells the agent to fix them`,
        `def safety_guardrail(result):`,
        `    if len(result.raw.strip()) < 20:`,
        `        return (False, "Too short! Include clear reasoning.")`,
        `    return (True, result.raw)`,
        ``
      );
    }

    lines.push(
      `# 2. Hire your specialist AI teammates (Agents)`,
      `researcher = Agent(`,
      `    role="${d.a1}",`,
      `    goal="Gather accurate facts for {case}",`,
      `    backstory="Detail-oriented ${d.label.toLowerCase()} specialist.",`,
      ...(useTool ? [`    tools=[${d.tool}()],  # can fetch real data`] : [`    tools=[],  # pure LLM reasoning`]),
      `    verbose=True,`,
      `)`,
      ``,
      `analyst = Agent(`,
      `    role="${d.a2}",`,
      `    goal="Write a clear, compliant recommendation for {case}",`,
      `    backstory="Senior reviewer who writes concise reports.",`,
      `    verbose=True,`,
      `)`,
      ``,
      `# 3. Write sticky-note assignments (Tasks)`,
      `task_1 = Task(`,
      `    description="Investigate {case} and list verified facts.",`,
      `    expected_output="A short bullet list of verified facts.",`,
      `    agent=researcher,`,
      ...(builderProcess === 'parallel' ? [`    async_execution=True,  # runs at the same time!`] : []),
      `)`,
      ``,
      `task_2 = Task(`,
      `    description="Review findings and produce the final decision.",`,
      `    expected_output="A clear final verdict with next steps.",`,
      `    agent=analyst,`,
      ...(builderProcess === 'sequential' ? [`    context=[task_1],  # receives Task 1's output`] : []),
      ...(builderProcess === 'parallel' ? [`    async_execution=True,  # runs alongside Task 1!`] : []),
      ...(useGuard ? [`    guardrail=safety_guardrail,  # auto-checks before finishing`] : []),
      ...(useHitl ? [`    human_input=True,  # pauses for YOUR approval!`] : []),
      `)`,
      ``
    );

    if (builderProcess === 'parallel') {
      lines.push(
        `# Fan-In Task: merges both parallel tasks together`,
        `join_task = Task(`,
        `    description="Combine both reports into one final brief.",`,
        `    expected_output="One unified summary.",`,
        `    agent=analyst,`,
        `    context=[task_1, task_2],  # waits for both to finish!`,
        `)`,
        ``
      );
    }

    lines.push(
      `# 4. Assemble the Team (Crew) and press Go (kickoff)`,
      `crew = Crew(`,
      `    agents=[researcher, analyst],`,
      `    tasks=[${builderProcess === 'parallel' ? 'task_1, task_2, join_task' : 'task_1, task_2'}],`,
      `    process=Process.${builderProcess === 'hierarchical' ? 'hierarchical' : 'sequential'},`,
      ...(builderProcess === 'hierarchical' ? [`    manager_llm="gpt-4o",  # Manager delegates & reviews`] : []),
      ...(useMem ? [`    memory=True,  # remembers facts across runs`] : []),
      `)`,
      ``,
      `result = crew.kickoff(inputs={"case": "${d.input}"})`,
      `print(result.raw)`
    );

    $('cv-builder-code').textContent = lines.join('\n');
  }

  function runBuilderSimulation() {
    simTimers.forEach(clearTimeout);
    simTimers = [];
    const d = DOMAINS[currentDomain];
    const useTool = $('cb-tool').checked;
    const useMem = $('cb-memory').checked;
    const useGuard = $('cb-guardrail').checked;
    const useHitl = $('cb-hitl').checked;

    const events = [
      { tag: 'KICKOFF', cls: '', msg: `Starting ${builderProcess.toUpperCase()} Crew with input: "${d.input}"` }
    ];
    if (useMem) events.push({ tag: 'MEMORY', cls: '', msg: `Recalled past ${d.label} context from team memory.` });
    if (builderProcess === 'hierarchical') {
      events.push({ tag: 'MANAGER', cls: '', msg: `${d.a3} plans the workflow and delegates Task 1 to ${d.a1}.` });
    }
    if (builderProcess === 'parallel') {
      events.push({ tag: 'ASYNC', cls: '', msg: `Launching ${d.a1} AND ${d.a2} at the exact same time!` });
    }
    events.push({ tag: 'AGENT 1', cls: '', msg: `${d.a1} is analyzing ${d.shortInput}...` });
    if (useTool) {
      events.push({ tag: 'TOOL', cls: 'ok', msg: `${d.tool}._run() returned live verified records ✓` });
    }
    events.push({ tag: 'AGENT 2', cls: '', msg: `${d.a2} drafts the final recommendation.` });
    if (useGuard) {
      events.push({ tag: 'GUARDRAIL', cls: 'warn', msg: `Checking draft rules... Passed all safety checks ✓` });
    }
    if (useHitl) {
      events.push({ tag: 'HITL', cls: 'warn', msg: `Paused for human sign-off... Human clicked APPROVE ✓` });
    }
    events.push({ tag: 'DONE', cls: 'ok', msg: `CrewOutput.raw ready → "${d.guardPass}"` });

    const out = $('cv-builder-console');
    out.innerHTML = '';
    events.forEach((ev, i) => {
      const t = setTimeout(() => {
        const div = document.createElement('div');
        div.className = `cv-sim-line ${ev.cls}`;
        div.innerHTML = `<span class="t-tag">${ev.tag}</span>${ev.msg}`;
        out.appendChild(div);
        out.scrollTop = out.scrollHeight;
      }, i * 420);
      simTimers.push(t);
    });
  }

  /* ===================== Quick Decision Cheat Sheet ===================== */
  function renderCheatSheet() {
    const grid = $('cv-cheat-grid');
    if (!grid) return;
    grid.innerHTML = CHEAT_SHEET.map(c => `
      <article class="cv-cheat-card">
        <div>
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
          <div class="cv-cheat-when">${c.when}</div>
        </div>
        <button type="button" class="cv-btn sm" data-jump-scene="${c.scene}">Watch Lesson ${c.scene + 1} &rarr;</button>
      </article>
    `).join('');
    grid.querySelectorAll('[data-jump-scene]').forEach(btn => {
      btn.addEventListener('click', () => jumpToScene(Number(btn.dataset.jumpScene)));
    });
  }

  /* ===================== Glossary Drawer ===================== */
  function renderGlossary(filter = '', highlightKey = '') {
    const q = filter.trim().toLowerCase();
    const list = GLOSSARY.filter(g =>
      !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q) || g.code.toLowerCase().includes(q)
    );
    const host = $('cv-glossary-list');
    host.innerHTML = list.length ? list.map(g => `
      <div class="cv-gloss-item${g.key === highlightKey ? ' highlight' : ''}" data-gloss-key="${g.key}">
        <div class="cv-gloss-top">
          <strong>${g.term}</strong>
          <span class="cv-gloss-code">${g.code}</span>
        </div>
        <p>${g.def}</p>
        <div class="cv-gloss-analogy">&#128161; ${g.analogy}</div>
      </div>
    `).join('') : `<p style="color:#94a3b8;font-size:0.86rem;">No matching terms found for "${filter}".</p>`;

    if (highlightKey) {
      const target = host.querySelector(`[data-gloss-key="${highlightKey}"]`);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
    }
  }

  function openGlossary(termKey = '') {
    $('cv-glossary-backdrop').hidden = false;
    $('cv-glossary-drawer').hidden = false;
    $('cv-glossary-search').value = '';
    renderGlossary('', termKey);
    if (!termKey) $('cv-glossary-search').focus();
  }

  function closeGlossary() {
    $('cv-glossary-backdrop').hidden = true;
    $('cv-glossary-drawer').hidden = true;
  }

  function wireGlossaryLinks(container) {
    if (!container) return;
    container.querySelectorAll('.cv-term-link').forEach(btn => {
      btn.addEventListener('click', () => openGlossary(btn.dataset.term));
    });
  }

  /* ===================== Playback & Controls ===================== */
  function renderAll() {
    const scene = activeScene();
    markVisited(scene.id);
    renderProgress();
    renderTabs();
    renderSVG(scene);
    renderInspector(scene);
  }

  function stepForward() {
    const scene = activeScene();
    currentStepIdx = (currentStepIdx + 1) % scene.steps.length;
    renderAll();
  }

  function stepBackward() {
    const scene = activeScene();
    currentStepIdx = currentStepIdx <= 0 ? scene.steps.length - 1 : currentStepIdx - 1;
    renderAll();
  }

  function stopPlay() {
    playing = false;
    clearTimeout(playTimer);
    if ($('cv-play-btn')) $('cv-play-btn').innerHTML = '&#9654; Play';
    if ($('cv-live-dot')) $('cv-live-dot').classList.add('paused');
  }

  function startPlay() {
    stopPlay();
    playing = true;
    if ($('cv-play-btn')) $('cv-play-btn').innerHTML = '&#9208; Pause';
    if ($('cv-live-dot')) $('cv-live-dot').classList.remove('paused');
    const advance = () => {
      if (!playing) return;
      const scene = activeScene();
      if (currentStepIdx >= scene.steps.length - 1) {
        stopPlay();
        return;
      }
      currentStepIdx++;
      renderAll();
      playTimer = setTimeout(advance, Math.round(2700 / speedMult));
    };
    if (currentStepIdx >= activeScene().steps.length - 1) currentStepIdx = -1;
    advance();
  }

  function setMode(mode) {
    currentMode = mode;
    inspectorPane = mode === 'beginner' ? 'plain' : 'code';
    $('cv-mode-beginner').classList.toggle('active', mode === 'beginner');
    $('cv-mode-dev').classList.toggle('active', mode === 'developer');
    renderInspector(activeScene());
  }

  async function copyText(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    const orig = btn.innerHTML;
    btn.textContent = '✓ Copied!';
    setTimeout(() => { btn.innerHTML = orig; }, 1400);
  }

  /* ===================== Init ===================== */
  function init() {
    if (!$('cv-svg')) return;

    // Mode switch
    $('cv-mode-beginner').addEventListener('click', () => setMode('beginner'));
    $('cv-mode-dev').addEventListener('click', () => setMode('developer'));

    // Playback controls
    $('cv-play-btn').addEventListener('click', () => playing ? stopPlay() : startPlay());
    $('cv-prev-btn').addEventListener('click', () => { stopPlay(); stepBackward(); });
    $('cv-step-btn').addEventListener('click', () => { stopPlay(); stepForward(); });
    $('cv-reset-btn').addEventListener('click', () => { stopPlay(); currentStepIdx = -1; selectedNodeId = null; renderAll(); });
    $('cv-speed').addEventListener('change', e => { speedMult = Number(e.target.value); });

    // Lesson prev/next
    $('cv-prev-scene-btn').addEventListener('click', () => {
      if (currentSceneIdx > 0) jumpToScene(currentSceneIdx - 1);
    });
    $('cv-next-scene-btn').addEventListener('click', () => {
      if (currentSceneIdx < 7) jumpToScene(currentSceneIdx + 1);
      else $('cv-builder').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Domain switcher updates BOTH the stage and the Build-a-Crew playground
    $('cv-domain').addEventListener('change', e => {
      stopPlay();
      currentDomain = e.target.value;
      currentStepIdx = 0;
      selectedNodeId = null;
      renderAll();
      renderBuilder();
    });

    // Inspector Plain / Python mini-tabs + copy
    $('cv-tab-plain').addEventListener('click', () => { inspectorPane = 'plain'; renderInspector(activeScene()); });
    $('cv-tab-code').addEventListener('click', () => { inspectorPane = 'code'; renderInspector(activeScene()); });
    $('cv-copy-payload').addEventListener('click', () => copyText($('cv-payload').textContent, $('cv-copy-payload')));

    // Primer collapsible
    $('cv-primer-toggle').addEventListener('click', () => {
      const body = $('cv-primer-body');
      const hidden = !body.hidden;
      body.hidden = hidden;
      $('cv-primer-toggle').setAttribute('aria-expanded', String(!hidden));
      $('cv-primer-toggle').innerHTML = hidden ? 'Show 60-Second Guide &#9662;' : 'Hide Guide &#9652;';
    });

    // Progress reset
    $('cv-reset-progress-btn').addEventListener('click', () => {
      progress = { visited: [activeScene().id], quizzes: [] };
      Object.keys(quizAnswers).forEach(k => delete quizAnswers[k]);
      saveProgress();
      renderAll();
    });

    // Build-a-Crew Playground controls
    $('cv-builder-process').querySelectorAll('.cv-choice').forEach(btn => {
      btn.addEventListener('click', () => {
        builderProcess = btn.dataset.proc;
        $('cv-builder-process').querySelectorAll('.cv-choice').forEach(b => b.classList.toggle('active', b === btn));
        renderBuilder();
      });
    });
    ['cb-tool', 'cb-memory', 'cb-guardrail', 'cb-hitl'].forEach(id => {
      $(id).addEventListener('change', renderBuilder);
    });
    $('cv-builder-run').addEventListener('click', runBuilderSimulation);
    $('cv-builder-copy').addEventListener('click', () => copyText($('cv-builder-code').textContent, $('cv-builder-copy')));

    // Glossary drawer
    $('cv-glossary-btn').addEventListener('click', () => openGlossary());
    $('cv-glossary-close').addEventListener('click', closeGlossary);
    $('cv-glossary-backdrop').addEventListener('click', closeGlossary);
    $('cv-glossary-search').addEventListener('input', e => renderGlossary(e.target.value));

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!$('cv-glossary-drawer').hidden) { closeGlossary(); return; }
        if (selectedNodeId) { selectedNodeId = null; renderAll(); return; }
      }
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (['input', 'textarea', 'select', 'button'].includes(tag)) return;
      if (e.code === 'Space') { e.preventDefault(); playing ? stopPlay() : startPlay(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stopPlay(); stepForward(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stopPlay(); stepBackward(); }
    });

    renderPrimer();
    renderCheatSheet();
    renderBuilder();
    renderAll();
    setTimeout(startPlay, 400);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
