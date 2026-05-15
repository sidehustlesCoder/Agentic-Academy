import { useState, useEffect, useRef } from "react";

/* ─── DATA ─────────────────────────────────────────────────────── */
const TABS = [
    { id: "roadmap", icon: "◈", label: "Roadmap" },
    { id: "youtube", icon: "▶", label: "YouTube" },
    { id: "papers", icon: "∂", label: "Papers" },
    { id: "certs", icon: "✦", label: "Certifications" },
    { id: "books", icon: "⊞", label: "Books & Blogs" },
    { id: "usecases", icon: "◉", label: "Use Cases" },
    { id: "prereqs", icon: "⚙", label: "Prereqs" },
];

const PHASES = [
    {
        num: 1, weeks: "Wk 1–2", color: "#38bdf8", title: "Foundations",
        sub: "Understand what agents actually are",
        concepts: [
            { t: "Agent = LLM + Memory + Tools + Loop", d: "An agent isn't magic — it's an LLM wrapped in a loop. It perceives its environment, thinks (LLM call), acts (tool call), observes the result, then repeats until the goal is done." },
            { t: "LLMs vs Agents", d: "An LLM is stateless: give input → get output → done. An agent adds state, goals, memory, and iteration. The LLM is the brain; the agent is the body that acts in the world." },
            { t: "The ReAct Loop", d: "Reason → Act → Observe. The agent thinks about what to do, calls a tool, sees what happened, thinks again. This loop — from the 2022 ReAct paper — is the heartbeat of almost every agent." },
            { t: "Tools & Function Calling", d: "Tools are the hands of an agent: web search, code execution, file read/write, API calls. The LLM decides which tool to call, with what arguments, and when — using structured output (JSON)." },
            { t: "Memory: 4 Types", d: "In-context (current window), semantic/long-term (vector DB like Pinecone), episodic (past run logs), procedural (system prompt instructions). Most beginner agents only use in-context memory." },
        ],
        resources: [
            { n: "Anthropic: Building Effective Agents", u: "https://www.anthropic.com/research/building-effective-agents", free: true, type: "Blog" },
            { n: "DeepLearning.AI: Agentic AI (Andrew Ng)", u: "https://learn.deeplearning.ai/courses/agentic-ai", free: true, type: "Course" },
            { n: "Coursera: Agentic AI Primer — Vanderbilt", u: "https://www.coursera.org/learn/agentic-ai", free: true, type: "Course" },
        ]
    },
    {
        num: 2, weeks: "Wk 3–4", color: "#a78bfa", title: "Architecture",
        sub: "Design patterns used by every serious agent",
        concepts: [
            { t: "Single Agent Architecture", d: "One LLM + system prompt + tools + memory. Simplest to debug. Works great for focused tasks: research, summarisation, data extraction. Start here." },
            { t: "Orchestrator–Worker Pattern", d: "Anthropic's recommended approach: a central orchestrator LLM breaks down a task and delegates sub-tasks to specialised worker agents. Workers report back; orchestrator merges." },
            { t: "Prompt Chaining", d: "Break a complex task into sequential steps. Output of step 1 becomes input to step 2. Dramatically increases reliability vs one giant prompt. The simplest multi-step pattern." },
            { t: "Router Pattern", d: "A classifier LLM reads the user request and routes it to the right specialist agent or sub-workflow. Like a smart switchboard that prevents misrouting." },
            { t: "Evaluator–Optimizer Loop", d: "Agent generates output → a second 'judge' LLM scores it against criteria → optimizer refines the result → loop until quality threshold is met. Self-improving agents." },
            { t: "RAG in Agents", d: "Retrieval-Augmented Generation: before answering, the agent queries a vector database (Pinecone, Chroma, Weaviate) to inject relevant documents into its context. Prevents hallucination on domain knowledge." },
        ],
        resources: [
            { n: "LangChain Conceptual Docs", u: "https://docs.langchain.com", free: true, type: "Docs" },
            { n: "LangGraph: Agent Patterns", u: "https://langchain-ai.github.io/langgraph/tutorials/", free: true, type: "Docs" },
            { n: "Hugging Face Agents Course", u: "https://huggingface.co/learn/agents-course", free: true, type: "Course" },
        ]
    },
    {
        num: 3, weeks: "Wk 5–6", color: "#fb923c", title: "Frameworks",
        sub: "Pick the right tool for each job",
        concepts: [
            { t: "CrewAI — Best for beginners", d: "Role-based multi-agent framework. You define agents with job titles, goals, and backstory (like a team). Low barrier to entry. Recommended first framework for anyone new." },
            { t: "LangChain + LangGraph", d: "The de facto standard. LangChain for LLM/tool wiring; LangGraph adds stateful, cyclic, graph-based agent workflows. Most flexible. Best for complex experiments and production." },
            { t: "AutoGen (Microsoft)", d: "Conversation-based multi-agent. Agents communicate with each other in structured dialogue. Strong for research pipelines, code review, and enterprise multi-agent systems." },
            { t: "OpenAI Agents SDK", d: "Elegant official SDK with handoffs, guardrails, tracing built in. Best if you're building on GPT-4o / o3 models. Clean API, opinionated design." },
            { t: "Anthropic MCP", d: "Model Context Protocol — open standard for agent-to-tool and agent-to-agent communication. Called the 'USB-C of AI agents'. Future-proof and cloud-agnostic." },
            { t: "n8n / Flowise (No-Code)", d: "Visual workflow builders. Drag-and-drop agents, zero Python required. Best for prototyping or business automation without an engineering background." },
        ],
        resources: [
            { n: "CrewAI Quickstart", u: "https://docs.crewai.com/quickstart", free: true, type: "Docs" },
            { n: "Anthropic MCP Docs", u: "https://docs.anthropic.com/en/docs/agents-and-tools", free: true, type: "Docs" },
            { n: "Udemy: Complete Agentic AI Course", u: "https://www.udemy.com/course/the-complete-agentic-ai-engineering-course/", free: false, type: "Course" },
        ]
    },
    {
        num: 4, weeks: "Wk 7–10", color: "#34d399", title: "Build Projects",
        sub: "6 real agents to build — learn by doing",
        concepts: [
            { t: "Project 1 — Research Agent", d: "Agent takes a topic → searches web → reads top 5 pages → synthesises → outputs a structured report with citations. Your first complete agent. Use LangChain + Tavily search tool." },
            { t: "Project 2 — Code Review Agent", d: "Give it a GitHub URL → reads files → analyses quality, bugs, style → outputs a PR-style review with line-level comments. Use AutoGen's conversation pattern." },
            { t: "Project 3 — Personal Finance Agent", d: "Reads your expenses CSV → writes and runs Python to categorise spending → generates charts → gives budget recommendations. Combines code execution + data analysis." },
            { t: "Project 4 — Customer Support Agent", d: "Multi-agent: Router → FAQ Agent / Escalation Agent / Ticket Creator. Connects to a mock CRM. A complete CrewAI crew project. Teaches inter-agent communication." },
            { t: "Project 5 — Deep Research Agent", d: "Multi-step: plan subtopics → search each → read pages → synthesise → generate cited long-form report. Your first LangGraph stateful workflow. Like building a mini Perplexity." },
            { t: "Project 6 — Coding Agent", d: "Reads a spec → writes code → runs it in a sandbox → reads errors → fixes them → loops until tests pass. The hardest and most impressive project. Shows full autonomy." },
        ],
        resources: [
            { n: "Claude API Docs", u: "https://docs.anthropic.com", free: true, type: "Docs" },
            { n: "LangChain Cookbook (GitHub)", u: "https://github.com/langchain-ai/langchain/tree/master/cookbook", free: true, type: "GitHub" },
            { n: "Awesome AI Agents (e2b-dev)", u: "https://github.com/e2b-dev/awesome-ai-agents", free: true, type: "GitHub" },
        ]
    },
    {
        num: 5, weeks: "Wk 11–13", color: "#f472b6", title: "Production",
        sub: "Ship agents that don't break in the real world",
        concepts: [
            { t: "Observability & Tracing", d: "Use LangSmith, Helicone, or Arize Phoenix to trace every step your agent takes, log token usage, catch failures, and evaluate output quality. Essential from day one in prod." },
            { t: "Guardrails & Safety", d: "Input/output validators, content filters, rate limiting, human-in-the-loop checkpoints for high-stakes decisions. Agents can and do go off-rails without guardrails — plan for it." },
            { t: "Agent Memory at Scale", d: "Production agents need persistence: Pinecone/Weaviate for long-term vector memory, Redis for fast session state, PostgreSQL for structured episodic memory across runs." },
            { t: "Cost & Latency Optimisation", d: "Cache LLM calls semantically, route simple tasks to smaller/cheaper models (Claude Haiku, GPT-4o-mini), use streaming for UX. Token costs compound fast in agentic loops." },
            { t: "Evaluation Frameworks", d: "Define success metrics before you build. Use LLM-as-judge + human review. Track goal-completion rate, tool-call accuracy, and hallucination rate. No evals = flying blind." },
        ],
        resources: [
            { n: "LangSmith Docs", u: "https://docs.smith.langchain.com", free: true, type: "Docs" },
            { n: "DeepLearning.AI: Production Agents", u: "https://www.deeplearning.ai/courses", free: true, type: "Course" },
            { n: "Nvidia NeMo Agent Toolkit", u: "https://developer.nvidia.com/nemo", free: true, type: "Docs" },
        ]
    },
    {
        num: 6, weeks: "Wk 14–16", color: "#fbbf24", title: "Certification",
        sub: "Prove your skills to the world",
        concepts: [
            { t: "IBM RAG & Agentic AI (Coursera)", d: "~6 months, ~$49/month. Covers RAG systems, agentic architectures, and production deployment. One of the most recognised agentic AI certificates right now." },
            { t: "AWS Certified AI Practitioner", d: "Entry-level, broadly recognised. Validates AI/ML/GenAI knowledge in the AWS ecosystem. Great first cloud AI cert. Exam: ~$100." },
            { t: "Azure AI Engineer Associate (AI-102)", d: "Covers Azure OpenAI, AI agent builds, responsible AI. Demand grew 45% in 2025–26. Strong for enterprise / Microsoft-stack roles. ~$165." },
            { t: "NVIDIA Agentic AI Professional", d: "$200. Validates production-level agentic AI expertise. Newer but increasingly recognised in ML engineering roles. Best advanced cert for agent-specific knowledge." },
            { t: "Google Cloud ML Engineer (Pro)", d: "Most rigorous cloud ML cert. Best if your stack is GCP. Pairs well with Vertex AI agent tooling. ~$200. Requires solid Python + ML foundations." },
        ],
        resources: [
            { n: "Anthropic Academy (Free)", u: "https://www.anthropic.com/learn", free: true, type: "Academy" },
            { n: "LangChain Academy (Free)", u: "https://academy.langchain.com", free: true, type: "Academy" },
            { n: "AWS Skill Builder", u: "https://skillbuilder.aws", free: true, type: "Academy" },
        ]
    },
];

