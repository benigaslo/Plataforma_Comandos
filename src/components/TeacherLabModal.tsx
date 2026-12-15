import React, { useState, useEffect, useRef, useMemo } from 'react';
import { OperatingSystem, ThemeMode } from '../types';
import { VirtualShell, ShellLine } from '../lib/virtualShell';
import { sounds } from '../lib/sound';
import {
  Terminal as TerminalIcon,
  FolderTree,
  RotateCcw,
  Trash2,
  X,
  Send,
  ShieldCheck,
  Folder,
  FileText,
  Link2,
} from 'lucide-react';

interface TeacherLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialOS?: OperatingSystem;
  theme: ThemeMode;
}

interface LabLogEntry {
  id: string;
  type: ShellLine['type'] | 'input';
  content: string;
  prompt?: string;
}

function createInitialBanner(os: OperatingSystem): LabLogEntry[] {
  if (os === 'linux') {
    return [
      {
        id: 'init-lin-1',
        type: 'system',
        content: 'GNU Bash // Laboratorio Libre Docente (VFS UD3 en memoria · Sin registro de actividad)',
      },
      {
        id: 'init-lin-2',
        type: 'system',
        content: 'Soporta tuberías (|), redirecciones (>, >>, 2>/dev/null), encadenamiento (&&, ;) y comodines (*, ?, []). Escribe "help".',
      },
    ];
  }
  return [
    {
      id: 'init-win-1',
      type: 'system',
      content: 'Microsoft Windows CMD // Laboratorio Libre Docente (VFS UD3 en memoria · Sin registro)',
    },
    {
      id: 'init-win-2',
      type: 'system',
      content: 'Soporta dir, tree, attrib (+r/-r,+h/-h), xcopy, type nul >, del, move, findstr, sort, chkdsk, tuberías (|) y &&. Escribe "help".',
    },
  ];
}

