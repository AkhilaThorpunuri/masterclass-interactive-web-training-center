/* CrewAI Pictorial Visual Studio — Interactive Animated Agent & Action Visualizer */
(() => {
  'use strict';

  const DOMAINS = {
    banking: {
      label: 'Banking',
      input: 'Wire Transfer #W-882 ($18,500)',
      a1: 'Fraud Monitor', a2: 'Compliance Analyst', a3: 'Branch Manager',
      tool: 'AccountLimitTool', rag: 'KYC Policy KB',
      guardFail: 'Missing AML Risk Score', guardPass: 'AML Verified · BLOCK'
    },
    retail: {
      label: 'Retail',
      input: 'Order #904 Return & Restock',
      a1: 'Inventory Analyst', a2: 'Pricing Strategist', a3: 'Store Ops Lead',
      tool: 'InventoryLookupTool', rag: '30-Day Return Policy',
      guardFail: 'Exceeded $500 Refund Cap', guardPass: 'Within Policy · APPROVE'
    },
    medical: {
      label: 'Medical',
      input: 'Patient Rx Interaction Check',
      a1: 'Triage Nurse Agent', a2: 'Pharmacist Agent', a3: 'Care Coordinator',
      tool: 'DrugInteractionTool', rag: 'Clinical Guidelines KB',
      guardFail: 'Missing Clinician Disclaimer', guardPass: 'Disclaimer Added · SAFE'
    },
    education: {
      label: 'Education',
      input: 'Student Essay & Study Plan',
      a1: 'Rubric Grader', a2: 'Curriculum Coach', a3: 'Academic Dean',
      tool: 'GradebookLookupTool', rag: 'Syllabus & Rubrics KB',
      guardFail: 'Missing Practice Drills', guardPass: '2 Drills Included · READY'
    }
  };

  function getScenes(d, loanAmt) {
    const branch = loanAmt <= 50 ? 'auto' : loanAmt <= 100 ? 'crew' : 'hitl';
    return [
      {
        id: 'react',
        num: '01 · Foundations',
        title: 'Agent Anatomy & ReAct Loop',
        subtitle: 'How a single CrewAI Agent thinks with an LLM, calls a Tool, observes facts, and finishes.',
        nodes: [
          { id: 'input', x: 35, y: 185, w: 175, h: 92, tag: 'INPUT', title: 'Kickoff Task', sub: d.input, color: '#38bdf8', icon: '📥' },
          { id: 'agent', x: 280, y: 165, w: 225, h: 132, tag: 'CREWAI AGENT', title: d.a1, sub: 'Role · Goal · Backstory', color: '#f97316', icon: '🤖' },
          { id: 'llm', x: 585, y: 45, w: 205, h: 96, tag: 'BRAIN (LLM)', title: 'Ollama / Cloud LLM', sub: 'Reasons & picks action', color: '#a855f7', icon: '🧠' },
          { id: 'tool', x: 585, y: 315, w: 205, h: 96, tag: 'HANDS (TOOL)', title: d.tool, sub: 'Reads live system data', color: '#0d9488', icon: '🛠️' },
          { id: 'out', x: 765, y: 185, w: 165, h: 92, tag: 'CREWOUTPUT', title: 'Final Answer', sub: 'Grounded result.raw', color: '#34d399', icon: '✅' }
        ],
        edges: [
          { id: 'e1', d: 'M 210 231 L 280 231', label: 'task prompt', lx: 245, ly: 218 },
          { id: 'e2', d: 'M 470 165 Q 520 93 585 93', label: '1. Think', lx: 505, ly: 100 },
          { id: 'e3', d: 'M 585 122 Q 520 148 505 190', label: 'Tool call JSON', lx: 525, ly: 164, dashed: true },
          { id: 'e4', d: 'M 470 297 Q 520 360 585 360', label: '2. Act', lx: 505, ly: 355 },
          { id: 'e5', d: 'M 585 332 Q 525 310 505 275', label: '3. Observe', lx: 530, ly: 295, dashed: true },
          { id: 'e6', d: 'M 505 231 L 765 231', label: '4. Final Answer', lx: 635, ly: 220 }
        ],
        steps: [
          { edge: 'e1', active: ['input', 'agent'], done: [], status: { input: 'SENT', agent: 'RECEIVED' }, actor: d.a1, action: 'Receive Task & Role Prompt', text: `<strong>Kickoff:</strong> CrewAI injects Role, Goal, Backstory, and <code>${d.input}</code> into <strong>${d.a1}</strong>.`, payload: `Agent(\n  role="${d.a1}",\n  tools=[${d.tool}()],\n  max_iter=5\n)` },
          { edge: 'e2', active: ['agent', 'llm'], done: ['input'], status: { agent: 'THINKING', llm: 'REASONING' }, actor: 'LLM Brain', action: 'ReAct Step 1: Think', text: `<strong>Think:</strong> The Agent asks the <strong>LLM Brain</strong> what to do next. The LLM realizes it needs live data.`, payload: `Thought: "I shouldn't guess. I need to query ${d.tool} first."` },
          { edge: 'e3', active: ['llm', 'agent'], done: ['input'], status: { llm: 'DECIDED', agent: 'ACTION READY' }, actor: 'LLM Brain', action: 'Emit Structured Tool Call', text: `<strong>Action Plan:</strong> The LLM returns a structured JSON tool call for <code>${d.tool}</code>.`, payload: `{"action": "${d.tool}", "args": {"id": "REQ-882"}}` },
          { edge: 'e4', active: ['agent', 'tool'], done: ['input', 'llm'], status: { agent: 'CALLING TOOL', tool: 'EXECUTING' }, actor: d.tool, action: 'ReAct Step 2: Act', text: `<strong>Act:</strong> CrewAI validates arguments with Pydantic and executes <strong>${d.tool}._run()</strong> in Python.`, payload: `${d.tool}._run(id="REQ-882") -> querying live DB...` },
          { edge: 'e5', active: ['tool', 'agent'], done: ['input', 'llm', 'tool'], status: { tool: 'RETURNED', agent: 'OBSERVING' }, actor: d.a1, action: 'ReAct Step 3: Observe', text: `<strong>Observe:</strong> Real tool data returns to the Agent's scratchpad so it can compose a verified answer.`, payload: `Observation: {"status": "VERIFIED", "live_fact": "Confirmed from DB"}` },
          { edge: 'e6', active: ['agent', 'out'], done: ['input', 'llm', 'tool', 'agent', 'out'], status: { agent: 'DONE', out: 'COMPLETE ✓' }, kind: 'ok', actor: 'CrewOutput', action: 'Return Grounded Final Answer', text: `<strong>Complete:</strong> The loop stops within <code>max_iter</code> and returns a grounded <strong>CrewOutput.raw</strong>.`, payload: `CrewOutput.raw = "Verified ${d.input} using ${d.tool}."` }
        ]
      },
      {
        id: 'llm-vs-agent',
        num: '02 · Comparison',
        title: 'Plain LLM vs CrewAI Agent',
        subtitle: 'Why a plain LLM guesses on live business data while an Agent verifies with tools.',
        nodes: [
          { id: 'q1', x: 40, y: 75, w: 185, h: 86, tag: 'USER PROMPT', title: 'Live Data Question', sub: d.input, color: '#38bdf8', icon: '❓' },
          { id: 'plain', x: 310, y: 75, w: 205, h: 86, tag: 'PLAIN LLM', title: 'Static Weights Only', sub: 'No tools · No loop', color: '#94a3b8', icon: '💬' },
          { id: 'wall', x: 605, y: 75, w: 255, h: 86, tag: 'LIMITATION', title: 'Guesses / Refuses', sub: '"I have no live DB access"', color: '#f87171', icon: '🚫' },

          { id: 'q2', x: 40, y: 290, w: 185, h: 86, tag: 'SAME PROMPT', title: 'Live Data Question', sub: d.input, color: '#38bdf8', icon: '❓' },
          { id: 'ag', x: 285, y: 290, w: 185, h: 86, tag: 'CREWAI AGENT', title: d.a1, sub: 'Autonomous tool loop', color: '#f97316', icon: '🤖' },
          { id: 'tl', x: 525, y: 290, w: 175, h: 86, tag: 'LIVE TOOL', title: d.tool, sub: 'Live API / DB lookup', color: '#0d9488', icon: '🛠️' },
          { id: 'ok', x: 750, y: 290, w: 175, h: 86, tag: 'RESULT', title: 'Verified Fact', sub: 'Accurate & auditable', color: '#34d399', icon: '✅' }
        ],
        edges: [
          { id: 'e1', d: 'M 225 118 L 310 118', label: 'one-shot', lx: 267, ly: 105 },
          { id: 'e2', d: 'M 515 118 L 605 118', label: 'no observation', lx: 560, ly: 105 },
          { id: 'e3', d: 'M 225 333 L 285 333', label: 'task', lx: 255, ly: 320 },
          { id: 'e4', d: 'M 470 333 L 525 333', label: 'calls', lx: 497, ly: 320 },
          { id: 'e5', d: 'M 700 333 L 750 333', label: 'grounded', lx: 725, ly: 320 }
        ],
        steps: [
          { edge: 'e1', active: ['q1', 'plain'], done: [], status: { plain: 'GENERATING' }, actor: 'Plain LLM', action: 'One-Shot Prompt', text: `<strong>Top Track (Plain LLM):</strong> Receives <code>${d.input}</code> with zero access to external systems.`, payload: `llm.call("Check live status for ${d.input}")` },
          { edge: 'e2', active: ['plain', 'wall'], done: [], err: ['wall'], kind: 'err', status: { wall: 'NO DATA ✗' }, actor: 'Plain LLM', action: 'Hits Knowledge Cutoff', text: `<strong>Blocked:</strong> Without tools, a plain LLM either hallucinates or refuses because it cannot inspect live data.`, payload: `Output: "I cannot access your live ${d.label} system."` },
          { edge: 'e3', active: ['q2', 'ag'], done: ['q2'], status: { ag: 'PLANNING' }, actor: d.a1, action: 'Agent Receives Same Question', text: `<strong>Bottom Track (CrewAI Agent):</strong> <strong>${d.a1}</strong> receives the exact same question and checks its tool list.`, payload: `Agent(role="${d.a1}", tools=[${d.tool}()])` },
          { edge: 'e4', active: ['ag', 'tl'], done: ['q2', 'ag'], status: { tl: 'QUERYING DB' }, actor: d.tool, action: 'Calls Live Tool', text: `<strong>Tool Execution:</strong> The Agent invokes <strong>${d.tool}</strong> to fetch live, deterministic records.`, payload: `${d.tool}() -> {"live_record": "FOUND", "verified": true}` },
          { edge: 'e5', active: ['tl', 'ok'], done: ['q2', 'ag', 'tl', 'ok'], kind: 'ok', status: { ok: 'VERIFIED ✓' }, actor: d.a1, action: 'Returns Grounded Answer', text: `<strong>Grounded Result:</strong> The Agent answers using real live facts — zero guesswork.`, payload: `Result: "${d.guardPass} (backed by ${d.tool})"` }
        ]
      },
      {
        id: 'sequential',
        num: '03 · Sequential',
        title: 'Sequential Crew Assembly Line',
        subtitle: 'Process.sequential: each specialist completes its Task and hands context=[prev] to the next.',
        nodes: [
          { id: 'in', x: 30, y: 190, w: 145, h: 90, tag: 'KICKOFF', title: 'Inputs Dict', sub: d.input, color: '#38bdf8', icon: '⚡' },
          { id: 'a1', x: 225, y: 180, w: 185, h: 110, tag: 'TASK 1', title: d.a1, sub: 'Gathers facts & data', color: '#f97316', icon: '🔎' },
          { id: 'a2', x: 470, y: 180, w: 185, h: 110, tag: 'TASK 2', title: d.a2, sub: 'Reads context=[t1]', color: '#a855f7', icon: '✍️' },
          { id: 'a3', x: 715, y: 180, w: 205, h: 110, tag: 'TASK 3 · OUTPUT', title: d.a3, sub: 'Polishes final brief', color: '#34d399', icon: '📋' }
        ],
        edges: [
          { id: 'e1', d: 'M 175 235 L 225 235', label: 'inputs', lx: 200, ly: 222 },
          { id: 'e2', d: 'M 410 235 L 470 235', label: 'context=[t1]', lx: 440, ly: 218 },
          { id: 'e3', d: 'M 655 235 L 715 235', label: 'context=[t2]', lx: 685, ly: 218 }
        ],
        steps: [
          { edge: 'e1', active: ['in', 'a1'], done: ['in'], status: { a1: 'RUNNING T1' }, actor: d.a1, action: 'Kickoff Task 1', text: `<strong>Step 1:</strong> <code>Process.sequential</code> launches Task 1 on <strong>${d.a1}</strong> with the kickoff inputs.`, payload: `Crew(process=Process.sequential).kickoff(inputs={"case": "${d.input}"})` },
          { edge: 'e2', active: ['a1', 'a2'], done: ['in', 'a1'], status: { a1: 'DONE ✓', a2: 'RUNNING T2' }, actor: d.a2, action: 'Handoff context=[t1] -> Task 2', text: `<strong>Baton Pass 1:</strong> Task 1's output flows via <code>context=[t1]</code> directly into <strong>${d.a2}</strong>.`, payload: `Task2.context = [Task1.output] -> drafting analysis...` },
          { edge: 'e3', active: ['a2', 'a3'], done: ['in', 'a1', 'a2', 'a3'], kind: 'ok', status: { a2: 'DONE ✓', a3: 'FINAL ✓' }, actor: d.a3, action: 'Handoff context=[t2] -> Final Output', text: `<strong>Baton Pass 2:</strong> <strong>${d.a3}</strong> reviews and formats the final <code>CrewOutput.raw</code>.`, payload: `CrewOutput.tasks_output = [t1, t2, t3]\nResult: "${d.guardPass}"` }
        ]
      },
      {
        id: 'parallel',
        num: '04 · Parallel',
        title: 'Parallel & Async Fan-Out / Fan-In',
        subtitle: 'async_execution=True runs independent agents simultaneously, then joins all results in one Task.',
        nodes: [
          { id: 'start', x: 35, y: 190, w: 165, h: 92, tag: 'KICKOFF', title: 'Incoming Case', sub: d.input, color: '#38bdf8', icon: '⚡' },
          { id: 'p1', x: 315, y: 45, w: 220, h: 90, tag: 'ASYNC TASK A', title: d.a1, sub: 'async_execution=True', color: '#f97316', icon: '⚙️' },
          { id: 'p2', x: 315, y: 190, w: 220, h: 90, tag: 'ASYNC TASK B', title: d.a2, sub: 'async_execution=True', color: '#a855f7', icon: '⚙️' },
          { id: 'p3', x: 315, y: 335, w: 220, h: 90, tag: 'ASYNC TASK C', title: d.tool + ' Agent', sub: 'async_execution=True', color: '#0d9488', icon: '⚙️' },
          { id: 'join', x: 675, y: 180, w: 240, h: 112, tag: 'FAN-IN JOIN TASK', title: d.a3, sub: 'context=[tA, tB, tC]', color: '#34d399', icon: '🎯' }
        ],
        edges: [
          { id: 'e1', d: 'M 200 220 Q 255 90 315 90', label: 'fan-out', lx: 240, ly: 115 },
          { id: 'e2', d: 'M 200 236 L 315 236', label: 'concurrent', lx: 257, ly: 225 },
          { id: 'e3', d: 'M 200 252 Q 255 380 315 380', label: 'fan-out', lx: 240, ly: 360 },
          { id: 'e4', d: 'M 535 90 Q 605 90 675 215', label: 'tA', lx: 608, ly: 130 },
          { id: 'e5', d: 'M 535 235 L 675 235', label: 'tB', lx: 605, ly: 224 },
          { id: 'e6', d: 'M 535 380 Q 605 380 675 258', label: 'tC', lx: 608, ly: 345 }
        ],
        steps: [
          { edge: 'e1', extraEdges: ['e2', 'e3'], active: ['start', 'p1', 'p2', 'p3'], done: ['start'], status: { p1: 'RUNNING', p2: 'RUNNING', p3: 'RUNNING' }, actor: 'Parallel Workers', action: 'Fan-Out: 3 Tasks Launch Simultaneously', text: `<strong>Fan-Out:</strong> Because tasks A, B, and C do not depend on each other, <code>async_execution=True</code> launches all three at the exact same millisecond.`, payload: `tA(async_execution=True)\ntB(async_execution=True)\ntC(async_execution=True)` },
          { edge: 'e4', extraEdges: ['e5', 'e6'], active: ['p1', 'p2', 'p3', 'join'], done: ['start', 'p1', 'p2', 'p3'], status: { p1: '1.1s ✓', p2: '1.2s ✓', p3: '0.9s ✓', join: 'JOINING' }, actor: d.a3, action: 'Fan-In: Merge All 3 Contexts', text: `<strong>Fan-In Join:</strong> <strong>${d.a3}</strong> automatically waits until all 3 parallel tasks finish, then receives <code>context=[tA, tB, tC]</code>.`, payload: `Join Task received:\n- ${d.a1}: OK\n- ${d.a2}: OK\n- ${d.tool}: OK` },
          { edge: 'e5', active: ['join'], done: ['start', 'p1', 'p2', 'p3', 'join'], kind: 'ok', status: { join: 'DONE · 60% FASTER ✓' }, actor: d.a3, action: 'Emit Combined Verdict', text: `<strong>Speedup:</strong> Total wall-clock time is <strong>2.1s</strong> instead of 4.8s sequential — cutting latency by ~60%.`, payload: `Final Verdict: "${d.guardPass}"` }
        ]
      },
      {
        id: 'hierarchical',
        num: '05 · Hierarchical',
        title: 'Hierarchical Manager Delegation',
        subtitle: 'Process.hierarchical: a Manager Agent plans, delegates subtasks, and reviews worker outputs.',
        nodes: [
          { id: 'mgr', x: 355, y: 35, w: 250, h: 105, tag: 'MANAGER AGENT', title: d.a3, sub: 'Plans · Delegates · Reviews', color: '#a855f7', icon: '👔' },
          { id: 'w1', x: 75, y: 265, w: 220, h: 102, tag: 'SPECIALIST 1', title: d.a1, sub: 'Research & Evidence', color: '#38bdf8', icon: '🔎' },
          { id: 'w2', x: 370, y: 265, w: 220, h: 102, tag: 'SPECIALIST 2', title: d.a2, sub: 'Analysis & Drafting', color: '#f97316', icon: '📊' },
          { id: 'w3', x: 665, y: 265, w: 220, h: 102, tag: 'FINAL DELIVERY', title: 'Approved Output', sub: 'Signed off by Manager', color: '#34d399', icon: '✅' }
        ],
        edges: [
          { id: 'e1', d: 'M 410 140 L 185 265', label: '1. Delegate Research', lx: 250, ly: 185 },
          { id: 'e2', d: 'M 230 265 L 445 140', label: '2. Return Findings', lx: 365, ly: 215, dashed: true },
          { id: 'e3', d: 'M 480 140 L 480 265', label: '3. Delegate Draft', lx: 488, ly: 205 },
          { id: 'e4', d: 'M 545 140 L 765 265', label: '4. Approve & Ship', lx: 690, ly: 188 }
        ],
        steps: [
          { edge: 'e1', active: ['mgr', 'w1'], done: [], status: { mgr: 'DELEGATING', w1: 'WORKING' }, actor: d.a3, action: 'Manager Delegates to Specialist 1', text: `<strong>Delegation:</strong> <strong>${d.a3}</strong> breaks down <code>${d.input}</code> and delegates fact-finding to <strong>${d.a1}</strong>.`, payload: `Manager -> delegate_work(coworker="${d.a1}", task="Gather evidence")` },
          { edge: 'e2', active: ['w1', 'mgr'], done: ['w1'], status: { w1: 'DONE ✓', mgr: 'REVIEWING' }, actor: d.a1, action: 'Specialist 1 Reports Back', text: `<strong>Check-In:</strong> <strong>${d.a1}</strong> returns verified evidence to the Manager for inspection.`, payload: `${d.a1} -> Manager: "Evidence verified and attached."` },
          { edge: 'e3', active: ['mgr', 'w2'], done: ['w1', 'w2'], status: { mgr: 'ASSIGNING', w2: 'DRAFTING' }, actor: d.a2, action: 'Manager Delegates Synthesis to Specialist 2', text: `<strong>Second Handoff:</strong> The Manager forwards the findings to <strong>${d.a2}</strong> to write the final recommendation.`, payload: `Manager -> delegate_work(coworker="${d.a2}", context=evidence)` },
          { edge: 'e4', active: ['mgr', 'w3'], done: ['mgr', 'w1', 'w2', 'w3'], kind: 'ok', status: { mgr: 'APPROVED ✓', w3: 'SHIPPED ✓' }, actor: d.a3, action: 'Manager Validates & Releases Final Result', text: `<strong>Sign-Off:</strong> The Manager verifies quality against <code>expected_output</code> and returns the final deliverable.`, payload: `Process.hierarchical complete -> "${d.guardPass}"` }
        ]
      },
      {
        id: 'tools-rag-mcp',
        num: '06 · RAG & MCP',
        title: 'Tools, MCP & Local RAG + Memory',
        subtitle: 'How an Agent connects to Qdrant Vector RAG, Memory, Pydantic BaseTools, and MCP Servers.',
        nodes: [
          { id: 'agent', x: 365, y: 175, w: 230, h: 120, tag: 'CREWAI AGENT', title: d.a1, sub: 'memory=True · tools=[...]', color: '#f97316', icon: '🤖' },
          { id: 'mem', x: 45, y: 55, w: 220, h: 96, tag: 'MEMORY (LANCEDB)', title: 'Short · Long · Entity', sub: 'Recalls past runs by meaning', color: '#a855f7', icon: '🧠' },
          { id: 'rag', x: 45, y: 315, w: 220, h: 96, tag: 'LOCAL RAG (QDRANT)', title: d.rag, sub: 'Postgres → Ollama → Qdrant', color: '#38bdf8', icon: '📚' },
          { id: 'basetool', x: 695, y: 55, w: 220, h: 96, tag: 'CUSTOM BASETOOL', title: d.tool, sub: 'Pydantic args_schema', color: '#0d9488', icon: '🛠️' },
          { id: 'mcp', x: 695, y: 315, w: 220, h: 96, tag: 'MCP SERVER ADAPTER', title: 'MCPServerAdapter', sub: 'Postgres · PDF · MinIO · ES', color: '#34d399', icon: '🔌' }
        ],
        edges: [
          { id: 'e1', d: 'M 265 103 L 365 205', label: 'Recall facts', lx: 295, ly: 135 },
          { id: 'e2', d: 'M 265 363 L 365 265', label: 'Top-k chunks', lx: 292, ly: 332 },
          { id: 'e3', d: 'M 595 205 L 695 103', label: 'Typed call', lx: 650, ly: 135 },
          { id: 'e4', d: 'M 595 265 L 695 363', label: 'MCP stdio/HTTP', lx: 650, ly: 332 }
        ],
        steps: [
          { edge: 'e1', active: ['mem', 'agent'], done: ['mem'], status: { mem: 'RECALLED', agent: 'CONTEXT LOADED' }, actor: 'Memory Layer', action: 'Semantic Recall from Memory', text: `<strong>Memory:</strong> Before acting, CrewAI queries <strong>Short/Long/Entity Memory</strong> to recall past preferences by semantic similarity.`, payload: `Memory.recall("${d.input}") -> cosine=0.91 (past context restored)` },
          { edge: 'e2', active: ['rag', 'agent'], done: ['mem', 'rag'], status: { rag: 'TOP-3 HITS', agent: 'GROUNDED' }, actor: 'Qdrant RAG', action: 'Retrieve Top-K Chunks from Qdrant', text: `<strong>Local RAG:</strong> Ollama embeds the question and fetches the top 3 matching chunks from <strong>${d.rag}</strong> in Qdrant.`, payload: `Qdrant.search(collection="${d.label.toLowerCase()}_kb", top_k=3) -> 3 cited passages` },
          { edge: 'e3', active: ['agent', 'basetool'], done: ['mem', 'rag', 'basetool'], status: { basetool: 'VALIDATED ✓' }, actor: d.tool, action: 'Execute Pydantic Custom BaseTool', text: `<strong>Custom Tool:</strong> The Agent calls <strong>${d.tool}</strong> with Pydantic-validated inputs for live deterministic facts.`, payload: `${d.tool}._run() -> live system record verified` },
          { edge: 'e4', active: ['agent', 'mcp'], done: ['mem', 'rag', 'basetool', 'mcp', 'agent'], kind: 'ok', status: { mcp: 'TOOL OK ✓', agent: 'ANSWER READY ✓' }, actor: 'MCPServerAdapter', action: 'Invoke External MCP Server Tool', text: `<strong>MCP Integration:</strong> <code>MCPServerAdapter</code> lets the Agent query Postgres, PDFs, or MinIO seamlessly like native tools.`, payload: `with MCPServerAdapter(params) as mcp_tools:\n  # Cleanly queried & shut down ✓` }
        ]
      },
      {
        id: 'flows-hitl',
        num: '07 · Flows & HITL',
        title: 'CrewAI Flows (@router) & Human-in-the-Loop',
        subtitle: 'Drag the Amount/Risk slider below to watch @router dynamically switch branches in real time!',
        extraSlider: { label: 'Case Value / Risk Score ($k):', min: 10, max: 200, step: 10, value: loanAmt },
        nodes: [
          { id: 'st', x: 30, y: 185, w: 165, h: 92, tag: '@start()', title: 'Intake Step', sub: `Value: $${loanAmt}k`, color: '#38bdf8', icon: '🚀' },
          { id: 'rt', x: 260, y: 180, w: 185, h: 102, tag: '@router()', title: 'Python Router', sub: 'Reads self.state', color: '#facc15', icon: '🔀' },
          { id: 'b1', x: 540, y: 40, w: 205, h: 86, tag: '@listen("auto")', title: 'Auto-Approve', sub: 'Plain code (≤ $50k)', color: '#34d399', icon: '⚡' },
          { id: 'b2', x: 540, y: 188, w: 205, h: 86, tag: '@listen("crew")', title: 'Specialist Crew', sub: 'AI Crew ($51k–$100k)', color: '#a855f7', icon: '🤖' },
          { id: 'b3', x: 540, y: 336, w: 205, h: 86, tag: '@listen("hitl")', title: 'Human-in-the-Loop', sub: 'human_input=True (>$100k)', color: '#fb7185', icon: '👤' },
          { id: 'end', x: 800, y: 185, w: 135, h: 92, tag: 'or_(...)', title: 'Finalize', sub: 'Persist State', color: '#34d399', icon: '💾' }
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
          { edge: 'e1', active: ['st', 'rt'], done: ['st'], status: { st: `$${loanAmt}k`, rt: 'EVALUATING' }, actor: 'Flow @start', action: 'Populate Typed Pydantic FlowState', text: `<strong>@start():</strong> Deterministic Python loads <code>self.state.amount = ${loanAmt}</code> and passes control to <code>@router</code>.`, payload: `FlowState(domain="${d.label}", amount=${loanAmt}, status="PENDING")` },
          {
            edge: branch === 'auto' ? 'e2' : branch === 'crew' ? 'e3' : 'e4',
            active: ['rt', branch === 'auto' ? 'b1' : branch === 'crew' ? 'b2' : 'b3'],
            done: ['st', 'rt'],
            dim: branch === 'auto' ? ['b2', 'b3'] : branch === 'crew' ? ['b1', 'b3'] : ['b1', 'b2'],
            status: branch === 'auto' ? { b1: 'ACTIVE ⚡' } : branch === 'crew' ? { b2: 'CREW RUNNING' } : { b3: 'PAUSED: HITL 👤' },
            actor: '@router',
            action: `Route to "${branch}" Branch`,
            text: branch === 'auto'
              ? `<strong>@router → "auto":</strong> Amount ($${loanAmt}k ≤ $50k) handled in plain Python — zero LLM cost!`
              : branch === 'crew'
                ? `<strong>@router → "crew":</strong> Mid-tier ($${loanAmt}k) launches a specialist <strong>Crew inside the Flow</strong>.`
                : `<strong>@router → "hitl":</strong> High-value ($${loanAmt}k > $100k) pauses at <strong>Human-in-the-Loop</strong> for sign-off!`,
            payload: `route_case() returned "${branch}"\n# Move the slider above to test other branches!`
          },
          {
            edge: branch === 'auto' ? 'e5' : branch === 'crew' ? 'e6' : 'e7',
            active: ['end'],
            done: ['st', 'rt', branch === 'auto' ? 'b1' : branch === 'crew' ? 'b2' : 'b3', 'end'],
            dim: branch === 'auto' ? ['b2', 'b3'] : branch === 'crew' ? ['b1', 'b3'] : ['b1', 'b2'],
            kind: 'ok',
            status: { end: 'SAVED ✓' },
            actor: 'or_() Join',
            action: 'Rejoin Branches & Persist State',
            text: `<strong>or_() Listener:</strong> Whichever branch ran rejoins at <code>Finalize</code> and persists <code>self.state</code> cleanly.`,
            payload: `FlowState(amount=${loanAmt}, branch="${branch}", status="COMPLETED")`
          }
        ]
      },
      {
        id: 'guardrails-mlflow',
        num: '08 · LLMOps',
        title: 'Guardrails Auto-Retry & MLflow Tracing',
        subtitle: 'Python guardrails reject unsafe drafts, loop feedback back to the Agent, and log full traces to MLflow.',
        nodes: [
          { id: 'ag', x: 45, y: 175, w: 205, h: 112, tag: 'AGENT + PYDANTIC', title: d.a2, sub: 'output_pydantic=Model', color: '#f97316', icon: '🤖' },
          { id: 'gr', x: 355, y: 175, w: 225, h: 112, tag: 'PYTHON GUARDRAIL', title: 'guardrail(output)', sub: 'Returns (bool, feedback)', color: '#10b981', icon: '🛡️' },
          { id: 'ok', x: 695, y: 65, w: 225, h: 98, tag: 'SAFE OUTPUT', title: d.guardPass, sub: 'Validated & compliant', color: '#34d399', icon: '✅' },
          { id: 'ml', x: 695, y: 295, w: 225, h: 98, tag: 'MLFLOW + JUDGE', title: 'MLflow Trace & Eval', sub: 'Spans · Tokens · 4.9/5', color: '#38bdf8', icon: '📈' }
        ],
        edges: [
          { id: 'e1', d: 'M 250 218 L 355 218', label: 'Attempt 1 Draft', lx: 302, ly: 205 },
          { id: 'e2', d: 'M 467 287 C 467 390, 147 390, 147 287', label: 'FAIL -> Retry with feedback', lx: 307, ly: 376, dashed: true },
          { id: 'e3', d: 'M 580 210 Q 635 114 695 114', label: 'Attempt 2: PASS ✓', lx: 625, ly: 130 },
          { id: 'e4', d: 'M 580 250 Q 635 344 695 344', label: 'mlflow.crewai.autolog()', lx: 620, ly: 335, dashed: true }
        ],
        steps: [
          { edge: 'e1', active: ['ag', 'gr'], done: [], status: { ag: 'DRAFT 1', gr: 'CHECKING' }, actor: d.a2, action: 'Submit Draft 1 to Guardrail', text: `<strong>Attempt 1:</strong> <strong>${d.a2}</strong> produces a draft and hands it to the Python <code>guardrail</code> function.`, payload: `Attempt 1 output sent to ${d.label.toLowerCase()}_guardrail(output)` },
          { edge: 'e2', active: ['gr', 'ag'], done: [], err: ['gr'], kind: 'err', status: { gr: 'REJECTED ✗', ag: 'RETRYING' }, actor: 'Guardrail', action: `Reject: ${d.guardFail}`, text: `<strong>Auto-Retry Feedback:</strong> Guardrail returns <code>(False, "${d.guardFail}")</code>. CrewAI sends that exact message back to the Agent!`, payload: `return (False, "Fix required: ${d.guardFail}")` },
          { edge: 'e1', active: ['ag', 'gr'], done: ['ag'], status: { ag: 'DRAFT 2 ✓', gr: 'RE-CHECKING' }, actor: d.a2, action: 'Agent Fixes Issue & Resubmits', text: `<strong>Self-Correction:</strong> Reading the guardrail feedback, <strong>${d.a2}</strong> fixes the violation and submits Attempt 2.`, payload: `Attempt 2 output: "${d.guardPass}"` },
          { edge: 'e3', extraEdges: ['e4'], active: ['gr', 'ok', 'ml'], done: ['ag', 'gr', 'ok', 'ml'], kind: 'ok', status: { gr: 'PASS ✓', ok: 'RELEASED ✓', ml: '4.9 / 5.0' }, actor: 'MLflow + Judge', action: 'Pass Guardrail & Log MLflow Trace', text: `<strong>Production Safe:</strong> Attempt 2 passes! Final output is released and <code>mlflow.crewai.autolog()</code> records every span + LLM-as-a-Judge score.`, payload: `MLflow Trace tr-9a21f logged:\n- Retries: 1 | Tokens: 940 | Judge Score: 4.9/5` }
        ]
      }
    ];
  }

  let currentDomain = 'banking';
  let currentSceneIdx = 0;
  let currentStepIdx = -1;
  let loanAmount = 120;
  let playing = false;
  let playTimer = null;
  let speedMult = 1;
  let animRaf = 0;

  const $ = id => document.getElementById(id);

  function activeScene() {
    return getScenes(DOMAINS[currentDomain], loanAmount)[currentSceneIdx];
  }

  function renderTabs() {
    const scenes = getScenes(DOMAINS[currentDomain], loanAmount);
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
    if (scene.extraSlider) {
      extra.hidden = false;
      extra.innerHTML = `
        <span>&#127919; ${scene.extraSlider.label}</span>
        <input type="range" id="cv-loan-slider" min="${scene.extraSlider.min}" max="${scene.extraSlider.max}" step="${scene.extraSlider.step}" value="${loanAmount}">
        <strong>$${loanAmount}k</strong>
        <span style="color:#94a3b8;">(≤$50k = Auto · $51k–$100k = Crew · &gt;$100k = HITL)</span>
      `;
      $('cv-loan-slider').addEventListener('input', e => {
        loanAmount = Number(e.target.value);
        currentStepIdx = 1;
        renderAll();
      });
    } else {
      extra.hidden = true;
    }

    const step = currentStepIdx >= 0 ? scene.steps[currentStepIdx] : null;
    $('cv-step-badge').textContent = step ? `STEP ${currentStepIdx + 1} / ${scene.steps.length}` : 'READY';
    $('cv-callout-text').innerHTML = step ? step.text : 'Click <strong>▶ Play Animation</strong> or <strong>Step Forward</strong> to watch how CrewAI agents and actions execute visually.';
    $('cv-kv-actor').textContent = step ? step.actor : 'Standby';
    $('cv-kv-action').textContent = step ? step.action : 'Press Play';
    $('cv-payload').textContent = step ? step.payload : `# Domain: ${DOMAINS[currentDomain].label}\n# Select any step on the right or press Play.`;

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