const YOUTUBE = [
    { name: "Andrej Karpathy", handle: "@karpathy", focus: "LLM internals from scratch", level: "Foundational", color: "#38bdf8", why: "Co-founder of OpenAI, ex-Tesla AI director. His 'Neural Networks: Zero to Hero' series is the single best resource for understanding what's happening inside the LLMs your agents run on.", start: "Neural Networks: Zero to Hero playlist", url: "https://youtube.com/@karpathy" },
    { name: "Cole Medin", handle: "@ColeMedin", focus: "Production AI agents", level: "Practical", color: "#34d399", why: "Best channel specifically focused on building and shipping production-grade AI agents. Real builds, real code, no fluff.", start: "His n8n + Python agent series", url: "https://youtube.com/@ColeMedin" },
    { name: "LangChain (Official)", handle: "@LangChain", focus: "LangChain & LangGraph", level: "Framework", color: "#a78bfa", why: "Canonical patterns from the maintainers themselves. Avoids the biggest beginner mistake: copying outdated patterns from old blog posts.", start: "LangGraph for Agents playlist", url: "https://youtube.com/@LangChain" },
    { name: "AssemblyAI", handle: "@AssemblyAI", focus: "Voice agents, evals, RAG", level: "Engineering", color: "#fb923c", why: "Treats their channel as genuine engineering education, not marketing. Best content on voice agents and rigorous LLM evaluation methodology.", start: "Function Calling & Tool Use series", url: "https://youtube.com/@AssemblyAI" },
    { name: "Nate Herk", handle: "@NateHerk", focus: "n8n automation, no-code agents", level: "No-Code", color: "#f472b6", why: "Left Goldman Sachs to teach AI automation full-time. Best for building agents without deep coding background using n8n visual workflows.", start: "n8n AI Agent Crash Course", url: "https://youtube.com/@NateHerk" },
    { name: "3Blue1Brown", handle: "@3blue1brown", focus: "Math & transformer visualisations", level: "Foundational", color: "#fbbf24", why: "The best visual explanation of transformer attention mechanisms. Watch his 'Attention in transformers' video before diving into agent frameworks.", start: "Attention in Transformers video", url: "https://youtube.com/@3blue1brown" },
    { name: "AI Jason", handle: "@AIJasonZ", focus: "LLM app architecture", level: "Engineering", color: "#38bdf8", why: "One of the most engineering-flavoured AI channels. Explains why things work, not just what commands to run. Strong on prompt engineering at scale.", start: "Multi-Agent Systems Architecture video", url: "https://youtube.com/@AIJasonZ" },
    { name: "David Ondrej", handle: "@DavidOndrej", focus: "n8n, Make.com, fast prototypes", level: "No-Code", color: "#34d399", why: "Fastest practical agent demos on YouTube. Shows entire builds — from idea to deployed automation — in 20-40 minutes. Best for validating agent ideas quickly.", start: "Build Your First AI Agent in n8n", url: "https://youtube.com/@DavidOndrej" },
];