export const TeacherLabModal: React.FC<TeacherLabModalProps> = ({
  isOpen,
  onClose,
  initialOS = 'linux',
  theme,
}) => {
  const [labOS, setLabOS] = useState<OperatingSystem>(initialOS);
  const [showTree, setShowTree] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [treeTick, setTreeTick] = useState(0);

  const linuxShellRef = useRef<VirtualShell>(new VirtualShell('linux'));
  const windowsShellRef = useRef<VirtualShell>(new VirtualShell('windows'));

  const [logsByOs, setLogsByOs] = useState<Record<OperatingSystem, LabLogEntry[]>>(() => ({
    linux: createInitialBanner('linux'),
    windows: createInitialBanner('windows'),
  }));
  const [historyByOs, setHistoryByOs] = useState<Record<OperatingSystem, string[]>>({
    linux: [],
    windows: [],
  });
  const [historyIdxByOs, setHistoryIdxByOs] = useState<Record<OperatingSystem, number>>({
    linux: -1,
    windows: -1,
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen, labOS]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logsByOs, labOS]);

  const activeShell = labOS === 'linux' ? linuxShellRef.current : windowsShellRef.current;

  const treeEntries = useMemo(() => {
    // Dependencia explícita de treeTick y labOS para refrescar el árbol tras cada comando o reinicio
    void treeTick;
    return (labOS === 'linux' ? linuxShellRef.current : windowsShellRef.current).getTreeSnapshot();
  }, [labOS, treeTick]);

  if (!isOpen) return null;

  const isLight = theme === 'light';
  const isMatrix = theme === 'matrix';
  const activeLogs = logsByOs[labOS];
  const activeHistory = historyByOs[labOS];
  const activeHistoryIdx = historyIdxByOs[labOS];

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cmd = inputVal.trim();
    if (!cmd) return;

    sounds.playKey();
    const promptBefore = activeShell.getPrompt();
    const result = activeShell.execute(cmd);

    if (result.clear) {
      setLogsByOs((prev) => ({
        ...prev,
        [labOS]: [],
      }));
    } else {
      const inputEntry: LabLogEntry = {
        id: `${Date.now()}-in-${Math.random()}`,
        type: 'input',
        content: cmd,
        prompt: promptBefore,
      };
      const outEntries: LabLogEntry[] = result.lines.map((l, idx) => ({
        id: `${Date.now()}-out-${idx}-${Math.random()}`,
        type: l.type,
        content: l.content,
      }));
      setLogsByOs((prev) => ({
        ...prev,
        [labOS]: [...prev[labOS], inputEntry, ...outEntries],
      }));
    }

    setHistoryByOs((prev) => ({
      ...prev,
      [labOS]: [...prev[labOS], cmd],
    }));
    setHistoryIdxByOs((prev) => ({
      ...prev,
      [labOS]: -1,
    }));
    setInputVal('');
    setTreeTick((t) => t + 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (activeHistory.length === 0) return;
      const nextIdx =
        activeHistoryIdx === -1 ? activeHistory.length - 1 : Math.max(0, activeHistoryIdx - 1);
      setHistoryIdxByOs((prev) => ({ ...prev, [labOS]: nextIdx }));
      setInputVal(activeHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (activeHistoryIdx === -1) return;
      const nextIdx = activeHistoryIdx + 1;
      if (nextIdx >= activeHistory.length) {
        setHistoryIdxByOs((prev) => ({ ...prev, [labOS]: -1 }));
        setInputVal('');
      } else {
        setHistoryIdxByOs((prev) => ({ ...prev, [labOS]: nextIdx }));
        setInputVal(activeHistory[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const candidates = activeShell.getCompletions(inputVal);
      if (candidates.length === 0) return;
      const tokens = inputVal.split(/(\s+)/);
      const lastToken = tokens[tokens.length - 1] || '';

      if (candidates.length === 1) {
        tokens[tokens.length - 1] = candidates[0];
        setInputVal(tokens.join(''));
      } else {
        // Completar prefijo común más largo y mostrar opciones si hay varias coincidencias
        let common = candidates[0];
        for (const c of candidates.slice(1)) {
          let i = 0;
          while (
            i < common.length &&
            i < c.length &&
            (labOS === 'windows'
              ? common[i].toLowerCase() === c[i].toLowerCase()
              : common[i] === c[i])
          ) {
            i++;
          }
          common = common.slice(0, i);
        }
        if (common.length > lastToken.length) {
          tokens[tokens.length - 1] = common;
          setInputVal(tokens.join(''));
        } else {
          setLogsByOs((prev) => ({
            ...prev,
            [labOS]: [
              ...prev[labOS],
              {
                id: `${Date.now()}-tab-${Math.random()}`,
                type: 'system',
                content: candidates.join('   '),
              },
            ],
          }));
        }
      }
    }
  };

  const handleResetEnv = () => {
    sounds.playKey();
    activeShell.reset();
    setLogsByOs((prev) => ({
      ...prev,
      [labOS]: [
        ...createInitialBanner(labOS),
        {
          id: `reset-${Date.now()}`,
          type: 'success',
          content: `↺ Entorno ${labOS === 'linux' ? 'Linux' : 'Windows'} restaurado al estado inicial.`,
        },
      ],
    }));
    setTreeTick((t) => t + 1);
    inputRef.current?.focus();
  };

  const handleClearScreen = () => {
    sounds.playKey();
    setLogsByOs((prev) => ({
      ...prev,
      [labOS]: [],
    }));
    inputRef.current?.focus();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div
        className={`border-2 rounded-3xl w-full max-w-6xl h-[86vh] flex flex-col shadow-2xl overflow-hidden relative transition-colors ${
          isLight
            ? 'bg-white border-slate-300 text-slate-800 shadow-slate-400'
            : isMatrix
            ? 'bg-gradient-to-b from-[#020b04] via-[#041307] to-[#020b04] border-[#00ff66]/40 shadow-[#00ff66]/20 text-[#d4ffe0]'
            : 'bg-gradient-to-b from-gray-900 via-[#0b101d] to-gray-950 border-emerald-500/40 shadow-emerald-500/10 text-gray-100'
        }`}
      >
        {/* Top Accent Line */}
        <div
          className={`h-1.5 w-full ${
            isLight
              ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500'
              : isMatrix
              ? 'bg-gradient-to-r from-[#00ff66] via-emerald-400 to-[#00ff66]'
              : 'bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500'
          }`}
        />

        {/* Header */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b ${
            isLight
              ? 'bg-slate-50 border-slate-200'
              : isMatrix
              ? 'bg-[#031508]/80 border-[#00ff66]/30'
              : 'bg-gray-950/75 border-gray-800'
          }`}
        >
          {/* Title & Role Badge */}
          <div className="flex items-center space-x-3">
            <div
              className={`w-10 h-10 rounded-2xl border flex items-center justify-center shadow-lg ${
                isLight
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                  : isMatrix
                  ? 'bg-[#003311] border-[#00ff66]/60 text-[#00ff66]'
                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
              }`}
            >
              <TerminalIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className={`text-base sm:text-lg font-black font-mono uppercase tracking-wide ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Lab Libre Docente
                </h2>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${
                    isLight
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : isMatrix
                      ? 'bg-[#002b0f] text-[#00ff66] border-[#00ff66]/50'
                      : 'bg-emerald-950 text-emerald-300 border-emerald-700'
                  }`}
                >
                  SOLO PROFESORES
                </span>
              </div>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                Consola libre UD3 para demostraciones en clase · Sin límite ni guardado de evaluación
              </p>
            </div>
          </div>

          {/* Controls: Exclusive OS Switcher + Discreet Tree Toggle + Reset + Clear + Close */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Exclusive OS Switcher */}
            <div
              className={`flex items-center rounded-xl p-1 border text-xs font-bold font-mono ${
                isLight
                  ? 'bg-slate-100 border-slate-300'
                  : isMatrix
                  ? 'bg-[#021206] border-[#00ff66]/40'
                  : 'bg-gray-900 border-gray-800'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  sounds.playKey();
                  setLabOS('linux');
                }}
                className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                  labOS === 'linux'
                    ? isLight
                      ? 'bg-slate-900 text-white shadow'
                      : isMatrix
                      ? 'bg-[#00ff66] text-black font-black'
                      : 'bg-emerald-500 text-black font-black shadow'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                🐧 Linux (Bash)
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playKey();
                  setLabOS('windows');
                }}
                className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                  labOS === 'windows'
                    ? isLight
                      ? 'bg-blue-600 text-white shadow'
                      : isMatrix
                      ? 'bg-[#00ff66] text-black font-black'
                      : 'bg-cyan-500 text-black font-black shadow'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                🪟 Windows (CMD)
              </button>
            </div>

            {/* Discreet Collapsible Tree Button (Off by default) */}
            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                setShowTree((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                showTree
                  ? isLight
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                    : isMatrix
                    ? 'bg-[#003311] border-[#00ff66] text-[#00ff66]'
                    : 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
                  : isLight
                  ? 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
                  : 'bg-gray-900 border-gray-700 text-gray-400 hover:text-white'
              }`}
              title="Mostrar u ocultar el árbol de archivos virtual en vivo"
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>Árbol</span>
            </button>

            <button
              type="button"
              onClick={handleResetEnv}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  : 'bg-gray-900 border-gray-700 text-gray-300 hover:text-white hover:bg-gray-800'
              }`}
              title="Restaurar los archivos y carpetas iniciales"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reiniciar</span>
            </button>

            <button
              type="button"
              onClick={handleClearScreen}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
                  : 'bg-gray-900 border-gray-700 text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
              title="Limpiar pantalla"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Limpiar</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playKey();
                onClose();
              }}
              className={`p-2 rounded-xl transition cursor-pointer ${
                isLight
                  ? 'text-slate-400 hover:text-slate-900 hover:bg-slate-200'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
              title="Cerrar Lab Libre (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Workspace Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          {/* Terminal Pane */}
          <div
            onClick={() => inputRef.current?.focus()}
            className={`${
              showTree ? 'md:col-span-8' : 'md:col-span-12'
            } flex flex-col min-h-0 font-mono ${
              isLight
                ? 'bg-[#0f172a] text-slate-100'
                : isMatrix
                ? 'bg-[#020c05] text-[#d4ffe0]'
                : 'bg-[#070b14] text-gray-100'
            }`}
          >
            {/* Sub-bar */}
            <div
              className={`px-4 py-2 border-b flex items-center justify-between text-xs select-none ${
                isMatrix ? 'bg-[#010903] border-[#00ff66]/20 text-[#00ff66]' : 'bg-black/30 border-white/10 text-gray-400'
              }`}
            >
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                <span className="ml-2 font-bold text-gray-200">
                  {labOS === 'linux' ? 'bash // docente@ies-benigaslo' : 'cmd.exe // C:\\Users\\Docente'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="text-emerald-400 font-semibold hidden sm:inline truncate max-w-[260px]">
                  {activeShell.getCwd()}
                </span>
                <span className="flex items-center gap-1 text-emerald-400 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> LIBRE
                </span>
              </div>
            </div>

            {/* Output Area + Inline Active Prompt (flows directly below comments like a real terminal) */}
            <div className="flex-1 p-4 overflow-y-auto space-y-1.5 text-xs sm:text-sm leading-relaxed scrollbar-thin scrollbar-thumb-slate-700">
              {activeLogs.map((line) => {
                if (line.type === 'input') {
                  return (
                    <div key={line.id} className="flex flex-wrap items-baseline gap-1">
                      <span className={labOS === 'linux' ? 'text-emerald-400 font-black' : 'text-cyan-400 font-black'}>
                        {line.prompt}
                      </span>
                      <span className="text-white font-bold">{line.content}</span>
                    </div>
                  );
                }
                if (line.type === 'error') {
                  return (
                    <div key={line.id} className="pl-3 border-l-2 border-rose-500 bg-rose-950/35 text-rose-300 py-1 rounded-r whitespace-pre-wrap">
                      {line.content}
                    </div>
                  );
                }
                if (line.type === 'success') {
                  return (
                    <div key={line.id} className="pl-3 border-l-2 border-emerald-400 bg-emerald-950/35 text-emerald-300 py-1 rounded-r font-semibold whitespace-pre-wrap">
                      {line.content}
                    </div>
                  );
                }
                if (line.type === 'system') {
                  return (
                    <div key={line.id} className="italic text-[11px] text-gray-400 whitespace-pre-wrap">
                      # {line.content}
                    </div>
                  );
                }
                return (
                  <pre key={line.id} className="whitespace-pre-wrap font-mono pl-3 border-l-2 border-slate-700 text-gray-200">
                    {line.content}
                  </pre>
                );
              })}

              {/* Inline Prompt Input Form */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 pt-2"
              >
                <span
                  className={`text-xs sm:text-sm font-black select-none shrink-0 ${
                    labOS === 'linux' ? 'text-emerald-400' : 'text-cyan-400'
                  }`}
                >
                  {activeShell.getPrompt()}
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    labOS === 'linux'
                      ? 'Escribe cualquier comando Linux UD3 (Tab autocompleta, ↑↓ historial)...'
                      : 'Escribe cualquier comando Windows CMD UD3 (Tab autocompleta, ↑↓ historial)...'
                  }
                  className="flex-1 bg-transparent outline-none font-mono text-xs sm:text-sm font-bold text-white placeholder-gray-500 caret-emerald-400"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!inputVal.trim()}
                  className="px-3 py-1 disabled:opacity-30 font-black rounded-lg text-xs flex items-center space-x-1 transition shadow-md bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-black cursor-pointer shrink-0"
                >
                  <span>Ejecutar</span>
                  <Send className="w-3 h-3" />
                </button>
              </form>

              <div ref={bottomRef} />
            </div>
          </div>

          {/* Discreet Collapsible Live Tree Pane (Hidden by default) */}
          {showTree && (
            <aside
              className={`md:col-span-4 border-t md:border-t-0 md:border-l flex flex-col min-h-0 ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-800'
                  : isMatrix
                  ? 'bg-[#031207] border-[#00ff66]/30 text-[#d4ffe0]'
                  : 'bg-gray-950 border-gray-800 text-gray-200'
              }`}
            >
              <div
                className={`px-4 py-2.5 border-b flex items-center justify-between text-xs ${
                  isLight ? 'border-slate-200' : isMatrix ? 'border-[#00ff66]/20' : 'border-gray-800'
                }`}
              >
                <div>
                  <div className="font-bold uppercase tracking-wider font-mono">Árbol VFS en vivo</div>
                  <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                    {labOS === 'linux' ? 'Permisos POSIX y enlaces' : 'Atributos [D A S H R]'}
                  </div>
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-600'
                      : 'bg-gray-900 border-gray-700 text-gray-400'
                  }`}
                >
                  {treeEntries.length} nodos
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1 font-mono text-xs scrollbar-thin">
                {treeEntries.map((entry) => (
                  <div
                    key={entry.path}
                    style={{ paddingLeft: `${Math.min(entry.depth, 4) * 14 + 8}px` }}
                    className={`pr-2 py-1 rounded-lg flex items-center justify-between gap-2 ${
                      entry.isCwd
                        ? isLight
                          ? 'bg-emerald-100 text-emerald-950 font-bold border border-emerald-300'
                          : isMatrix
                          ? 'bg-[#003311] text-[#00ff66] font-bold border border-[#00ff66]/50'
                          : 'bg-emerald-950/60 text-emerald-300 font-bold border border-emerald-600/50'
                        : entry.hidden
                        ? 'opacity-60 italic'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {entry.type === 'dir' ? (
                        <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      ) : entry.type === 'symlink' ? (
                        <Link2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className="truncate" title={entry.path}>
                        {entry.name}
                        {entry.target ? ` -> ${entry.target}` : ''}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] shrink-0 ${
                        isLight ? 'text-slate-500' : 'text-gray-400'
                      }`}
                    >
                      {labOS === 'linux' ? entry.perms : `[${entry.attrs}]`}
                    </span>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};
