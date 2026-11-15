import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Code2, Github, Search, Sparkles, AlertTriangle, CheckCircle2, Upload, Send, Loader2, GitBranch, ArrowLeft, RefreshCw, Lock, Globe, FolderGit2, Bug, Activity, FileCode2, Info, ChevronDown, } from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const NewChat = () => {

  // MAIN MODE
  
  const [mode, setMode] = useState("manual");

  // MANUAL CODE
  
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("cpp");

  const detectLanguage = (filename = "") => {
    const extension = filename.split(".").pop()?.toLowerCase();
    const languageMap = {
      js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript",
      py: "python", java: "java", cpp: "cpp", cc: "cpp", cxx: "cpp",
      c: "c", h: "c", hpp: "cpp", php: "php", go: "go",
      rb: "ruby", sql: "sql"
    };
    return languageMap[extension] || "unknown";
  };

  // GITHUB
  
  const [repositories, setRepositories] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("main");
  const [repoSearch, setRepoSearch] = useState("");

  const [loadingRepos, setLoadingRepos] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(false);

  // ANALYSIS
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // LOAD GITHUB REPOSITORIES
  
  const loadRepositories = async () => {
    setLoadingRepos(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/github/repos`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to load your GitHub repositories."
        );
      }

      const data = await response.json();

      setRepositories(data.repositories || []);
    } catch (err) {
      setError(
        err.message ||
          "Could not load your GitHub repositories."
      );
    } finally {
      setLoadingRepos(false);
    }
  };

  // LOAD REPOSITORIES WHEN GITHUB TAB OPENS
 
  useEffect(() => {
    if (mode === "github") {
      loadRepositories();
    }
  }, [mode]);

  // SELECT REPOSITORY
  
  const selectRepository = async (repo) => {
    setSelectedRepo(repo);
    setSelectedBranch(
      repo.defaultBranch || "main"
    );
    setBranches([]);
    setError("");

    setLoadingBranches(true);

    try {
      const owner =
        repo.owner ||
        repo.fullName?.split("/")[0];

      const repoName =
        repo.name ||
        repo.fullName?.split("/")[1];

      const response = await fetch(
        `${API_URL}/api/github/repos/${encodeURIComponent(
          owner
        )}/${encodeURIComponent(repoName)}/branches`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to load repository branches."
        );
      }

      const data = await response.json();

      setBranches(data.branches || []);
    } catch (err) {
      setError(
        err.message ||
          "Could not load repository branches."
      );
    } finally {
      setLoadingBranches(false);
    }
  };

  // CHANGE REPOSITORY
  
  const changeRepository = () => {
    setSelectedRepo(null);
    setBranches([]);
    setSelectedBranch("main");
    setError("");
  };

  // ANALYZE
 
  // ANALYZE
  const handleAnalyze = async () => {
    setError("");
    setResult(null);

    if (mode === "manual" && !code.trim()) {
      setError("Please enter some code before starting the analysis.");
      return;
    }

    // The current NOVA ML endpoint accepts source code only.
    // GitHub repository analysis needs a separate backend implementation.
    if (mode === "github") {
      setError(
        "GitHub repository analysis is not connected to the current NOVA ML endpoint yet. Use Manual Code for now, or add a backend route that fetches and analyzes repository files."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: code.trim(),
          language,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || data.message ||
          `Analysis request failed (${response.status}).`
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message ||
          "Backend connection failed. Check that FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // FILTER REPOSITORIES
  
  const filteredRepositories =
    repositories.filter((repo) => {
      const search =
        repoSearch.toLowerCase();

      return (
        repo.name
          ?.toLowerCase()
          .includes(search) ||
        repo.fullName
          ?.toLowerCase()
          .includes(search) ||
        repo.description
          ?.toLowerCase()
          .includes(search)
      );
    });

  // RENDER
  
  return (
    <main className=" min-h-screen w-full bg-white text-gray-900 overflow-x-hidden md:ml-[var(--nova-sidebar-width)] md:w-[calc(100%-var(--nova-sidebar-width))]">

      {/* CONTENT */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 py-6">

        {/* HEADER */}
        <div
          className=" flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 ">
          <div>
            <div className="flex items-center gap-2">
              <h1 className=" text-xl sm:text-2xl font-semibold tracking-tight "> COSXIA Security Analysisis </h1>
            </div>

            <p className=" text-xs sm:text-sm text-gray-500 mt-1 ">
              Secure your code with AI-powered
              vulnerability analysis.
            </p>
          </div>

        </div>

        {/* MODE SELECTOR */}
        <div className="flex items-center gap-2 mb-5">

          {/* MANUAL */}
          <button
            onClick={() => {
              setMode("manual");
              setResult(null);
              setError(""); }}
            className={` flex items-center gap-2 px-4 py-2 rounded-lg text-xs border transition-all ${ mode === "manual" ? ` bg-purple-500/15 border-purple-500/40 text-purple-600 ` : ` bg-gray-50 border-gray-200 text-gray-500 hover:text-gray-500 ` } `} >
            <Code2 size={14} /> Manual Code
          </button>

          {/* GITHUB */}
          <button
            onClick={() => {
              setMode("github");
              setResult(null);
              setError("");
            }} className={` flex items-center gap-2 px-4 py-2 rounded-lg text-xs border transition-all ${ mode === "github" ? ` bg-purple-500/15 border-purple-500/40 text-purple-600 ` : ` bg-gray-50 border-gray-200 text-gray-500 hover:text-gray-500 ` } `} >
            <Github size={14} /> Git Repository
          </button>
        </div>

        {/* WORKSPACE */}
        <div className=" grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-4 ">

          {/* LEFT PANEL */}
          <motion.section
            initial={{ opacity: 0, y: 15, }}
            animate={{ opacity: 1, y: 0, }}
            className=" min-w-0 rounded-2xl border border-gray-200 bg-white backdrop-blur-xl overflow-hidden ">

            {/* PANEL HEADER */}
            <div className=" h-12 px-4 flex items-center justify-between border-b border-gray-200 ">
              <div className="flex items-center gap-2">

                {mode === "manual" ? (
                  <Code2 size={15} className="text-purple-400" />
                ) : (
                  <Github size={15} className="text-purple-400"/> )}

                <span className="text-xs text-gray-500">
                  {mode === "manual"
                    ? "Code Input"
                    : "Import Git Repository"}
                </span>
              </div>

              <span className="text-[10px] text-gray-400">
                {mode === "manual"
                  ? "Manual Analysis"
                  : "GitHub"}
              </span>
            </div>

            {/* MANUAL CODE */}
            {mode === "manual" && (
              <div className="p-4">

                <textarea value={code} onChange={(e) => setCode(e.target.value)} placeholder={`// Paste your code here...

function login(username, password) {
    const query =
        "SELECT * FROM users WHERE username = '" +
        username +
        "' AND password = '" +
        password +
        "'";

    return database.query(query);
}`}
                  className=" w-full min-h-[430px] resize-none bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-500 font-mono leading-6 outline-none placeholder:text-gray-500 focus:border-purple-500/30 transition "/>

                {/* MANUAL ACTIONS */}
                <div className=" mt-3 flex flex-wrap items-center justify-between gap-3 ">

                  <label className="flex items-center gap-2 text-xs text-gray-500">
                    Language
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 outline-none focus:border-purple-400"
                    >
                      <option value="cpp">C++</option>
                      <option value="c">C</option>
                      <option value="java">Java</option>
                      <option value="python">Python</option>
                      <option value="javascript">JavaScript</option>
                      <option value="typescript">TypeScript</option>
                      <option value="php">PHP</option>
                      <option value="go">Go</option>
                      <option value="ruby">Ruby</option>
                      <option value="sql">SQL</option>
                      <option value="unknown">Other / Unknown</option>
                    </select>
                  </label>

                  {/* UPLOAD */}
                  <label className=" cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs text-gray-500 hover:text-gray-500 hover:bg-white/[0.05] transition " >
                    <Upload size={14} /> Upload File
                    <input type="file" className="hidden" accept=" .js, .jsx, .ts, .tsx, .py, .java, .cpp, .c, .php, .go, .rb, .sql "
                      onChange={(e) => {
                        const file =
                          e.target.files?.[0];
                        if (!file) return;
                        setLanguage(detectLanguage(file.name));
                        const reader =
                          new FileReader();
                        reader.onload = (event) => {
                          setCode(
                            event.target
                              ?.result || ""
                          );
                        };
                        reader.readAsText(file); }}/>
                  </label>

                  {/* ANALYZE */}
                  <button onClick={handleAnalyze} disabled={loading} className=" flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gray-900 to-nav text-white text-xs font-medium hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:hover:scale-100 transition-all ">
                    {loading ? (
                      <> <Loader2 size={14} className="animate-spin" /> Analyzing </>
                    ) : (
                      <> <Send size={14} /> Analyze Code </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* GITHUB IMPORT */}
            {mode === "github" && (
              <div className="p-5">

                {/* SELECTED REPOSITORY */}
                {selectedRepo ? (
                  <div>

                    {/* BACK / CHANGE */}
                    <button
                      onClick={ changeRepository } className=" flex items-center gap-2 text-xs text-gray-500 hover:text-gray-900 transition mb-5 ">
                      <ArrowLeft size={14} /> All repositories
                    </button>

                    {/* SELECTED REPO CARD */}
                    <div className=" rounded-xl border border-purple-500/20 bg-purple-500/[0.04] p-4 mb-5 ">
                      <div className=" flex items-center justify-between gap-3">
                        <div className=" flex items-center gap-3 min-w-0">
                          <div className=" w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 ">
                            <FolderGit2 size={18} className="text-purple-400"/>
                          </div>

                          <div className="min-w-0">
                            <p className=" text-sm text-gray-800 truncate "> {selectedRepo.name} </p>
                            <p className=" text-[11px] text-gray-400 truncate mt-1"> {selectedRepo.fullName} </p>
                          </div>
                        </div>

                        <span className=" text-[10px] text-emerald-400 whitespace-nowrap "> Selected </span>
                      </div>
                    </div>

                    {/* BRANCH */}
                    <label className=" block text-xs text-gray-400 mb-2">
                      <span className="flex items-center gap-2">
                        <GitBranch size={13} /> Branch
                      </span>
                    </label>

                    <div className="relative mb-5">

                      <select
                        value={selectedBranch}
                        onChange={(e) => setSelectedBranch( e.target.value ) }
                        disabled={ loadingBranches }
                        className=" appearance-none w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-500 outline-none focus:border-purple-500/30 ">
                        {loadingBranches ? (
                          <option>Loading branches...</option>
                        ) : branches.length >
                          0 ? (
                          branches.map(
                            (branch) => (
                              <option key={ branch.name } value={ branch.name }> {branch.name} </option> ))
                        ) : (
                          <option value={ selectedBranch }> {selectedBranch} </option>
                        )}
                      </select>

                      <GitBranch size={14} className=" absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                    </div>

                    {/* REPOSITORY INFO */}
                    <div className=" rounded-xl border border-gray-200 bg-gray-50 p-4 mb-5 ">
                      <div className="flex gap-3">
                        {selectedRepo.private ? (
                          <Lock size={16} className="text-gray-500 mt-0.5"/>
                        ) : (
                          <Globe size={16} className="text-gray-500 mt-0.5" /> )}
                        <div>
                          <p className="text-xs text-gray-500"> {selectedRepo.private ? "Private repository" : "Public repository"}</p>
                          <p className=" text-[11px] text-gray-400 mt-1 leading-5 ">
                            COSXIA will use your connected
                            GitHub access to read the
                            selected repository and analyze
                            its source code.
                          </p>
                        </div>

                      </div>
                    </div>

                    {/* IMPORT BUTTON */}
                    <button onClick={ handleAnalyze } disabled={ loading || loadingBranches || !selectedRepo } className=" w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-sm font-medium shadow-[0_0_25px_rgba(139,92,246,0.2)] hover:shadow-[0_0_35px_rgba(139,92,246,0.35)] hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:hover:scale-100 transition-all ">
                      {loading ? (
                        <> <Loader2 size={16} className="animate-spin"/> Importing Repository... </>
                      ) : (
                        <> <Github size={16} /> Import Repository </> )}
                    </button>
                  </div>
                ) : (
                  /* REPOSITORY LIST */
                  <div>

                    {/* GITHUB HEADER */}
                    <div className=" flex items-center justify-between mb-5">
                      <div className=" flex items-center gap-3 ">
                        <div className=" w-10 h-10 rounded-xl bg-white/[0.05] border border-gray-200 flex items-center justify-center">
                          <Github size={19} className="text-gray-900" />
                        </div>

                        <div>
                          <p className="text-sm text-gray-800"> Import from GitHub </p>
                          <p className=" text-[11px] text-emerald-400 mt-1"> GitHub connected </p>
                        </div>
                      </div>

                      {/* REFRESH */}
                      <button onClick={ loadRepositories } disabled={ loadingRepos} title="Refresh repositories" className=" w-8 h-8 rounded-lg flex items-center justify-center border border-gray-200 bg-gray-50 text-gray-500 hover:text-gray-90 hover:bg-white/[0.06] transition">
                        <RefreshCw size={14} className={ loadingRepos ? "animate-spin" : "" } />
                      </button>
                    </div>

                    {/* SEARCH */}
                    <div className="relative mb-4">
                      <Search size={15} className=" absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 " />
                      <input
                        value={repoSearch}
                        onChange={(e) => setRepoSearch( e.target.value ) }
                        placeholder="Search repositories..."
                        className=" w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm text-gray-500 outline-none placeholder:text-gray-500 focus:border-purple-500/30 "/>
                    </div>

                    {/* REPOSITORIES */}
                    <div className=" space-y-2 max-h-[430px] overflow-y-auto pr-1">
                      {loadingRepos ? (
                        <div className=" flex flex-col items-center justify-center py-20">
                          <Loader2 size={24} className=" text-purple-400 animate-spin mb-3"/>
                          <p className="text-xs text-gray-500"> Loading your repositories... </p>
                        </div>
                      ) : filteredRepositories.length >
                        0 ? (
                        filteredRepositories.map(
                          (repo) => (
                            <button key={repo.id} onClick={() => selectRepository( repo)} className=" w-full text-left p-4 rounded-xl border border-gray-200 bg-gray-50 hover:bg-purple-500/[0.06] hover:border-purple-500/20 transition-all group">
                              <div className=" flex items-center justify-between gap-3">
                                <div className=" flex items-center gap-3 min-w-0">
                                  <div className=" w-9 h-9 rounded-lg bg-white/[0.04] border border-gray-200 flex items-center justify-center shrink-0">
                                    <Github size={16} className=" text-gray-500 group-hover:text-purple-400 transition"/>
                                  </div>

                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <p className=" text-sm text-gray-800 truncate"> {repo.name} </p>
                                      {repo.private && ( <Lock size={11} className="text-gray-400 shrink-0"/>)}
                                    </div>

                                    <p className=" text-[11px] text-gray-400 mt-1 truncate "> {repo.fullName} </p>

                                    {repo.description && ( <p className=" text-[10px] text-gray-500 mt-1 truncate ">{ repo.description } </p>)}
                                  </div>
                                </div>
                                <span className=" text-[11px] text-purple-400 opacity-0 group-hover:opacity-100 transition whitespace-nowrap"> Import </span>
                              </div>
                            </button>
                          )
                        )
                      ) : (
                        <div className=" flex flex-col items-center justify-center py-16 text-center">
                          <FolderGit2 size={24} className=" text-gray-500 mb-3 "/>
                          <p className="text-xs text-gray-500"> No repositories found </p>
                          <p className=" text-[10px] text-gray-500 mt-1 "> Try another search. </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.section>

          {/* RIGHT ANALYSIS PANEL */}
          <motion.section initial={{ opacity: 0, x: 20, }} animate={{ opacity: 1, x: 0,}} className=" min-w-0 rounded-2xl border border-gray-200 bg-white backdrop-blur-xl overflow-hidden min-h-[500px] ">

            {/* ANALYSIS HEADER */}
            <div className=" h-12 px-4 flex items-center justify-between border-b border-gray-200 ">
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-purple-400" />
                <span className="text-xs text-gray-500"> Security Analysis </span>
              </div>

              {result && (
                <span className="text-[10px] text-emerald-400"> Analysis Complete </span>
              )}
            </div>

            {/* ERROR */}
            {error && (
              <div className=" m-4 p-4 rounded-xl border border-red-500/20 bg-red-500/[0.05]">
                <div className="flex gap-3">
                  <AlertTriangle size={18} className=" text-red-400 shrink-0 "/>
                  <div>
                    <p className="text-sm text-red-300"> Something went wrong </p>
                    <p className=" text-xs text-red-400/70 mt-1 leading-5 "> {error} </p>
                  </div>
                </div>
              </div>
            )}

            {/* LOADING
             */}
            {loading && (
              <div
                className=" min-h-[450px] flex flex-col items-center justify-center text-center px-6">
                <div className=" w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4 ">
                  <Loader2 size={22} className=" text-purple-400 animate-spin"/>
                </div>

                <p className="text-sm text-gray-500"> Analyzing your code</p>

                <p className=" text-xs text-gray-400 mt-2 max-w-xs leading-5">
                  Detecting vulnerabilities and
                  generating security explanations...
                </p>
              </div>
            )}

            {/* EMPTY */}
            {!loading &&
              !result &&
              !error && (
                <div className=" min-h-[450px] flex flex-col items-center justify-center text-center px-6">
                  <div className=" w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4">
                    <Search size={20} className="text-purple-400"/>
                  </div>
                  <h3 className="text-sm font-medium text-gray-500"> Ready to Analyze </h3>
                  <p className=" text-xs text-gray-400 mt-2 max-w-xs leading-5">
                    Paste your code or import a GitHub
                    repository to start COSXIA's security
                    analysis.
                  </p>
                </div>
              )}

            {/* DETAILED ANALYSIS RESULT */}
            {!loading && result && (
              <div className="p-4 space-y-4">
                {/* ANALYSIS OVERVIEW */}
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck size={16} className="text-purple-600" />
                      <h3 className="text-sm font-semibold text-gray-900">Code Analysis Overview</h3>
                    </div>
                    <span className="rounded-full bg-purple-50 px-2.5 py-1 text-[10px] font-semibold text-purple-700">
                      {result.language || "Source code"}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Code Sections</span>
                      <strong className="text-gray-900">{result.codeSections?.length ?? "—"}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Bugs Detected</span>
                      <strong className="text-gray-900">{result.metrics?.bugsDetected ?? (Array.isArray(result.findings) ? result.findings.length : "—")}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Critical Bugs</span>
                      <strong className="text-red-600">{result.metrics?.criticalBugs ?? "—"}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Logic Bugs</span>
                      <strong className="text-amber-600">{result.metrics?.logicBugs ?? "—"}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Compilation Checks</span>
                      <strong className="text-gray-900">{result.metrics?.compilationIssues ?? "—"}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Security Findings</span>
                      <strong className="text-red-600">{result.metrics?.securityFindings ?? "—"}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Code Execution</span>
                      <span className="rounded-md border border-gray-200 px-2 py-1 text-[10px] text-gray-500">
                        {result.executionStatus || "Not run"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Model Confidence</span>
                      <strong className="text-gray-900">
                        {result.confidence !== undefined ? `${result.confidence}%` : "Not available"}
                      </strong>
                    </div>
                  </div>

                  {Array.isArray(result.codeSections) && result.codeSections.length > 0 && (
                    <div className="mt-4 border-t border-gray-100 pt-3">
                      <p className="mb-2 text-[11px] font-semibold text-gray-700">Detected Code Sections</p>
                      <div className="flex flex-wrap gap-2">
                        {result.codeSections.map((section, index) => (
                          <span key={`${section.name}-${index}`} className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-[10px] text-gray-600">
                            {section.name}
                            {section.lines?.length ? ` · ${section.lines.length} lines` : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* MODEL PREDICTION */}
                {(result.prediction_label !== undefined || result.prediction !== undefined) && (
                  <div className={`rounded-xl border p-4 ${
                    result.prediction_label === "Vulnerable" || Number(result.prediction) === 1
                      ? "border-red-200 bg-red-50/70"
                      : "border-emerald-200 bg-emerald-50/60"
                  }`}>
                    <p className="text-xs font-semibold text-gray-800">ML Model Prediction</p>
                    <p className={`mt-2 text-sm font-semibold ${
                      result.prediction_label === "Vulnerable" || Number(result.prediction) === 1
                        ? "text-red-700"
                        : "text-emerald-700"
                    }`}>
                      {result.prediction_label || (Number(result.prediction) === 1 ? "Vulnerable" : "Safe")}
                    </p>
                    {result.model && <p className="mt-1 text-[11px] text-gray-500">Model: {result.model}</p>}
                    {result.vulnerability_probability !== undefined && (
                      <p className="mt-1 text-[11px] text-gray-600">
                        Vulnerability probability: {(Number(result.vulnerability_probability) * 100).toFixed(1)}%
                      </p>
                    )}
                    {result.decision_score !== undefined && (
                      <p className="mt-1 text-[11px] text-gray-600">
                        SVM decision score: {Number(result.decision_score).toFixed(4)} (not a probability)
                      </p>
                    )}
                    {result.code_lines !== undefined && (
                      <p className="mt-1 text-[11px] text-gray-500">{result.code_lines} source-code line(s) analyzed</p>
                    )}
                  </div>
                )}

                {/* SUMMARY */}
                {result.summary && (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="text-xs font-semibold text-gray-800">Analysis Summary</p>
                    <p className="mt-2 text-xs leading-5 text-gray-600">{result.summary}</p>
                  </div>
                )}

                {/* LINE BY LINE FINDINGS */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bug size={15} className="text-red-500" />
                      <h3 className="text-xs font-semibold text-gray-900">Problems, Errors & Bugs</h3>
                    </div>
                    <span className="text-[10px] text-gray-400">
                      {Array.isArray(result.findings) ? `${result.findings.length} detailed finding(s)` : "Not provided by model"}
                    </span>
                  </div>

                  {Array.isArray(result.findings) && result.findings.length > 0 ? (
                    result.findings.map((item, index) => (
                      <article key={`${item.line}-${index}`} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                        <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-3 py-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-900">{item.title}</p>
                            <p className="mt-1 text-[10px] text-gray-500">
                              Line {item.line ?? "—"} · {item.category || "Code issue"}
                            </p>
                          </div>
                          <span className={`shrink-0 rounded-md px-2 py-1 text-[9px] font-semibold ${
                            item.severity === "Critical" || item.severity === "High"
                              ? "bg-red-50 text-red-700"
                              : item.severity === "Medium"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-blue-50 text-blue-700"
                          }`}>
                            {item.severity || "Info"}
                          </span>
                        </div>
                        <div className="space-y-3 p-3">
                          {item.code && (
                            <pre className="overflow-x-auto rounded-lg bg-gray-950 p-3 text-[10px] leading-5 text-rose-200">
                              <code>{`${item.line ?? "?"}: ${item.code}`}</code>
                            </pre>
                          )}
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Explanation</p>
                            <p className="mt-1 text-xs leading-5 text-gray-600">{item.explanation || item.description}</p>
                          </div>
                          {item.rootCause && (
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Root cause</p>
                              <p className="mt-1 text-xs leading-5 text-gray-600">{item.rootCause}</p>
                            </div>
                          )}
                          {item.impact && (
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Potential impact</p>
                              <p className="mt-1 text-xs leading-5 text-gray-600">{item.impact}</p>
                            </div>
                          )}
                          {item.recommendation && (
                            <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3">
                              <p className="text-[10px] font-semibold text-emerald-800">Recommended fix</p>
                              <p className="mt-1 text-xs leading-5 text-emerald-900">{item.recommendation}</p>
                            </div>
                          )}
                        </div>
                      </article>
                    ))
                  ) : (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-center">
                      <Info size={20} className="mx-auto text-gray-400" />
                      <p className="mt-2 text-xs font-medium text-gray-700">No line-level findings were returned</p>
                      <p className="mt-1 text-[10px] leading-5 text-gray-500">
                        The current backend returns a file-level Safe/Vulnerable prediction. It does not yet identify exact faulty lines, CWE categories, root causes, or fixes.
                      </p>
                    </div>
                  )}
                </div>

                {/* EXPLANATION / ROOT CAUSE AVAILABILITY */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    ["Code Explanation", result.explanationAvailable],
                    ["Root Cause Analysis", result.rootCauseAvailable],
                    ["Impact Analysis", result.impactAvailable],
                    ["Remediation Guidance", result.remediationAvailable],
                  ].map(([label, available]) => (
                    <div key={label} className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2">
                      <span className="text-[10px] text-gray-600">{label}</span>
                      <span className={`text-[10px] font-medium ${available ? "text-emerald-600" : "text-gray-400"}`}>
                        {available ? "Available" : "Not available"}
                      </span>
                    </div>
                  ))}
                </div>

                {result.correctedCode && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <p className="mb-2 text-xs font-semibold text-emerald-800">Suggested corrected code</p>
                    <pre className="overflow-x-auto whitespace-pre-wrap text-[10px] leading-5 text-gray-700">{result.correctedCode}</pre>
                  </div>
                )}

                <p className="text-[10px] leading-5 text-gray-400">
                  Static checks are heuristic and may produce false positives or miss issues. Code execution is not performed. Review findings before applying fixes.
                </p>
              </div>
            )}
          </motion.section>
        </div>
      </div>
    </main>
  );
};

export default NewChat;