const PAPERS = [
    { title: "Attention Is All You Need", year: 2017, authors: "Vaswani et al. — Google Brain", why: "The transformer paper. Every LLM your agent uses is built on this architecture. Read to understand the engine, not the steering wheel.", tag: "Foundation", color: "#38bdf8", url: "https://arxiv.org/abs/1706.03762", effort: "2 hrs" },
    { title: "ReAct: Synergizing Reasoning and Acting in Language Models", year: 2022, authors: "Yao et al. — Princeton / Google", why: "The paper that defined the Reason→Act→Observe loop powering almost all modern agents. This IS agentic AI's core pattern.", tag: "Agents", color: "#34d399", url: "https://arxiv.org/abs/2210.03629", effort: "1.5 hrs" },
    { title: "Toolformer: Language Models Can Teach Themselves to Use Tools", year: 2023, authors: "Schick et al. — Meta AI", why: "How LLMs learn to call tools autonomously. Explains the mechanism behind function calling that every agent framework uses.", tag: "Tools", color: "#a78bfa", url: "https://arxiv.org/abs/2302.04761", effort: "1.5 hrs" },
    { title: "Reflexion: Language Agents with Verbal Reinforcement Learning", year: 2023, authors: "Shinn et al. — Northeastern", why: "Agents that reflect on their own failures and self-correct without gradient updates. Foundational for the Evaluator-Optimizer pattern.", tag: "Self-Improvement", color: "#fb923c", url: "https://arxiv.org/abs/2303.11366", effort: "1.5 hrs" },
    { title: "Chain-of-Thought Prompting Elicits Reasoning in LLMs", year: 2022, authors: "Wei et al. — Google Brain", why: "Why step-by-step reasoning unlocks dramatically better performance. Every serious agent prompt uses CoT. Essential reading.", tag: "Prompting", color: "#f472b6", url: "https://arxiv.org/abs/2201.11903", effort: "1 hr" },
    { title: "HuggingGPT: Solving AI Tasks with ChatGPT and Friends", year: 2023, authors: "Shen et al. — Microsoft Research", why: "A visionary orchestrator-worker agent that uses ChatGPT to coordinate specialised AI models. Directly inspired modern multi-agent architectures.", tag: "Multi-Agent", color: "#fbbf24", url: "https://arxiv.org/abs/2303.04671", effort: "1.5 hrs" },
];

const CERTS = [
    { level: "FREE", badge: "🟢", name: "DeepLearning.AI: Agentic AI", provider: "DeepLearning.AI / Andrew Ng", cost: "Free", duration: "10 hrs", when: "Week 1", desc: "Best starting point. Andrew Ng teaches agentic design patterns — prompt chaining, routing, orchestration. Free completion badge.", url: "https://learn.deeplearning.ai/courses/agentic-ai" },
    { level: "FREE", badge: "🟢", name: "LangChain Academy", provider: "LangChain Official", cost: "Free", duration: "Self-paced", when: "Week 5", desc: "Canonical LangChain and LangGraph courses from the framework maintainers. Free, official, always up-to-date.", url: "https://academy.langchain.com" },
    { level: "FREE", badge: "🟢", name: "Hugging Face: Agents Course", provider: "Hugging Face", cost: "Free", duration: "Self-paced", when: "Week 3", desc: "Build agents that think and act. Deploy to Hugging Face Spaces. Gamified, hands-on, and free with a shareable certificate.", url: "https://huggingface.co/learn/agents-course" },
    { level: "INTERMEDIATE", badge: "🔵", name: "IBM RAG & Agentic AI Professional", provider: "IBM / Coursera", cost: "~$49/month", duration: "6 months", when: "Month 3", desc: "One of the most recognised agentic AI certificates in 2026. Covers RAG, agentic systems, and production deployment end-to-end.", url: "https://www.coursera.org/professional-certificates/ibm-generative-ai-engineering" },
    { level: "INTERMEDIATE", badge: "🔵", name: "AWS Certified AI Practitioner", provider: "Amazon Web Services", cost: "~$100", duration: "40-60 hrs prep", when: "Month 4", desc: "Validates AI/ML/GenAI knowledge in the AWS ecosystem. Broadly recognised across enterprise. Best first cloud AI cert.", url: "https://aws.amazon.com/certification/certified-ai-practitioner/" },
    { level: "INTERMEDIATE", badge: "🔵", name: "Azure AI Engineer Associate (AI-102)", provider: "Microsoft", cost: "~$165", duration: "40-80 hrs prep", when: "Month 4-5", desc: "Covers Azure OpenAI, AI agents, responsible AI. Demand grew 45% in 2025–26. Strong for enterprise and Microsoft-stack roles.", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-engineer/" },
    { level: "ADVANCED", badge: "🔴", name: "NVIDIA Agentic AI Professional", provider: "NVIDIA", cost: "$200", duration: "Course + exam", when: "Month 6", desc: "Validates production-level agentic AI expertise. Newer but increasingly recognised in ML engineering and applied AI roles.", url: "https://developer.nvidia.com/certification" },
    { level: "ADVANCED", badge: "🔴", name: "AWS GenAI Developer — Professional", provider: "Amazon Web Services", cost: "~$300", duration: "60-100 hrs prep", when: "Month 6-8", desc: "Advanced technical expertise in building and deploying production-ready AI solutions with Bedrock Agents. Requires 2+ years cloud experience.", url: "https://aws.amazon.com/certification/certified-generative-ai-developer-professional/" },
    { level: "ADVANCED", badge: "🔴", name: "Google Cloud Professional ML Engineer", provider: "Google Cloud", cost: "$200", duration: "60-100 hrs prep", when: "Month 7-9", desc: "Most rigorous cloud ML cert. Best if you're building on Google Cloud / Vertex AI. Requires solid Python + ML foundations.", url: "https://cloud.google.com/learn/certification/machine-learning-engineer" },
];

const BOOKS_BLOGS = {
    books: [
        { title: "AI Engineering", author: "Chip Huyen", year: 2025, why: "The definitive modern handbook for building LLM apps and agents in production. Read this cover-to-cover.", level: "Intermediate", url: "https://www.oreilly.com/library/view/ai-engineering/9781098166298/" },
        { title: "LLM Agents with ReAct", author: "Jude Max", year: 2024, why: "Hands-on code guide — ReAct loop, LangChain + AutoGen in depth. Best practical coding companion.", level: "Beginner-Intermediate", url: "#" },
        { title: "Designing Machine Learning Systems", author: "Chip Huyen", year: 2022, why: "Production mindset: how to scope, build, and operate ML systems. Timeless. Read before shipping any agent to prod.", level: "Intermediate", url: "https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/" },
        { title: "Building LLM Applications", author: "Valentina Alto", year: 2024, why: "Architecture patterns, RAG, agents, and deployment with Azure OpenAI. Best for Microsoft-stack developers.", level: "Intermediate", url: "#" },
    ],
    blogs: [
        { name: "Chip Huyen's Blog", url: "https://huyenchip.com", desc: "Must-follow. Her 2025 agents post is essential reading. Zero hype, pure engineering depth.", freq: "Monthly" },
        { name: "Anthropic Research Blog", url: "https://www.anthropic.com/research", desc: "Official research — Building Effective Agents, Constitutional AI, interpretability. Straight from the source.", freq: "Monthly" },
        { name: "Latent Space", url: "https://www.latent.space", desc: "Deep AI engineering dives, paper reading lists, developer interviews. The most respected AI eng newsletter.", freq: "Weekly" },
        { name: "Simon Willison's Blog", url: "https://simonwillison.net", desc: "Honest, no-hype, practical AI builds and tool experiments. Best real-world perspective.", freq: "Weekly" },
        { name: "The Batch (DeepLearning.AI)", url: "https://www.deeplearning.ai/the-batch/", desc: "Andrew Ng's weekly newsletter. Best way to stay current on AI trends without drowning in noise.", freq: "Weekly" },
        { name: "Turing Post", url: "https://turingpost.substack.com", desc: "Research paper summaries and agent trend analysis. Great for staying current with what's published.", freq: "Weekly" },
    ],
    communities: [
        { name: "Discord: LangChain", url: "https://discord.gg/langchain", desc: "Framework help, agent showcases, Q&A with maintainers. Most active agent builder community." },
        { name: "Discord: Hugging Face", url: "https://discord.gg/huggingface", desc: "Open-source agent builders, model discussions, smolagents community." },
        { name: "Reddit: r/LocalLLaMA", url: "https://reddit.com/r/LocalLLaMA", desc: "Practical agent discussions, open-source model comparisons, real builder experiences." },
        { name: "X/Twitter: #AIAgents", url: "https://twitter.com/search?q=%23AIAgents", desc: "Follow @karpathy, @hwchase17 (LangChain), @anthropicai, @chipro for daily signal." },
    ]
};

const USECASES = [
    { icon: "🔬", title: "Research Agent", desc: "Searches web, reads pages, synthesises findings into structured reports autonomously.", tags: ["LangGraph", "Tools", "RAG"], diff: "Beginner", weeks: "Wk 7-8" },
    { icon: "📰", title: "Content Creation Agent", desc: "Researches a topic, writes a blog draft, generates image prompts, schedules on CMS.", tags: ["LangChain", "Multi-step"], diff: "Beginner", weeks: "Wk 7-8" },
    { icon: "💼", title: "Sales Outreach Agent", desc: "Finds leads, researches companies, drafts personalised emails, logs to CRM automatically.", tags: ["CrewAI", "APIs"], diff: "Intermediate", weeks: "Wk 8-9" },
    { icon: "🧑‍💻", title: "Code Review Agent", desc: "Reads a repo, identifies bugs, suggests improvements, writes PR comments automatically.", tags: ["AutoGen", "GitHub API"], diff: "Intermediate", weeks: "Wk 8-9" },
    { icon: "📊", title: "Data Analyst Agent", desc: "Reads CSVs, writes and runs Python, generates charts, interprets results in plain English.", tags: ["Code Execution", "LangChain"], diff: "Intermediate", weeks: "Wk 9" },
    { icon: "🎧", title: "Customer Support Agent", desc: "Triages tickets, resolves common issues, escalates edge cases to humans with full context.", tags: ["CrewAI", "Multi-Agent"], diff: "Intermediate", weeks: "Wk 9-10" },
    { icon: "🎓", title: "Personal Tutor Agent", desc: "Assesses knowledge gaps, creates custom curriculum, quizzes, adapts difficulty in real-time.", tags: ["Memory", "Multi-step"], diff: "Intermediate", weeks: "Wk 9-10" },
    { icon: "🏦", title: "Finance Monitor Agent", desc: "Watches market data, evaluates portfolio, sends anomaly alerts, generates daily brief.", tags: ["AutoGen", "APIs"], diff: "Advanced", weeks: "Wk 10" },
    { icon: "🔍", title: "Deep Research Agent", desc: "Multi-step: plan → search → read → verify sources → synthesise → cited long-form output.", tags: ["LangGraph", "RAG"], diff: "Advanced", weeks: "Wk 10-11" },
    { icon: "🏗️", title: "DevOps Agent", desc: "Monitors CI/CD pipelines, diagnoses failures, writes fix commits, opens PRs automatically.", tags: ["AutoGen", "Tools"], diff: "Advanced", weeks: "Wk 11" },
    { icon: "🏥", title: "Medical Records Agent", desc: "Reads patient docs, extracts key info, checks drug interactions, drafts clinical summaries.", tags: ["RAG", "Claude"], diff: "Advanced", weeks: "Wk 11-12" },
    { icon: "🛒", title: "E-commerce Agent", desc: "Monitors competitor prices, adjusts listings, responds to reviews, optimises ad copy.", tags: ["CrewAI", "APIs"], diff: "Intermediate", weeks: "Wk 10" },
];

const PREREQS = [
    {
        cat: "Python", icon: "🐍", color: "#38bdf8", items: [
            { name: "Variables, lists, dicts, functions", critical: true, resource: "https://www.youtube.com/watch?v=rfscVS0vtbw", resourceName: "freeCodeCamp Python" },
            { name: "Async / await (asyncio basics)", critical: true, resource: "https://docs.python.org/3/library/asyncio.html", resourceName: "Python Docs" },
            { name: "pip, virtual environments", critical: true, resource: "https://realpython.com/python-virtual-environments-a-primer/", resourceName: "Real Python" },
            { name: "Classes and basic OOP", critical: false, resource: "https://realpython.com/python3-object-oriented-programming/", resourceName: "Real Python" },
        ]
    },
    {
        cat: "APIs & Data", icon: "🔌", color: "#a78bfa", items: [
            { name: "REST APIs with requests library", critical: true, resource: "https://realpython.com/api-integration-in-python/", resourceName: "Real Python" },
            { name: "JSON parsing and manipulation", critical: true, resource: "https://www.w3schools.com/python/python_json.asp", resourceName: "W3Schools" },
            { name: "Environment variables (.env files)", critical: true, resource: "https://pypi.org/project/python-dotenv/", resourceName: "PyPI docs" },
            { name: "Basic SQL (SELECT, INSERT)", critical: false, resource: "https://sqlbolt.com", resourceName: "SQLBolt (free)" },
        ]
    },
    {
        cat: "AI Basics", icon: "🧠", color: "#34d399", items: [
            { name: "What is a token / context window?", critical: true, resource: "https://platform.openai.com/tokenizer", resourceName: "OpenAI Tokenizer" },
            { name: "Prompt engineering fundamentals", critical: true, resource: "https://www.promptingguide.ai", resourceName: "Prompting Guide" },
            { name: "API key auth (OpenAI / Anthropic)", critical: true, resource: "https://docs.anthropic.com", resourceName: "Anthropic Docs" },
            { name: "Basic ML concepts (not required but helpful)", critical: false, resource: "https://www.youtube.com/watch?v=aircAruvnKk", resourceName: "3Blue1Brown" },
        ]
    },
    {
        cat: "Dev Tools", icon: "⚙️", color: "#fb923c", items: [
            { name: "Git basics (clone, commit, push)", critical: true, resource: "https://rogerdudler.github.io/git-guide/", resourceName: "Git Guide" },
            { name: "VS Code or Cursor IDE", critical: false, resource: "https://code.visualstudio.com", resourceName: "VS Code" },
            { name: "Jupyter Notebooks", critical: false, resource: "https://jupyter.org/install", resourceName: "Jupyter.org" },
            { name: "Docker basics (for deployment)", critical: false, resource: "https://docs.docker.com/get-started/", resourceName: "Docker Docs" },
        ]
    },
];

/* ─── COMPONENT ─────────────────────────────────────────────────── */
export default function App() {
    const [tab, setTab] = useState("roadmap");
    const [phase, setPhase] = useState(0);
    const [openConcept, setOpenConcept] = useState(null);
    const [certFilter, setCertFilter] = useState("ALL");
    const [ucFilter, setUcFilter] = useState("All");
    const [checked, setChecked] = useState({});
    const [blogTab, setBlogTab] = useState("books");
    const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });
    const appRef = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (!appRef.current) return;
            const rect = appRef.current.getBoundingClientRect();
            setGlowPos({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 });
        };
        window.addEventListener("mousemove", handler);
        return () => window.removeEventListener("mousemove", handler);
    }, []);

    const toggleCheck = (id) => setChecked(p => ({ ...p, [id]: !p[id] }));
    const ph = PHASES[phase];
    const certLevels = ["ALL", "FREE", "INTERMEDIATE", "ADVANCED"];
    const diffOpts = ["All", "Beginner", "Intermediate", "Advanced"];
    const diffColors = { Beginner: "#34d399", Intermediate: "#fb923c", Advanced: "#f87171" };
    const filteredUC = ucFilter === "All" ? USECASES : USECASES.filter(u => u.diff === ucFilter);
    const filteredCerts = certFilter === "ALL" ? CERTS : CERTS.filter(c => c.level === certFilter);

    return (
        <div ref={appRef} style={{
            minHeight: "100vh",
            background: "#070b12",
            color: "#cbd5e1",
            fontFamily: "'IBM Plex Sans', 'Segoe UI', sans-serif",
            position: "relative",
            overflow: "hidden",
        }}>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Bebas+Neue&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 3px; }
        @keyframes fadeSlide { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes gridPulse { 0%,100% { opacity: .03; } 50% { opacity: .06; } }
        @keyframes borderGlow { 0%,100% { border-color: rgba(56,189,248,.15); } 50% { border-color: rgba(56,189,248,.4); } }
        .fade-in { animation: fadeSlide .35s ease both; }
        .tab-item { background: transparent; border: none; padding: 10px 18px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #94a3b8; border-bottom: 2px solid transparent; transition: all .2s; white-space: nowrap; }
        .tab-item:hover { color: #94a3b8; }
        .tab-item.on { color: #f8fafc; border-bottom-color: #38bdf8; }
        .phase-btn { width: 100%; background: transparent; border: 1px solid #1e2535; border-radius: 8px; padding: 12px 14px; cursor: pointer; transition: all .2s; text-align: left; }
        .phase-btn:hover { background: rgba(255,255,255,.02); border-color: #2d3748; }
        .concept { background: #0c1117; border: 1px solid #1e2535; border-radius: 8px; padding: 13px 16px; cursor: pointer; transition: all .2s; }
        .concept:hover { border-color: #2d3748; }
        .pill { display: inline-flex; align-items: center; gap: 5px; background: #0c1117; border: 1px solid #1e2535; border-radius: 20px; padding: 5px 12px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: #94a3b8; text-decoration: none; transition: all .2s; }
        .pill:hover { border-color: #38bdf8; color: #7dd3fc; }
        .card { background: #0c1117; border: 1px solid #1e2535; border-radius: 10px; padding: 18px; transition: all .25s; }
        .card:hover { border-color: #2d3748; transform: translateY(-1px); }
        .yt-card { background: linear-gradient(135deg, #0c1117, #0f1620); border: 1px solid #1e2535; border-radius: 12px; padding: 20px; transition: all .25s; cursor: default; }
        .yt-card:hover { border-color: #2d3748; transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,.4); }
        .cert-card { background: #0c1117; border: 1px solid #1e2535; border-radius: 10px; padding: 18px; transition: all .25s; }
        .cert-card:hover { border-color: #2d3748; }
        .filter-btn { background: transparent; border: 1px solid #1e2535; border-radius: 6px; padding: 6px 14px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; cursor: pointer; transition: all .2s; color: #94a3b8; letter-spacing: .5px; text-transform: uppercase; }
        .filter-btn:hover { border-color: #2d3748; color: #b0bcc8; }
        .filter-btn.on { background: rgba(56,189,248,.08); border-color: rgba(56,189,248,.4); color: #7dd3fc; }
        .check-row { display: flex; align-items: flex-start; gap: 10px; padding: 10px 14px; border-radius: 8px; cursor: pointer; transition: background .15s; }
        .check-row:hover { background: rgba(255,255,255,.02); }
        .blog-tab { background: transparent; border: none; border-bottom: 2px solid transparent; padding: 8px 16px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: #94a3b8; cursor: pointer; transition: all .2s; }
        .blog-tab.on { color: #a78bfa; border-bottom-color: #a78bfa; }
        a { color: inherit; text-decoration: none; }
      `}</style>

            {/* Ambient glow */}
            <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, background: `radial-gradient(600px circle at ${glowPos.x}% ${glowPos.y}%, rgba(56,189,248,.04), transparent 60%)` }} />
            {/* Grid */}
            <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, backgroundImage: "linear-gradient(rgba(148,163,184,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(148,163,184,.04) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />

            {/* Header */}
            <header style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(7,11,18,.9)", backdropFilter: "blur(16px)", borderBottom: "1px solid #1e2535" }}>
                <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0 0" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 26, letterSpacing: 3, background: "linear-gradient(135deg,#38bdf8,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AGENTIC AI</div>
                            <div style={{ width: 1, height: 20, background: "#1e2535" }} />
                            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#94a3b8", letterSpacing: 2 }}>16-WEEK LEARNING PLAN</div>
                        </div>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#7a8ea0", letterSpacing: 1 }}>FOR: JAIDEEP SINGH</div>
                    </div>
                    <nav style={{ display: "flex", gap: 0, marginTop: 4, overflowX: "auto" }}>
                        {TABS.map(t => (
                            <button key={t.id} className={`tab-item ${tab === t.id ? "on" : ""}`} onClick={() => { setTab(t.id); setOpenConcept(null); }}>
                                <span style={{ marginRight: 6, opacity: .7 }}>{t.icon}</span>{t.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </header>

            <main style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px 60px", position: "relative", zIndex: 1 }}>

                {/* ── ROADMAP ── */}
                {tab === "roadmap" && (
                    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 0, minHeight: "calc(100vh - 120px)" }}>
                        <div style={{ borderRight: "1px solid #1e2535", padding: "28px 16px 28px 0", display: "flex", flexDirection: "column", gap: 6 }}>
                            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0", letterSpacing: 2, marginBottom: 10, paddingLeft: 2 }}>PHASES — 16 WEEKS</div>
                            {PHASES.map((p, i) => (
                                <button key={i} className={`phase-btn ${phase === i ? "on" : ""}`}
                                    style={{ borderColor: phase === i ? p.color + "50" : "#1e2535", background: phase === i ? p.color + "06" : "transparent" }}
                                    onClick={() => { setPhase(i); setOpenConcept(null); }}>
                                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                                        <div style={{ width: 30, height: 30, borderRadius: 6, background: p.color + "12", border: `1px solid ${p.color}30`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'IBM Plex Mono'", fontSize: 12, color: p.color, flexShrink: 0 }}>{p.num}</div>
                                        <div>
                                            <div style={{ fontSize: 13, fontWeight: 500, color: phase === i ? "#f1f5f9" : "#64748b" }}>{p.title}</div>
                                            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0", marginTop: 1 }}>{p.weeks}</div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                            <div style={{ marginTop: "auto", paddingTop: 20 }}>
                                {PHASES.map((p, i) => (
                                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                                        <div style={{ width: 5, height: 5, borderRadius: "50%", background: i <= phase ? p.color : "#1e2535" }} />
                                        <div style={{ flex: 1, height: 1, background: "#1e2535", overflow: "hidden" }}>
                                            <div style={{ height: "100%", background: p.color, width: i < phase ? "100%" : i === phase ? "50%" : "0%", transition: "width .6s ease" }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="fade-in" style={{ padding: "28px 0 28px 32px" }}>
                            <div style={{ marginBottom: 28 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
                                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 36, letterSpacing: 2, color: ph.color }}>{ph.title.toUpperCase()}</div>
                                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: ph.color, background: ph.color + "12", border: `1px solid ${ph.color}30`, borderRadius: 4, padding: "3px 9px", letterSpacing: 1 }}>{ph.weeks}</div>
                                </div>
                                <div style={{ color: "#a0b0c0", fontSize: 14 }}>{ph.sub}</div>
                                <div style={{ height: 1, background: `linear-gradient(90deg, ${ph.color}40, transparent)`, marginTop: 14 }} />
                            </div>

                            <div style={{ marginBottom: 28 }}>
                                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0", letterSpacing: 2, marginBottom: 12 }}>CONCEPTS TO MASTER ({ph.concepts.length})</div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                                    {ph.concepts.map((c, i) => (
                                        <div key={i} className="concept" style={{ borderColor: openConcept === i ? ph.color + "40" : "#1e2535" }} onClick={() => setOpenConcept(openConcept === i ? null : i)}>
                                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: ph.color, background: ph.color + "10", border: `1px solid ${ph.color}25`, borderRadius: 4, padding: "2px 7px", flexShrink: 0 }}>{String(i + 1).padStart(2, "0")}</div>
                                                    <span style={{ fontSize: 14, fontWeight: 500, color: openConcept === i ? "#f1f5f9" : "#94a3b8" }}>{c.t}</span>
                                                </div>
                                                <span style={{ color: "#7a8ea0", fontSize: 10, transform: openConcept === i ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▼</span>
                                            </div>
                                            {openConcept === i && (
                                                <div style={{ marginTop: 10, paddingLeft: 48, fontSize: 13, color: "#a0b0c0", lineHeight: 1.75, borderLeft: `2px solid ${ph.color}25` }}>
                                                    {c.d}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0", letterSpacing: 2, marginBottom: 12 }}>RESOURCES</div>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                                    {ph.resources.map((r, i) => (
                                        <a key={i} href={r.u} target="_blank" rel="noreferrer" className="pill">
                                            <span style={{ width: 5, height: 5, borderRadius: "50%", background: r.free ? "#34d399" : "#fb923c", flexShrink: 0 }} />
                                            {r.n}
                                            <span style={{ color: "#2d3748" }}>· {r.type}</span>
                                            {r.free && <span style={{ color: "#34d399", fontSize: 10 }}>FREE</span>}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── YOUTUBE ── */}
                {tab === "youtube" && (
                    <div className="fade-in" style={{ paddingTop: 32 }}>
                        <div style={{ marginBottom: 28 }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 2, color: "#f8fafc", marginBottom: 4 }}>YOUTUBE CHANNELS</div>
                            <div style={{ color: "#94a3b8", fontSize: 14 }}>8 channels ranked by usefulness for AI agent learning — from LLM internals to no-code builds.</div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
                            {YOUTUBE.map((c, i) => (
                                <div key={i} className="yt-card">
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                            <div style={{ width: 38, height: 38, borderRadius: 8, background: c.color + "15", border: `1px solid ${c.color}30`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Bebas Neue'", fontSize: 16, color: c.color }}>{c.name[0]}</div>
                                            <div>
                                                <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{c.name}</div>
                                                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#94a3b8" }}>{c.handle}</div>
                                            </div>
                                        </div>
                                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: c.color, background: c.color + "10", border: `1px solid ${c.color}25`, borderRadius: 4, padding: "2px 8px" }}>{c.level}</div>
                                    </div>
                                    <div style={{ fontSize: 13, color: "#a0b0c0", lineHeight: 1.7, marginBottom: 12 }}>{c.why}</div>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                        <div style={{ fontSize: 12, color: "#7a8ea0" }}>▶ Start: <span style={{ color: "#a0b0c0" }}>{c.start}</span></div>
                                        <a href={c.url} target="_blank" rel="noreferrer" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: c.color, background: c.color + "10", border: `1px solid ${c.color}25`, borderRadius: 4, padding: "4px 10px", transition: "all .2s" }}>VISIT →</a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── PAPERS ── */}
                {tab === "papers" && (
                    <div className="fade-in" style={{ paddingTop: 32 }}>
                        <div style={{ marginBottom: 28 }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 2, color: "#f8fafc", marginBottom: 4 }}>FOUNDATIONAL PAPERS</div>
                            <div style={{ color: "#94a3b8", fontSize: 14 }}>You don't need to read every word. Read abstract + conclusion + figures. ~8 hours total. Massive payoff.</div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {PAPERS.map((p, i) => (
                                <div key={i} className="card" style={{ borderLeft: `3px solid ${p.color}50` }}>
                                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
                                                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: p.color, background: p.color + "10", border: `1px solid ${p.color}25`, borderRadius: 4, padding: "2px 8px" }}>{p.tag}</div>
                                                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0" }}>{p.year}</div>
                                                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0" }}>~{p.effort}</div>
                                            </div>
                                            <div style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>{p.title}</div>
                                            <div style={{ fontSize: 12, color: "#94a3b8", fontStyle: "italic", marginBottom: 10 }}>{p.authors}</div>
                                            <div style={{ fontSize: 13, color: "#a0b0c0", lineHeight: 1.7 }}>{p.why}</div>
                                        </div>
                                        <a href={p.url} target="_blank" rel="noreferrer" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: p.color, background: p.color + "08", border: `1px solid ${p.color}25`, borderRadius: 6, padding: "8px 14px", flexShrink: 0, transition: "all .2s", whiteSpace: "nowrap" }}>arXiv →</a>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: 24, background: "#0c1117", border: "1px solid #1e2535", borderRadius: 10, padding: 20 }}>
                            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0", letterSpacing: 2, marginBottom: 10 }}>READING STRATEGY</div>
                            {["Read abstract (5 min) — understand the problem and claimed contribution.", "Jump to figures and tables (10 min) — the key results are visual.", "Read conclusion (5 min) — what they proved and what's left open.", "Only then read the full paper if still needed — rarely necessary at this stage."].map((tip, i) => (
                                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8 }}>
                                    <span style={{ color: "#38bdf8", fontFamily: "'IBM Plex Mono'", fontSize: 11, flexShrink: 0 }}>{i + 1}.</span>
                                    <span style={{ fontSize: 13, color: "#a0b0c0", lineHeight: 1.6 }}>{tip}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── CERTIFICATIONS ── */}
                {tab === "certs" && (
                    <div className="fade-in" style={{ paddingTop: 32 }}>
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 2, color: "#f8fafc", marginBottom: 4 }}>CERTIFICATION PATH</div>
                            <div style={{ color: "#94a3b8", fontSize: 14 }}>Jaideep's recommended path: Free (Wk 1) → IBM (Month 3) → AWS (Month 4) → NVIDIA Pro (Month 6)</div>
                        </div>
                        <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
                            {certLevels.map(l => (
                                <button key={l} className={`filter-btn ${certFilter === l ? "on" : ""}`} onClick={() => setCertFilter(l)}>{l}</button>
                            ))}
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 12 }}>
                            {filteredCerts.map((c, i) => {
                                const lc = { FREE: "#34d399", INTERMEDIATE: "#38bdf8", ADVANCED: "#f87171" };
                                return (
                                    <div key={i} className="cert-card" style={{ borderTop: `2px solid ${lc[c.level]}40` }}>
                                        <div style={{ display: "flex", align: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
                                            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: lc[c.level], background: lc[c.level] + "10", border: `1px solid ${lc[c.level]}25`, borderRadius: 4, padding: "2px 8px" }}>{c.badge} {c.level}</div>
                                            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0" }}>{c.when}</div>
                                        </div>
                                        <div style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 3 }}>{c.name}</div>
                                        <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 10, fontStyle: "italic" }}>{c.provider} · {c.cost} · {c.duration}</div>
                                        <div style={{ fontSize: 13, color: "#a0b0c0", lineHeight: 1.7, marginBottom: 12 }}>{c.desc}</div>
                                        <a href={c.url} target="_blank" rel="noreferrer" className="pill" style={{ textDecoration: "none" }}>
                                            <span style={{ width: 5, height: 5, borderRadius: "50%", background: lc[c.level] }} />
                                            Official Page →
                                        </a>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ── BOOKS & BLOGS ── */}
                {tab === "books" && (
                    <div className="fade-in" style={{ paddingTop: 32 }}>
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 2, color: "#f8fafc", marginBottom: 4 }}>BOOKS, BLOGS & COMMUNITIES</div>
                            <div style={{ color: "#94a3b8", fontSize: 14 }}>The field changes every 2 weeks. These keep you current and grounded.</div>
                        </div>
                        <div style={{ display: "flex", borderBottom: "1px solid #1e2535", marginBottom: 24, gap: 0 }}>
                            {["books", "blogs", "communities"].map(t => (
                                <button key={t} className={`blog-tab ${blogTab === t ? "on" : ""}`} onClick={() => setBlogTab(t)}>{t}</button>
                            ))}
                        </div>

                        {blogTab === "books" && (
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
                                {BOOKS_BLOGS.books.map((b, i) => (
                                    <div key={i} className="card">
                                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#a78bfa", background: "#a78bfa10", border: "1px solid #a78bfa25", borderRadius: 4, padding: "2px 8px", display: "inline-block", marginBottom: 10 }}>{b.level}</div>
                                        <div style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0", marginBottom: 3 }}>{b.title}</div>
                                        <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 10 }}>{b.author} · {b.year}</div>
                                        <div style={{ fontSize: 13, color: "#a0b0c0", lineHeight: 1.7, marginBottom: 12 }}>{b.why}</div>
                                        {b.url !== "#" && <a href={b.url} target="_blank" rel="noreferrer" className="pill">View Book →</a>}
                                    </div>
                                ))}
                            </div>
                        )}

                        {blogTab === "blogs" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                {BOOKS_BLOGS.blogs.map((b, i) => (
                                    <a key={i} href={b.url} target="_blank" rel="noreferrer" className="card" style={{ display: "block", textDecoration: "none" }}>
                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: "flex", align: "center", gap: 10, marginBottom: 5 }}>
                                                    <span style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{b.name}</span>
                                                    <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#38bdf8", background: "#38bdf810", border: "1px solid #38bdf825", borderRadius: 4, padding: "2px 7px", marginLeft: 8 }}>{b.freq}</span>
                                                </div>
                                                <div style={{ fontSize: 13, color: "#a0b0c0", lineHeight: 1.6 }}>{b.desc}</div>
                                            </div>
                                            <div style={{ color: "#7a8ea0", marginLeft: 16, flexShrink: 0 }}>→</div>
                                        </div>
                                    </a>
                                ))}
                            </div>
                        )}

                        {blogTab === "communities" && (
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
                                {BOOKS_BLOGS.communities.map((c, i) => (
                                    <a key={i} href={c.url} target="_blank" rel="noreferrer" className="card" style={{ display: "block", textDecoration: "none" }}>
                                        <div style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 6 }}>{c.name}</div>
                                        <div style={{ fontSize: 13, color: "#a0b0c0", lineHeight: 1.7 }}>{c.desc}</div>
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ── USE CASES ── */}
                {tab === "usecases" && (
                    <div className="fade-in" style={{ paddingTop: 32 }}>
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 2, color: "#f8fafc", marginBottom: 4 }}>12 AGENTS TO BUILD</div>
                            <div style={{ color: "#94a3b8", fontSize: 14 }}>Real projects mapped to your roadmap weeks. Build in this order.</div>
                        </div>
                        <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
                            {diffOpts.map(d => (
                                <button key={d} className={`filter-btn ${ucFilter === d ? "on" : ""}`}
                                    style={{ borderColor: ucFilter === d ? (diffColors[d] || "#38bdf8") + "60" : "#1e2535", color: ucFilter === d ? (diffColors[d] || "#7dd3fc") : "#475569" }}
                                    onClick={() => setUcFilter(d)}>{d}</button>
                            ))}
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 12 }}>
                            {filteredUC.map((u, i) => (
                                <div key={i} className="card">
                                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <span style={{ fontSize: 22 }}>{u.icon}</span>
                                            <span style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{u.title}</span>
                                        </div>
                                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                                            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: diffColors[u.diff], background: diffColors[u.diff] + "10", border: `1px solid ${diffColors[u.diff]}30`, borderRadius: 4, padding: "2px 6px" }}>{u.diff}</span>
                                            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "#7a8ea0" }}>{u.weeks}</span>
                                        </div>
                                    </div>
                                    <div style={{ fontSize: 13, color: "#a0b0c0", lineHeight: 1.7, marginBottom: 12 }}>{u.desc}</div>
                                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                                        {u.tags.map((tag, j) => (
                                            <span key={j} style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#94a3b8", background: "#0f1620", border: "1px solid #1e2535", borderRadius: 4, padding: "2px 7px" }}>{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── PREREQS ── */}
                {tab === "prereqs" && (
                    <div className="fade-in" style={{ paddingTop: 32 }}>
                        <div style={{ marginBottom: 28 }}>
                            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: 2, color: "#f8fafc", marginBottom: 4 }}>PREREQUISITES CHECKLIST</div>
                            <div style={{ color: "#94a3b8", fontSize: 14 }}>Before you start the roadmap, verify you have these. Missing the critical ones? Spend 1 week fixing them first.</div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 16 }}>
                            {PREREQS.map((cat, ci) => (
                                <div key={ci} style={{ background: "#0c1117", border: `1px solid ${cat.color}20`, borderRadius: 12, overflow: "hidden" }}>
                                    <div style={{ padding: "14px 18px", background: cat.color + "06", borderBottom: `1px solid ${cat.color}15`, display: "flex", alignItems: "center", gap: 10 }}>
                                        <span style={{ fontSize: 20 }}>{cat.icon}</span>
                                        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: 2, color: cat.color }}>{cat.cat}</span>
                                    </div>
                                    <div style={{ padding: "10px 0" }}>
                                        {cat.items.map((item, ii) => {
                                            const id = `${ci}-${ii}`;
                                            return (
                                                <div key={ii} className="check-row" onClick={() => toggleCheck(id)}>
                                                    <div style={{ width: 18, height: 18, borderRadius: 4, border: `1.5px solid ${checked[id] ? cat.color : "#2d3748"}`, background: checked[id] ? cat.color + "20" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1, transition: "all .15s" }}>
                                                        {checked[id] && <span style={{ color: cat.color, fontSize: 11 }}>✓</span>}
                                                    </div>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontSize: 13, color: checked[id] ? "#475569" : "#94a3b8", textDecoration: checked[id] ? "line-through" : "none", display: "flex", alignItems: "center", gap: 7 }}>
                                                            {item.name}
                                                            {item.critical && <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 9, color: "#ef4444", background: "#ef444410", border: "1px solid #ef444425", borderRadius: 3, padding: "1px 5px" }}>CRITICAL</span>}
                                                        </div>
                                                        <a href={item.resource} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0", transition: "color .15s" }} onMouseOver={e => e.target.style.color = cat.color} onMouseOut={e => e.target.style.color = "#334155"}>↗ {item.resourceName}</a>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: 24, background: "#0c1117", border: "1px solid #1e2535", borderRadius: 10, padding: 20 }}>
                            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#7a8ea0", letterSpacing: 2, marginBottom: 12 }}>HONEST ADVICE</div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                                {[
                                    "If you know Python basics + REST APIs → start the roadmap today. You're ready.",
                                    "Missing Python? Spend 5 days on freeCodeCamp Python course. It's free and complete.",
                                    "Don't wait to be 'ready'. Ship a broken agent on Week 2 — you'll learn faster from bugs than tutorials.",
                                    "The CRITICAL items are the only real blockers. Everything else you can Google as you go."
                                ].map((tip, i) => (
                                    <div key={i} style={{ display: "flex", gap: 10, background: "#070b12", border: "1px solid #1e2535", borderRadius: 8, padding: "12px 14px" }}>
                                        <span style={{ color: "#38bdf8", fontSize: 16, flexShrink: 0 }}>→</span>
                                        <span style={{ fontSize: 13, color: "#a0b0c0", lineHeight: 1.6 }}>{tip}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
