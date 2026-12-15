import { OperatingSystem } from '../types';

export type VfsNodeType = 'file' | 'dir' | 'symlink';

export interface VfsAttrs {
  r: boolean;
  h: boolean;
  s: boolean;
  a: boolean;
}

export interface VfsNode {
  name: string;
  type: VfsNodeType;
  content?: string;
  perms: string;
  attrs: VfsAttrs;
  target?: string;
  inode: number;
  mtime: string;
  children?: Record<string, VfsNode>;
}

export interface VirtualTreeEntry {
  path: string;
  name: string;
  depth: number;
  type: VfsNodeType;
  perms: string;
  attrs: string;
  hidden: boolean;
  isCwd: boolean;
  target?: string;
}

export interface ShellLine {
  type: 'output' | 'error' | 'system' | 'success';
  content: string;
}

export interface ShellOutput {
  lines: ShellLine[];
  clear?: boolean;
}

interface ParsedToken {
  value: string;
  quoted: boolean;
}

interface MountEntry {
  device: string;
  mountPoint: string;
  fsType: string;
  options: string;
  size: string;
  used: string;
  avail: string;
  pct: string;
}

interface DiskPartition {
  name: string;
  size: string;
  fsType: string;
}

interface DiskInfo {
  name: string;
  size: string;
  partitions: DiskPartition[];
}

interface RaidArray {
  device: string;
  level: string;
  devices: string[];
  failedDevices: string[];
  state: 'active' | 'degraded' | 'stopped';
}

interface StageResult {
  stdout: string;
  stderr: string[];
  exitCode: number;
  clear?: boolean;
}

function nowStamp(os: OperatingSystem): string {
  const d = new Date();
  if (os === 'linux') {
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const day = String(d.getDate()).padStart(2, ' ');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${months[d.getMonth()]} ${day} ${hh}:${mm}`;
  }
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy}  ${hh}:${min}`;
}

function globToRegex(pattern: string, caseInsensitive: boolean): RegExp {
  let out = '^';
  let i = 0;
  while (i < pattern.length) {
    const ch = pattern[i];
    if (ch === '*') {
      out += '.*';
    } else if (ch === '?') {
      out += '.';
    } else if (ch === '[') {
      const end = pattern.indexOf(']', i + 1);
      if (end !== -1) {
        let inner = pattern.slice(i + 1, end);
        if (inner.startsWith('!')) {
          inner = '^' + inner.slice(1);
        }
        out += `[${inner}]`;
        i = end;
      } else {
        out += '\\[';
      }
    } else if ('\\^$.|+(){}'.includes(ch)) {
      out += '\\' + ch;
    } else {
      out += ch;
    }
    i++;
  }
  out += '$';
  return new RegExp(out, caseInsensitive ? 'i' : '');
}

function formatWinAttrs(attrs: VfsAttrs, type: VfsNodeType): string {
  const parts: string[] = [];
  if (type === 'dir') parts.push('D');
  if (attrs.a) parts.push('A');
  if (attrs.s) parts.push('S');
  if (attrs.h) parts.push('H');
  if (attrs.r) parts.push('R');
  return parts.join(' ') || '-';
}

export class VirtualShell {
  private os: OperatingSystem;
  private root!: VfsNode;
  private cwd!: string;
  private nextInode = 1000;
  private mounts: MountEntry[] = [];
  private disks: DiskInfo[] = [];
  private raids: RaidArray[] = [];

  constructor(os: OperatingSystem) {
    this.os = os;
    this.reset();
  }

  public reset(): void {
    this.nextInode = 1000;
    if (this.os === 'linux') {
      this.initLinuxVfs();
    } else {
      this.initWindowsVfs();
    }
  }

  public getCwd(): string {
    return this.cwd;
  }

  public getPrompt(): string {
    if (this.os === 'linux') {
      const displayPath =
        this.cwd === '/home/usuario'
          ? '~'
          : this.cwd.startsWith('/home/usuario/')
          ? '~' + this.cwd.slice('/home/usuario'.length)
          : this.cwd;
      return `docente@ies-benigaslo:${displayPath}$ `;
    }
    return `${this.cwd}> `;
  }

  private allocInode(): number {
    return ++this.nextInode;
  }

  private makeDir(name: string, perms = 'drwxr-xr-x', attrs?: Partial<VfsAttrs>): VfsNode {
    return {
      name,
      type: 'dir',
      perms,
      attrs: { r: false, h: false, s: false, a: false, ...attrs },
      inode: this.allocInode(),
      mtime: nowStamp(this.os),
      children: {},
    };
  }

  private makeFile(
    name: string,
    content = '',
    perms = '-rw-r--r--',
    attrs?: Partial<VfsAttrs>
  ): VfsNode {
    return {
      name,
      type: 'file',
      content,
      perms,
      attrs: { r: false, h: name.startsWith('.') && this.os === 'linux', s: false, a: true, ...attrs },
      inode: this.allocInode(),
      mtime: nowStamp(this.os),
    };
  }

  private makeSymlink(name: string, target: string): VfsNode {
    return {
      name,
      type: 'symlink',
      target,
      perms: 'lrwxrwxrwx',
      attrs: { r: false, h: false, s: false, a: false },
      inode: this.allocInode(),
      mtime: nowStamp(this.os),
    };
  }

  private ensureDirPath(absPath: string, perms = 'drwxr-xr-x'): VfsNode {
    const parts = absPath.split('/').filter(Boolean);
    let cur = this.root;
    for (const p of parts) {
      cur.children = cur.children || {};
      if (!cur.children[p]) {
        cur.children[p] = this.makeDir(p, perms);
      }
      cur = cur.children[p];
    }
    return cur;
  }

  private seedFile(absPath: string, content: string, perms = '-rw-r--r--', attrs?: Partial<VfsAttrs>): void {
    const norm = this.os === 'windows' ? absPath.replace(/\\/g, '/') : absPath;
    const parts = norm.split('/').filter(Boolean);
    const fileName = parts.pop();
    if (!fileName) return;
    let cur = this.root;
    for (const p of parts) {
      cur.children = cur.children || {};
      if (!cur.children[p]) {
        cur.children[p] = this.makeDir(p, this.os === 'linux' ? 'drwxr-xr-x' : 'd');
      }
      cur = cur.children[p];
    }
    cur.children = cur.children || {};
    cur.children[fileName] = this.makeFile(fileName, content, perms, attrs);
  }

  private initLinuxVfs(): void {
    this.root = this.makeDir('/', 'drwxr-xr-x');
    this.cwd = '/home/usuario';

    this.ensureDirPath('/home/usuario/Documentos');
    this.ensureDirPath('/home/usuario/Descargas');
    this.ensureDirPath('/home/usuario/PRUEBA/dir1');
    this.ensureDirPath('/home/usuario/scripts');
    this.ensureDirPath('/etc/ssh');
    this.ensureDirPath('/etc/apt');
    this.ensureDirPath('/var/log');
    this.ensureDirPath('/mnt');
    this.ensureDirPath('/tmp', 'drwxrwxrwt');
    this.ensureDirPath('/proc');
    this.ensureDirPath('/dev');

    this.seedFile(
      '/home/usuario/Documentos/frutas.txt',
      ['Pera', 'Manzana', 'Aguacate', 'Kiwi', 'Fresa', 'Cereza', 'Naranja', 'Albaricoque'].join('\n')
    );
    this.seedFile(
      '/home/usuario/Documentos/informe.txt',
      'Informe de prácticas UD3 - Sistemas Operativos\nIES Benigaslo - DAM/DAW/SMR\nEstado: OK'
    );
    this.seedFile(
      '/home/usuario/Documentos/notas.md',
      '# Apuntes UD3\n- Gestión de archivos en Linux y Windows\n- Almacenamiento y RAID'
    );
    this.seedFile(
      '/home/usuario/Documentos/UD3_Gestion_Archivos.pdf',
      '%PDF-1.7 Apuntes UD3 Gestion de Archivos y Almacenamiento'
    );
    this.seedFile('/home/usuario/PRUEBA/mensaje', 'Bienvenido al laboratorio práctico de Linux IES Benigaslo');
    this.seedFile('/home/usuario/PRUEBA/dir1/prueba.txt', 'Archivo dentro de dir1');
    this.seedFile(
      '/home/usuario/sistema.log',
      [
        '2026-12-15 08:00:01 INFO Arranque del kernel Linux 6.8',
        '2026-12-15 08:05:12 ERROR Fallo de lectura en /dev/sdb1',
        '2026-12-15 08:10:44 WARN Espacio en /var/log al 72%',
        '2026-12-15 08:15:30 INFO Servicio SSH iniciado en puerto 22',
        '2026-12-15 08:22:09 error Tiempo de espera agotado en montaje NFS',
      ].join('\n')
    );
    this.seedFile('/home/usuario/.bashrc', 'export PS1="\\u@\\h:\\w\\$ "\nalias ll="ls -la"');
    this.seedFile('/home/usuario/.bash_history', 'pwd\nls -la\ncat /etc/passwd');

    this.seedFile(
      '/etc/passwd',
      [
        'root:x:0:0:root:/root:/bin/bash',
        'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin',
        'bin:x:2:2:bin:/bin:/usr/sbin/nologin',
        'sys:x:3:3:sys:/dev:/usr/sbin/nologin',
        'usuario:x:1000:1000:Docente IES Benigaslo:/home/usuario:/bin/bash',
        'alumno:x:1001:1001:Alumno DAM:/home/alumno:/bin/bash',
      ].join('\n')
    );
    this.seedFile('/etc/motd', 'Bienvenido al servidor de prácticas de Sistemas Informáticos (IES Benigaslo).');
    this.seedFile('/etc/fstab', 'UUID=84b2-79a1  /  ext4  errors=remount-ro  0  1');
    this.seedFile('/etc/hostname', 'ies-benigaslo');
    this.seedFile('/etc/ssh/sshd_config', 'Port 22\nPermitRootLogin no\nPasswordAuthentication yes');
    this.seedFile('/etc/apt/sources.list', 'deb http://archive.ubuntu.com/ubuntu noble main restricted');
    this.seedFile('/etc/resolv.conf', 'nameserver 1.1.1.1\nnameserver 8.8.8.8');
    this.seedFile('/etc/nsswitch.conf', 'passwd: files\ngroup: files\nhosts: files dns');
    this.seedFile('/etc/sysctl.conf', 'net.ipv4.ip_forward=0');

    this.seedFile(
      '/var/log/syslog',
      'dic 15 08:00:01 ies-benigaslo systemd[1]: Started OpenBSD Secure Shell server.\ndic 15 08:10:00 ies-benigaslo kernel: sdb: sdb1'
    );
    this.seedFile(
      '/var/log/auth.log',
      'dic 15 08:01:12 ies-benigaslo sshd[412]: Accepted password for usuario from 192.168.1.50'
    );
    this.seedFile(
      '/var/log/sistema.log',
      [
        'dic 15 08:00:01 INFO Inicio del sistema',
        'dic 15 08:03:11 ERROR Error de E/S en bloque 2048',
        'dic 15 08:09:42 ERROR Servicio mdadm no inicializado',
        'dic 15 08:14:20 WARN Batería SAI al 85%',
        'dic 15 08:19:05 error Timeout en unidad externa',
      ].join('\n')
    );

    this.seedFile('/dev/sda', '', 'brw-rw----');
    this.seedFile('/dev/sda1', '', 'brw-rw----');
    this.seedFile('/dev/sdb', '', 'brw-rw----');
    this.seedFile('/dev/sdb1', '', 'brw-rw----');
    this.seedFile('/dev/sdc', '', 'brw-rw----');
    this.seedFile('/dev/sdc1', '', 'brw-rw----');

    this.mounts = [
      {
        device: '/dev/sda1',
        mountPoint: '/',
        fsType: 'ext4',
        options: 'rw,relatime',
        size: '117G',
        used: '32G',
        avail: '80G',
        pct: '29%',
      },
    ];
    this.disks = [
      {
        name: 'sda',
        size: '120G',
        partitions: [{ name: 'sda1', size: '117G', fsType: 'ext4' }],
      },
      {
        name: 'sdb',
        size: '50G',
        partitions: [{ name: 'sdb1', size: '50G', fsType: 'vfat' }],
      },
      {
        name: 'sdc',
        size: '50G',
        partitions: [{ name: 'sdc1', size: '50G', fsType: 'ext4' }],
      },
    ];
    this.raids = [];
  }

  private initWindowsVfs(): void {
    this.root = this.makeDir('C:', 'd');
    this.cwd = 'C:\\Users\\Docente\\Proyecto';

    this.ensureDirPath('Users/Docente/Proyecto/Backup');
    this.ensureDirPath('Users/Docente/Proyecto/Documentos');
    this.ensureDirPath('Users/Docente/Proyecto/Origen/Docs');
    this.ensureDirPath('Users/Docente/Proyecto/Origen/Scripts');
    this.ensureDirPath('Users/Docente/Proyecto/Textos');
    this.ensureDirPath('Users/Docente/Desktop');

    this.seedFile('Users/Docente/Proyecto/Documentos/resumen.txt', 'Resumen de comandos CMD para UD3');
    this.seedFile('Users/Docente/Proyecto/Documentos/UD3_Gestion_Archivos.pdf', '%PDF-1.7 UD3 Windows CMD');
    this.seedFile('Users/Docente/Proyecto/Origen/Docs/tema3.txt', 'Temario de almacenamiento y archivos en Windows');
    this.seedFile('Users/Docente/Proyecto/Origen/Scripts/inicio.bat', '@echo off\necho Iniciando entorno UD3...');
    this.seedFile('Users/Docente/Proyecto/plantilla.txt', 'Plantilla oficial de entrega UD3');
    this.seedFile('Users/Docente/Proyecto/alumnos.txt', 'Marc Ramos\nAlba Martínez\nLaura Pérez\nCarlos Gómez');
    this.seedFile(
      'Users/Docente/Proyecto/registro.log',
      [
        '[2026-12-15 09:00:01] INFO Consola iniciada',
        '[2026-12-15 09:14:02] ERROR Fallo de autenticación en puerto 22',
        '[2026-12-15 09:20:43] ERROR Disco secundario no montado',
      ].join('\n')
    );
    this.seedFile('Users/Docente/Proyecto/bloqueado.txt', 'Archivo protegido con +r y +h', '-r--r--r--', {
      r: true,
      h: true,
      s: false,
      a: true,
    });
    this.seedFile('Users/Docente/Proyecto/notas.txt', 'Recordatorio: revisar permisos y atributos con attrib');
    this.seedFile('Users/Docente/Desktop/leeme.txt', 'Carpeta del Escritorio del docente.');
  }

  private getChild(dir: VfsNode, name: string): VfsNode | undefined {
    if (!dir.children) return undefined;
    if (this.os === 'linux') return dir.children[name];
    const target = name.toLowerCase();
    const key = Object.keys(dir.children).find((k) => k.toLowerCase() === target);
    return key ? dir.children[key] : undefined;
  }

  private deleteChild(dir: VfsNode, name: string): void {
    if (!dir.children) return;
    if (this.os === 'linux') {
      delete dir.children[name];
      return;
    }
    const target = name.toLowerCase();
    const key = Object.keys(dir.children).find((k) => k.toLowerCase() === target);
    if (key) delete dir.children[key];
  }

  private resolvePathParts(rawPath: string): string[] {
    if (this.os === 'linux') {
      let path = rawPath.trim();
      if (path === '~' || path.startsWith('~/')) {
        path = '/home/usuario' + path.slice(1);
      }
      const baseParts = path.startsWith('/') ? [] : this.cwd.split('/').filter(Boolean);
      const rawParts = path.split('/').filter(Boolean);
      const stack = [...baseParts];
      for (const p of rawParts) {
        if (p === '.') continue;
        if (p === '..') {
          if (stack.length > 0) stack.pop();
        } else {
          stack.push(p);
        }
      }
      return stack;
    }

    // Windows
    let path = rawPath.trim().replace(/\//g, '\\');
    const isAbsDrive = /^[a-zA-Z]:/.test(path);
    let baseParts: string[];
    if (isAbsDrive) {
      path = path.replace(/^[a-zA-Z]:/, '');
      baseParts = [];
    } else if (path.startsWith('\\')) {
      baseParts = [];
    } else {
      const cwdNoDrive = this.cwd.replace(/^[a-zA-Z]:/, '');
      baseParts = cwdNoDrive.split('\\').filter(Boolean);
    }

    const rawParts = path.split('\\').filter(Boolean);
    const stack = [...baseParts];
    for (const p of rawParts) {
      if (p === '.') continue;
      if (p === '..') {
        if (stack.length > 0) stack.pop();
      } else {
        stack.push(p);
      }
    }
    return stack;
  }

  private formatAbsPath(parts: string[]): string {
    if (this.os === 'linux') {
      return '/' + parts.join('/');
    }
    return parts.length === 0 ? 'C:\\' : 'C:\\' + parts.join('\\');
  }

  private getNode(rawPath: string, followFinalSymlink = true): { node: VfsNode | null; absPath: string; parts: string[] } {
    const parts = this.resolvePathParts(rawPath);
    if (this.os === 'linux' && parts.join('/') === 'proc/mdstat') {
      return {
        node: this.makeFile('mdstat', this.renderMdstat(), '-r--r--r--'),
        absPath: '/proc/mdstat',
        parts,
      };
    }

    let cur: VfsNode = this.root;
    const canonicalParts: string[] = [];

    for (let idx = 0; idx < parts.length; idx++) {
      const p = parts[idx];
      const next = this.getChild(cur, p);
      if (!next) {
        return { node: null, absPath: this.formatAbsPath(parts), parts };
      }
      canonicalParts.push(next.name);
      if (next.type === 'symlink' && next.target && (idx < parts.length - 1 || followFinalSymlink)) {
        const targetRes = this.getNodeFromBase(canonicalParts.slice(0, -1), next.target);
        if (!targetRes.node) {
          return { node: null, absPath: this.formatAbsPath(canonicalParts), parts: canonicalParts };
        }
        cur = targetRes.node;
      } else {
        cur = next;
      }
    }

    return { node: cur, absPath: this.formatAbsPath(canonicalParts), parts: canonicalParts };
  }

  private getNodeFromBase(baseParts: string[], targetPath: string): { node: VfsNode | null } {
    const stack = targetPath.startsWith('/') ? [] : [...baseParts];
    for (const p of targetPath.split('/').filter(Boolean)) {
      if (p === '.') continue;
      if (p === '..') {
        if (stack.length > 0) stack.pop();
      } else {
        stack.push(p);
      }
    }
    let cur: VfsNode = this.root;
    for (const p of stack) {
      const next = this.getChild(cur, p);
      if (!next) return { node: null };
      cur = next;
    }
    return { node: cur };
  }

  private getParentAndName(rawPath: string): { parent: VfsNode | null; name: string; absPath: string; parentPath: string } {
    const parts = this.resolvePathParts(rawPath);
    if (parts.length === 0) {
      return { parent: null, name: '', absPath: this.formatAbsPath([]), parentPath: this.formatAbsPath([]) };
    }
    const name = parts[parts.length - 1];
    const parentParts = parts.slice(0, -1);
    let cur: VfsNode = this.root;
    const canonParent: string[] = [];
    for (const p of parentParts) {
      const next = this.getChild(cur, p);
      if (!next || next.type !== 'dir') {
        return {
          parent: null,
          name,
          absPath: this.formatAbsPath(parts),
          parentPath: this.formatAbsPath(parentParts),
        };
      }
      canonParent.push(next.name);
      cur = next;
    }
    return {
      parent: cur,
      name,
      absPath: this.formatAbsPath([...canonParent, name]),
      parentPath: this.formatAbsPath(canonParent),
    };
  }

  private cloneNode(node: VfsNode, newName?: string, preserveMeta = false): VfsNode {
    const copy: VfsNode = {
      name: newName || node.name,
      type: node.type,
      content: node.content,
      perms: preserveMeta ? node.perms : node.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--',
      attrs: { ...node.attrs },
      target: node.target,
      inode: this.allocInode(),
      mtime: preserveMeta ? node.mtime : nowStamp(this.os),
    };
    if (node.children) {
      copy.children = {};
      for (const [k, child] of Object.entries(node.children)) {
        copy.children[k] = this.cloneNode(child, k, preserveMeta);
      }
    }
    return copy;
  }

  private expandGlobArg(arg: string): string[] {
    if (!/[*?[\]]/.test(arg)) return [arg];
    const sep = this.os === 'linux' ? '/' : '\\';
    const normalized = this.os === 'windows' ? arg.replace(/\//g, '\\') : arg;
    const lastSep = normalized.lastIndexOf(sep);
    const dirPart = lastSep === -1 ? (this.os === 'linux' ? '.' : '.') : normalized.slice(0, lastSep) || sep;
    const filePattern = lastSep === -1 ? normalized : normalized.slice(lastSep + 1);
    if (!/[*?[\]]/.test(filePattern)) return [arg];

    const dirRes = this.getNode(dirPart);
    if (!dirRes.node || dirRes.node.type !== 'dir' || !dirRes.node.children) return [arg];

    const rx = globToRegex(filePattern, this.os === 'windows');
    const matches = Object.values(dirRes.node.children)
      .filter((child) => {
        if (this.os === 'linux' && child.name.startsWith('.') && !filePattern.startsWith('.')) {
          return false;
        }
        return rx.test(child.name);
      })
      .map((child) => {
        if (lastSep === -1) return child.name;
        const prefix = dirPart === sep ? sep : dirPart + sep;
        return prefix + child.name;
      })
      .sort();

    return matches.length > 0 ? matches : [arg];
  }

  private splitChainedCommands(input: string): { cmd: string; op: '&&' | ';' | '&' | null }[] {
    const res: { cmd: string; op: '&&' | ';' | '&' | null }[] = [];
    let cur = '';
    let quote: '"' | "'" | null = null;
    let i = 0;

    while (i < input.length) {
      const ch = input[i];
      if ((ch === '"' || ch === "'") && (!quote || quote === ch)) {
        quote = quote === ch ? null : ch;
        cur += ch;
        i++;
        continue;
      }

      if (!quote) {
        if (input.slice(i, i + 2) === '&&') {
          res.push({ cmd: cur.trim(), op: '&&' });
          cur = '';
          i += 2;
          continue;
        }
        if (ch === ';' && this.os === 'linux') {
          res.push({ cmd: cur.trim(), op: ';' });
          cur = '';
          i++;
          continue;
        }
        if (ch === '&') {
          const prev = i > 0 ? input[i - 1] : '';
          const next = i + 1 < input.length ? input[i + 1] : '';
          const isRedir = prev === '>' || next === '>';
          if (!isRedir && this.os === 'windows') {
            res.push({ cmd: cur.trim(), op: '&' });
            cur = '';
            i++;
            continue;
          }
        }
      }

      cur += ch;
      i++;
    }

    if (cur.trim() || res.length === 0) {
      res.push({ cmd: cur.trim(), op: null });
    }
    return res;
  }

  private splitPipeline(segment: string): string[] {
    const stages: string[] = [];
    let cur = '';
    let quote: '"' | "'" | null = null;
    for (let i = 0; i < segment.length; i++) {
      const ch = segment[i];
      if ((ch === '"' || ch === "'") && (!quote || quote === ch)) {
        quote = quote === ch ? null : ch;
        cur += ch;
      } else if (!quote && ch === '|') {
        stages.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) stages.push(cur.trim());
    return stages;
  }

  private tokenizeStage(stage: string): {
    tokens: ParsedToken[];
    stdoutFile?: string;
    stdoutAppend: boolean;
    stdinFile?: string;
    suppressStderr: boolean;
    stderrFile?: string;
  } {
    const rawTokens: ParsedToken[] = [];
    let i = 0;
    while (i < stage.length) {
      while (i < stage.length && /\s/.test(stage[i])) i++;
      if (i >= stage.length) break;

      // Redirection operators
      if (stage.slice(i, i + 2) === '2>') {
        rawTokens.push({ value: '2>', quoted: false });
        i += 2;
        continue;
      }
      if (stage.slice(i, i + 2) === '>>') {
        rawTokens.push({ value: '>>', quoted: false });
        i += 2;
        continue;
      }
      if (stage[i] === '>' || stage[i] === '<') {
        rawTokens.push({ value: stage[i], quoted: false });
        i++;
        continue;
      }

      let val = '';
      let hadQuote = false;
      while (i < stage.length && !/\s/.test(stage[i])) {
        const ch = stage[i];
        if (ch === '"' || ch === "'") {
          hadQuote = true;
          const q = ch;
          i++;
          while (i < stage.length && stage[i] !== q) {
            val += stage[i++];
          }
          if (i < stage.length && stage[i] === q) i++;
        } else if (ch === '>' || ch === '<' || stage.slice(i, i + 2) === '2>') {
          break;
        } else {
          val += ch;
          i++;
        }
      }
      if (val !== '' || hadQuote) {
        rawTokens.push({ value: val, quoted: hadQuote });
      }
    }

    const tokens: ParsedToken[] = [];
    let stdoutFile: string | undefined;
    let stdoutAppend = false;
    let stdinFile: string | undefined;
    let suppressStderr = false;
    let stderrFile: string | undefined;

    for (let idx = 0; idx < rawTokens.length; idx++) {
      const t = rawTokens[idx];
      if (!t.quoted && (t.value === '>' || t.value === '>>')) {
        const next = rawTokens[idx + 1];
        if (next) {
          stdoutFile = next.value;
          stdoutAppend = t.value === '>>';
          idx++;
        }
      } else if (!t.quoted && t.value === '<') {
        const next = rawTokens[idx + 1];
        if (next) {
          stdinFile = next.value;
          idx++;
        }
      } else if (!t.quoted && t.value === '2>') {
        const next = rawTokens[idx + 1];
        if (next) {
          if (next.value === '/dev/null' || next.value === 'nul') {
            suppressStderr = true;
          } else {
            stderrFile = next.value;
          }
          idx++;
        }
      } else {
        tokens.push(t);
      }
    }

    return { tokens, stdoutFile, stdoutAppend, stdinFile, suppressStderr, stderrFile };
  }

  public execute(rawCommand: string): ShellOutput {
    const trimmed = rawCommand.trim();
    if (!trimmed) return { lines: [] };

    const chained = this.splitChainedCommands(trimmed);
    const outLines: ShellLine[] = [];
    let lastExit = 0;

    for (let i = 0; i < chained.length; i++) {
      const item = chained[i];
      if (!item.cmd) continue;

      const stages = this.splitPipeline(item.cmd);
      let pipeData: string | undefined = undefined;
      let stageExit = 0;
      let clearRequested = false;

      for (let sIdx = 0; sIdx < stages.length; sIdx++) {
        const parsed = this.tokenizeStage(stages[sIdx]);
        if (parsed.tokens.length === 0) continue;

        let stageStdin = pipeData;
        if (parsed.stdinFile && stageStdin === undefined) {
          const fRes = this.getNode(parsed.stdinFile);
          if (!fRes.node || fRes.node.type !== 'file') {
            outLines.push({
              type: 'error',
              content:
                this.os === 'linux'
                  ? `bash: ${parsed.stdinFile}: No existe el archivo o el directorio`
                  : `El sistema no puede encontrar el archivo especificado: ${parsed.stdinFile}`,
            });
            stageExit = 1;
            break;
          }
          stageStdin = fRes.node.content || '';
        }

        const result = this.runSingleCommand(parsed.tokens, stageStdin);
        stageExit = result.exitCode;
        if (result.clear) {
          clearRequested = true;
        }

        if (result.stderr.length > 0 && !parsed.suppressStderr) {
          if (parsed.stderrFile) {
            this.writeTextFile(parsed.stderrFile, result.stderr.join('\n'), false);
          } else {
            result.stderr.forEach((e) => outLines.push({ type: 'error', content: e }));
          }
        }

        if (parsed.stdoutFile) {
          this.writeTextFile(parsed.stdoutFile, result.stdout, parsed.stdoutAppend);
          pipeData = '';
        } else {
          pipeData = result.stdout;
        }
      }

      if (clearRequested) {
        return { lines: [], clear: true };
      }

      if (pipeData) {
        outLines.push({ type: 'output', content: pipeData });
      }

      lastExit = stageExit;
      if (item.op === '&&' && lastExit !== 0) {
        break;
      }
    }

    return { lines: outLines };
  }

  private writeTextFile(rawPath: string, text: string, append: boolean): boolean {
    if (this.os === 'windows' && rawPath.toLowerCase() === 'nul') return true;
    if (this.os === 'linux' && rawPath === '/dev/null') return true;

    const { parent, name } = this.getParentAndName(rawPath);
    if (!parent || parent.type !== 'dir' || !name) return false;
    parent.children = parent.children || {};
    const existing = this.getChild(parent, name);
    if (existing && existing.type === 'file') {
      if (this.os === 'windows' && existing.attrs.r) return false;
      existing.content = append ? (existing.content ? existing.content + '\n' + text : text) : text;
      existing.mtime = nowStamp(this.os);
      return true;
    }
    if (existing && existing.type === 'dir') return false;
    parent.children[name] = this.makeFile(name, text, '-rw-r--r--');
    return true;
  }

  private runSingleCommand(rawTokens: ParsedToken[], stdin?: string): StageResult {
    let tokens = [...rawTokens];
    if (this.os === 'linux' && tokens[0]?.value === 'sudo') {
      tokens = tokens.slice(1);
      if (tokens.length === 0) {
        return { stdout: '', stderr: ['usage: sudo <comando>'], exitCode: 1 };
      }
    }

    const rawCmd = tokens[0].value;
    const cmd = this.os === 'windows' ? rawCmd.toLowerCase() : rawCmd;
    const args = tokens.slice(1);

    if (this.os === 'linux') {
      return this.runLinuxCommand(cmd, args, stdin);
    }
    return this.runWindowsCommand(cmd, args, stdin);
  }

  // =========================================================================
  // LINUX COMMANDS (UD3)
  // =========================================================================

  private runLinuxCommand(cmd: string, rawArgs: ParsedToken[], stdin?: string): StageResult {
    const ok = (stdout = ''): StageResult => ({ stdout, stderr: [], exitCode: 0 });
    const err = (msg: string, exitCode = 1): StageResult => ({ stdout: '', stderr: [msg], exitCode });

    const noGlobCmds = new Set(['grep', 'find', 'echo', 'mkdir', 'touch', 'chmod', 'ln']);
    const args: string[] = [];
    for (const t of rawArgs) {
      if (t.quoted || noGlobCmds.has(cmd) || t.value.startsWith('-')) {
        args.push(t.value);
      } else {
        args.push(...this.expandGlobArg(t.value));
      }
    }

    switch (cmd) {
      case 'clear':
        return { stdout: '', stderr: [], exitCode: 0, clear: true };

      case 'pwd':
        return ok(this.cwd);

      case 'whoami':
        return ok('docente');

      case 'id':
        return ok('uid=1000(docente) gid=1000(docente) grupos=1000(docente),4(adm),27(sudo)');

      case 'uname':
        return ok(
          args.includes('-a')
            ? 'Linux ies-benigaslo 6.8.0-45-generic #45-Ubuntu SMP x86_64 GNU/Linux'
            : 'Linux'
        );

      case 'date':
        return ok(new Date().toString());

      case 'help':
        return ok(
          [
            'LABORATORIO LIBRE DOCENTE - GNU BASH (VFS en memoria)',
            'Archivos/Dirs: pwd, cd, ls (-l,-a,-la,-S,-r,-h), tree, mkdir (-p), rmdir, touch, cp (-r,-p), mv, rm (-r,-f), ln (-s), chmod',
            'Texto/Filtros: cat, head (-n), tail (-n), echo, grep (-i,-v,-n,-c), wc (-l,-w,-c), sort (-r,-n,-u), cut (-d,-f), find (-name,-type,-size)',
            'Sistema/RAID : tar (-cvf,-tvf,-xvf), df (-h), du (-sh), lsblk, mount (-t), umount, mkfs, fsck, mdadm, clear',
            'Operadores   : tuberías (|), redirecciones (>, >>, <, 2>/dev/null), encadenamiento (&&, ;) y comodines (*, ?, [])',
          ].join('\n')
        );

      case 'man':
        if (!args[0]) return err('¿Qué página de manual desea ver?');
        return ok(`MANUAL RÁPIDO UD3 (${args[0]}): Usa "${args[0]} --help" o "help" para ver sintaxis soportada.`);

      case 'cd': {
        const target = args[0] || '~';
        const res = this.getNode(target);
        if (!res.node) return err(`bash: cd: ${args[0]}: No existe el archivo o el directorio`);
        if (res.node.type !== 'dir') return err(`bash: cd: ${args[0]}: No es un directorio`);
        this.cwd = res.absPath;
        return ok('');
      }

      case 'echo': {
        const noNl = args[0] === '-n';
        const rest = noNl ? args.slice(1) : args;
        return ok(rest.join(' '));
      }

      case 'touch': {
        if (args.length === 0) return err('touch: falta un operando de archivo');
        for (const a of args) {
          if (a.startsWith('-')) continue;
          const existing = this.getNode(a, false);
          if (existing.node) {
            existing.node.mtime = nowStamp('linux');
          } else {
            const { parent, name } = this.getParentAndName(a);
            if (!parent || parent.type !== 'dir') {
              return err(`touch: no se puede efectuar 'touch' sobre '${a}': No existe el archivo o el directorio`);
            }
            parent.children = parent.children || {};
            parent.children[name] = this.makeFile(name, '', '-rw-r--r--');
          }
        }
        return ok('');
      }

      case 'mkdir': {
        const recursive = args.some((a) => a === '-p' || a === '--parents');
        const targets = args.filter((a) => !a.startsWith('-'));
        if (targets.length === 0) return err('mkdir: falta un operando');
        for (const t of targets) {
          if (recursive) {
            const parts = this.resolvePathParts(t);
            let cur = this.root;
            for (const p of parts) {
              cur.children = cur.children || {};
              const child = this.getChild(cur, p);
              if (!child) {
                cur.children[p] = this.makeDir(p, 'drwxr-xr-x');
                cur = cur.children[p];
              } else if (child.type === 'dir') {
                cur = child;
              } else {
                return err(`mkdir: no se puede crear el directorio «${t}»: El archivo ya existe`);
              }
            }
          } else {
            const { parent, name } = this.getParentAndName(t);
            if (!parent || parent.type !== 'dir') {
              return err(`mkdir: no se puede crear el directorio «${t}»: No existe el archivo o el directorio`);
            }
            if (this.getChild(parent, name)) {
              return err(`mkdir: no se puede crear el directorio «${t}»: El archivo ya existe`);
            }
            parent.children = parent.children || {};
            parent.children[name] = this.makeDir(name, 'drwxr-xr-x');
          }
        }
        return ok('');
      }

      case 'rmdir': {
        const targets = args.filter((a) => !a.startsWith('-'));
        if (targets.length === 0) return err('rmdir: falta un operando');
        for (const t of targets) {
          const { parent, name } = this.getParentAndName(t);
          const node = parent ? this.getChild(parent, name) : undefined;
          if (!parent || !node) return err(`rmdir: fallo al borrar '${t}': No existe el archivo o el directorio`);
          if (node.type !== 'dir') return err(`rmdir: fallo al borrar '${t}': No es un directorio`);
          if (node.children && Object.keys(node.children).length > 0) {
            return err(`rmdir: fallo al borrar '${t}': El directorio no está vacío`);
          }
          this.deleteChild(parent, name);
        }
        return ok('');
      }

      case 'ls': {
        let longFmt = false;
        let showAll = false;
        let sortSize = false;
        let reverse = false;
        let human = false;
        const paths: string[] = [];

        for (const a of args) {
          if (a.startsWith('-') && a.length > 1) {
            if (a.includes('l')) longFmt = true;
            if (a.includes('a')) showAll = true;
            if (a.includes('S')) sortSize = true;
            if (a.includes('r')) reverse = true;
            if (a.includes('h')) human = true;
          } else {
            paths.push(a);
          }
        }

        const targets = paths.length > 0 ? paths : ['.'];
        const blocks: string[] = [];

        for (const t of targets) {
          const res = this.getNode(t, t.endsWith('/'));
          if (!res.node) return err(`ls: no se puede acceder a '${t}': No existe el archivo o el directorio`);

          if (res.node.type !== 'dir') {
            blocks.push(longFmt ? this.formatLinuxLongLine(res.node, human) : res.node.name);
            continue;
          }

          let entries = Object.values(res.node.children || {}).filter(
            (ch) => showAll || !ch.name.startsWith('.')
          );

          if (sortSize) {
            entries.sort((a, b) => this.nodeByteSize(b) - this.nodeByteSize(a));
          } else {
            entries.sort((a, b) => a.name.localeCompare(b.name));
          }
          if (reverse) entries.reverse();

          if (!longFmt) {
            const names = showAll ? ['.', '..', ...entries.map((e) => e.name)] : entries.map((e) => e.name);
            if (targets.length > 1) blocks.push(`${t}:`);
            blocks.push(names.join('  '));
          } else {
            const lines: string[] = [];
            if (targets.length > 1) lines.push(`${t}:`);
            lines.push(`total ${entries.length * 4 + (showAll ? 8 : 0)}`);
            if (showAll) {
              lines.push(`drwxr-xr-x 4 docente docente ${human ? '4.0K' : '4096'} ${res.node.mtime} .`);
              lines.push(`drwxr-xr-x 4 root    root    ${human ? '4.0K' : '4096'} ${res.node.mtime} ..`);
            }
            entries.forEach((e) => lines.push(this.formatLinuxLongLine(e, human)));
            blocks.push(lines.join('\n'));
          }
        }

        return ok(blocks.join('\n'));
      }

      case 'tree': {
        const target = args.find((a) => !a.startsWith('-')) || '.';
        const res = this.getNode(target);
        if (!res.node) return err(`${target} [error opening dir]`);
        const lines: string[] = [target];
        let dirs = 0;
        let files = 0;
        const walk = (node: VfsNode, prefix: string) => {
          if (!node.children) return;
          const children = Object.values(node.children).sort((a, b) => a.name.localeCompare(b.name));
          children.forEach((ch, idx) => {
            const last = idx === children.length - 1;
            const branch = last ? '└── ' : '├── ';
            const suffix = ch.type === 'symlink' && ch.target ? ` -> ${ch.target}` : '';
            lines.push(`${prefix}${branch}${ch.name}${suffix}`);
            if (ch.type === 'dir') {
              dirs++;
              walk(ch, prefix + (last ? '    ' : '│   '));
            } else {
              files++;
            }
          });
        };
        if (res.node.type === 'dir') walk(res.node, '');
        lines.push(`\n${dirs} directories, ${files} files`);
        return ok(lines.join('\n'));
      }

      case 'cp': {
        const recursive = args.some((a) => a === '-r' || a === '-R' || a === '-a' || a === '-rp' || a === '-pr');
        const preserve = args.some((a) => a.includes('p'));
        const paths = args.filter((a) => !a.startsWith('-'));
        if (paths.length < 2) return err('cp: falta un archivo de destino');

        const destPath = paths[paths.length - 1];
        const sources = paths.slice(0, -1);
        const destRes = this.getNode(destPath);

        for (const s of sources) {
          const srcRes = this.getNode(s);
          if (!srcRes.node) return err(`cp: no se puede efectuar ` + `'stat' sobre '${s}': No existe el archivo o el directorio`);
          if (srcRes.node.type === 'dir' && !recursive) {
            return err(`cp: -r no especificado; omitiendo el directorio '${s}'`);
          }

          if (destRes.node && destRes.node.type === 'dir') {
            destRes.node.children = destRes.node.children || {};
            destRes.node.children[srcRes.node.name] = this.cloneNode(srcRes.node, srcRes.node.name, preserve);
          } else {
            const { parent, name } = this.getParentAndName(destPath);
            if (!parent || parent.type !== 'dir') {
              return err(`cp: no se puede crear el archivo regular '${destPath}': No existe el archivo o el directorio`);
            }
            parent.children = parent.children || {};
            parent.children[name] = this.cloneNode(srcRes.node, name, preserve);
          }
        }
        return ok('');
      }

      case 'mv': {
        const paths = args.filter((a) => !a.startsWith('-'));
        if (paths.length < 2) return err('mv: falta el operando de archivo destino');
        const destPath = paths[paths.length - 1];
        const sources = paths.slice(0, -1);
        const destRes = this.getNode(destPath);

        for (const s of sources) {
          const { parent: srcParent, name: srcName } = this.getParentAndName(s);
          const srcNode = srcParent ? this.getChild(srcParent, srcName) : undefined;
          if (!srcParent || !srcNode) {
            return err(`mv: no se puede efectuar 'stat' sobre '${s}': No existe el archivo o el directorio`);
          }

          if (destRes.node && destRes.node.type === 'dir') {
            destRes.node.children = destRes.node.children || {};
            srcNode.name = srcName;
            destRes.node.children[srcName] = srcNode;
            this.deleteChild(srcParent, srcName);
          } else {
            const { parent: destParent, name: destName } = this.getParentAndName(destPath);
            if (!destParent || destParent.type !== 'dir') {
              return err(`mv: no se puede mover '${s}' a '${destPath}': No existe el archivo o el directorio`);
            }
            destParent.children = destParent.children || {};
            srcNode.name = destName;
            destParent.children[destName] = srcNode;
            this.deleteChild(srcParent, srcName);
          }
        }
        return ok('');
      }

      case 'rm': {
        let recursive = false;
        let force = false;
        const targets: string[] = [];
        for (const a of args) {
          if (a.startsWith('-')) {
            if (a.includes('r') || a.includes('R')) recursive = true;
            if (a.includes('f')) force = true;
          } else {
            targets.push(a);
          }
        }
        if (targets.length === 0) return err('rm: falta un operando');
        for (const t of targets) {
          const { parent, name } = this.getParentAndName(t);
          const node = parent ? this.getChild(parent, name) : undefined;
          if (!parent || !node) {
            if (force) continue;
            return err(`rm: no se puede borrar '${t}': No existe el archivo o el directorio`);
          }
          if (node.type === 'dir' && !recursive) {
            return err(`rm: no se puede borrar '${t}': Es un directorio`);
          }
          this.deleteChild(parent, name);
        }
        return ok('');
      }

      case 'ln': {
        const symbolic = args.includes('-s');
        const paths = args.filter((a) => !a.startsWith('-'));
        if (paths.length < 2) return err('ln: falta el operando de destino');
        const [targetPath, linkPath] = paths;
        const { parent, name } = this.getParentAndName(linkPath);
        if (!parent || parent.type !== 'dir') {
          return err(`ln: fallo al crear el enlace '${linkPath}': No existe el directorio`);
        }
        parent.children = parent.children || {};
        if (symbolic) {
          parent.children[name] = this.makeSymlink(name, targetPath);
          return ok('');
        }
        const targetRes = this.getNode(targetPath);
        if (!targetRes.node) return err(`ln: fallo al acceder a '${targetPath}': No existe el archivo o el directorio`);
        if (targetRes.node.type === 'dir') return err(`ln: '${targetPath}': no se permite un enlace duro para un directorio`);
        const hardNode: VfsNode = {
          ...targetRes.node,
          name,
          attrs: { ...targetRes.node.attrs },
        };
        parent.children[name] = hardNode;
        return ok('');
      }

      case 'chmod': {
        const clean = args.filter((a) => a !== '-R' && a !== '-v');
        if (clean.length < 2) return err('chmod: falta un operando');
        const mode = clean[0];
        const targets = clean.slice(1);
        for (const t of targets) {
          const res = this.getNode(t, false);
          if (!res.node) return err(`chmod: no se puede acceder a '${t}': No existe el archivo o el directorio`);
          const updatedPerms = this.applyChmod(res.node.perms, mode);
          if (!updatedPerms) return err(`chmod: modo inválido: '${mode}'`);
          res.node.perms = updatedPerms;
        }
        return ok('');
      }

      case 'cat':
      case 'more':
      case 'less': {
        const files = args.filter((a) => !a.startsWith('-'));
        if (files.length === 0) return ok(stdin ?? '');
        const outputs: string[] = [];
        for (const f of files) {
          const res = this.getNode(f);
          if (!res.node) return err(`${cmd}: ${f}: No existe el archivo o el directorio`);
          if (res.node.type === 'dir') return err(`${cmd}: ${f}: Es un directorio`);
          outputs.push(res.node.content || '');
        }
        return ok(outputs.join('\n'));
      }

      case 'head':
      case 'tail': {
        let count = 10;
        const files: string[] = [];
        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if (a === '-n' && args[i + 1]) {
            count = Math.max(0, parseInt(args[++i], 10) || 10);
          } else if (/^-n\d+$/.test(a)) {
            count = Math.max(0, parseInt(a.slice(2), 10) || 10);
          } else if (/^-\d+$/.test(a)) {
            count = Math.max(0, parseInt(a.slice(1), 10) || 10);
          } else if (!a.startsWith('-')) {
            files.push(a);
          }
        }
        let text = stdin ?? '';
        if (files.length > 0) {
          const res = this.getNode(files[0]);
          if (!res.node) return err(`${cmd}: no se puede abrir '${files[0]}' para lectura: No existe el archivo`);
          text = res.node.content || '';
        }
        const lines = text === '' ? [] : text.split('\n');
        const sliced = cmd === 'head' ? lines.slice(0, count) : lines.slice(-count);
        return ok(sliced.join('\n'));
      }

      case 'grep': {
        let ignoreCase = false;
        let invert = false;
        let showNum = false;
        let countOnly = false;
        const pos: string[] = [];
        for (const a of args) {
          if (a.startsWith('-') && a.length > 1) {
            if (a.includes('i')) ignoreCase = true;
            if (a.includes('v')) invert = true;
            if (a.includes('n')) showNum = true;
            if (a.includes('c')) countOnly = true;
          } else {
            pos.push(a);
          }
        }
        if (pos.length === 0) return err('grep: falta el patrón de búsqueda');
        const pattern = pos[0];
        const files = pos.slice(1);

        let rx: RegExp;
        try {
          rx = new RegExp(pattern, ignoreCase ? 'i' : '');
        } catch {
          return err(`grep: expresión regular inválida: ${pattern}`);
        }

        const filterText = (txt: string, prefix?: string): string[] => {
          const resLines: string[] = [];
          const all = txt === '' ? [] : txt.split('\n');
          let count = 0;
          all.forEach((line, idx) => {
            const matched = rx.test(line);
            const keep = invert ? !matched : matched;
            if (keep) {
              count++;
              if (!countOnly) {
                const p = prefix ? `${prefix}:` : '';
                const n = showNum ? `${idx + 1}:` : '';
                resLines.push(`${p}${n}${line}`);
              }
            }
          });
          if (countOnly) {
            return [prefix ? `${prefix}:${count}` : String(count)];
          }
          return resLines;
        };

        if (files.length === 0) {
          return ok(filterText(stdin ?? '').join('\n'));
        }
        const out: string[] = [];
        for (const f of files) {
          const res = this.getNode(f);
          if (!res.node) return err(`grep: ${f}: No existe el archivo o el directorio`);
          if (res.node.type === 'dir') continue;
          out.push(...filterText(res.node.content || '', files.length > 1 ? f : undefined));
        }
        return ok(out.join('\n'));
      }

      case 'wc': {
        const onlyL = args.some((a) => a.startsWith('-') && a.includes('l'));
        const onlyW = args.some((a) => a.startsWith('-') && a.includes('w'));
        const onlyC = args.some((a) => a.startsWith('-') && a.includes('c'));
        const files = args.filter((a) => !a.startsWith('-'));

        const formatStats = (txt: string, label?: string) => {
          const linesCount = txt === '' ? 0 : txt.split('\n').length;
          const wordsCount = txt.trim() === '' ? 0 : txt.trim().split(/\s+/).length;
          const bytesCount = txt.length;
          let stats = '';
          if (onlyL && !onlyW && !onlyC) stats = String(linesCount);
          else if (onlyW && !onlyL && !onlyC) stats = String(wordsCount);
          else if (onlyC && !onlyL && !onlyW) stats = String(bytesCount);
          else stats = `${linesCount} ${wordsCount} ${bytesCount}`;
          return label ? `${stats} ${label}` : stats;
        };

        if (files.length === 0) {
          return ok(formatStats(stdin ?? ''));
        }
        const out: string[] = [];
        for (const f of files) {
          const res = this.getNode(f);
          if (!res.node) return err(`wc: ${f}: No existe el archivo o el directorio`);
          out.push(formatStats(res.node.content || '', f));
        }
        return ok(out.join('\n'));
      }

      case 'sort': {
        const rev = args.some((a) => a.startsWith('-') && a.includes('r'));
        const num = args.some((a) => a.startsWith('-') && a.includes('n'));
        const uniq = args.some((a) => a.startsWith('-') && a.includes('u'));
        const files = args.filter((a) => !a.startsWith('-'));
        let txt = stdin ?? '';
        if (files.length > 0) {
          const res = this.getNode(files[0]);
          if (!res.node) return err(`sort: no se puede leer: ${files[0]}: No existe el archivo`);
          txt = res.node.content || '';
        }
        let lines = txt === '' ? [] : txt.split('\n');
        if (uniq) lines = Array.from(new Set(lines));
        lines.sort((a, b) => (num ? parseFloat(a) - parseFloat(b) : a.localeCompare(b, 'es')));
        if (rev) lines.reverse();
        return ok(lines.join('\n'));
      }

      case 'cut': {
        let delimiter = '\t';
        let fieldSpec = '1';
        const files: string[] = [];
        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if (a === '-d' && args[i + 1]) {
            delimiter = args[++i];
          } else if (a.startsWith('-d') && a.length > 2) {
            delimiter = a.slice(2);
          } else if (a === '-f' && args[i + 1]) {
            fieldSpec = args[++i];
          } else if (a.startsWith('-f') && a.length > 2) {
            fieldSpec = a.slice(2);
          } else if (!a.startsWith('-')) {
            files.push(a);
          }
        }
        const fieldIdx = Math.max(1, parseInt(fieldSpec.split(',')[0], 10) || 1) - 1;
        let txt = stdin ?? '';
        if (files.length > 0) {
          const res = this.getNode(files[0]);
          if (!res.node) return err(`cut: ${files[0]}: No existe el archivo o el directorio`);
          txt = res.node.content || '';
        }
        const out = (txt === '' ? [] : txt.split('\n')).map((line) => {
          const cols = line.split(delimiter);
          return cols[fieldIdx] !== undefined ? cols[fieldIdx] : line;
        });
        return ok(out.join('\n'));
      }

      case 'find': {
        const startPath = args[0] && !args[0].startsWith('-') ? args[0] : '.';
        const res = this.getNode(startPath);
        if (!res.node) return err(`find: '${startPath}': No existe el archivo o el directorio`);

        let namePat: RegExp | null = null;
        let typeFilter: string | null = null;
        let minSize = -1;
        let maxSize = Infinity;

        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if ((a === '-name' || a === '-iname') && args[i + 1]) {
            namePat = globToRegex(args[++i], a === '-iname');
          } else if (a === '-type' && args[i + 1]) {
            typeFilter = args[++i];
          } else if (a === '-size' && args[i + 1]) {
            const spec = args[++i];
            const mult = spec.endsWith('k') || spec.endsWith('K') ? 1024 : spec.endsWith('M') ? 1048576 : 1;
            const n = parseInt(spec.replace(/[^\d]/g, ''), 10) || 0;
            if (spec.startsWith('+')) minSize = n * mult;
            else if (spec.startsWith('-')) maxSize = n * mult;
          }
        }

        const results: string[] = [];
        const walk = (node: VfsNode, curPath: string) => {
          const matchesName = !namePat || namePat.test(node.name);
          const matchesType =
            !typeFilter ||
            (typeFilter === 'f' && node.type === 'file') ||
            (typeFilter === 'd' && node.type === 'dir') ||
            (typeFilter === 'l' && node.type === 'symlink');
          const bytes = this.nodeByteSize(node);
          const matchesSize = bytes >= minSize && bytes <= maxSize;

          if (matchesName && matchesType && matchesSize) {
            results.push(curPath);
          }
          if (node.type === 'dir' && node.children) {
            Object.values(node.children)
              .sort((a, b) => a.name.localeCompare(b.name))
              .forEach((ch) => {
                const nextPath = curPath === '/' ? '/' + ch.name : curPath.replace(/\/$/, '') + '/' + ch.name;
                walk(ch, nextPath);
              });
          }
        };

        walk(res.node, startPath);
        return ok(results.join('\n'));
      }

      case 'tar': {
        const flags = args.find((a) => a.startsWith('-') || /^[cxvt]/.test(a)) || '';
        const paths = args.filter((a) => a !== flags && !a.startsWith('-'));
        if (paths.length === 0) return err('tar: debe especificar el nombre del archivo .tar');
        const tarName = paths[0];
        const verbose = flags.includes('v');

        if (flags.includes('c')) {
          const sources = paths.slice(1);
          if (sources.length === 0) return err('tar: rechazo cobarde a crear un archivo vacío');
          const entries: { rel: string; type: VfsNodeType; content?: string; perms: string }[] = [];
          const logLines: string[] = [];

          const collect = (node: VfsNode, rel: string) => {
            entries.push({ rel, type: node.type, content: node.content, perms: node.perms });
            logLines.push(node.type === 'dir' ? `${rel}/` : rel);
            if (node.type === 'dir' && node.children) {
              Object.values(node.children).forEach((ch) => collect(ch, `${rel}/${ch.name}`));
            }
          };

          for (const s of sources) {
            const res = this.getNode(s);
            if (!res.node) return err(`tar: ${s}: No se puede efectuar stat: No existe`);
            collect(res.node, s.replace(/\/$/, ''));
          }

          this.writeTextFile(tarName, JSON.stringify({ tarManifest: entries }), false);
          return ok(verbose ? logLines.join('\n') : '');
        }

        const tarRes = this.getNode(tarName);
        if (!tarRes.node || tarRes.node.type !== 'file') {
          return err(`tar: ${tarName}: No se puede abrir: No existe el archivo`);
        }

        try {
          const parsed = JSON.parse(tarRes.node.content || '{}');
          const entries: { rel: string; type: VfsNodeType; content?: string; perms: string }[] =
            parsed.tarManifest || [];
          if (flags.includes('t')) {
            return ok(entries.map((e) => e.rel).join('\n'));
          }
          if (flags.includes('x')) {
            const out: string[] = [];
            for (const e of entries) {
              const abs = this.formatAbsPath(this.resolvePathParts(e.rel));
              if (e.type === 'dir') {
                this.ensureDirPath(abs, e.perms);
              } else {
                this.seedFile(abs, e.content || '', e.perms);
              }
              if (verbose) out.push(e.rel);
            }
            return ok(out.join('\n'));
          }
        } catch {
          return err(`tar: ${tarName}: Archivo tar no válido`);
        }
        return ok('');
      }

      case 'df': {
        const header = 'S.ficheros     Tamaño Usados Disp Uso% Montado en';
        const rows = this.mounts.map(
          (m) =>
            `${m.device.padEnd(14)} ${m.size.padStart(6)} ${m.used.padStart(6)} ${m.avail.padStart(4)} ${m.pct.padStart(4)} ${m.mountPoint}`
        );
        return ok([header, ...rows].join('\n'));
      }

      case 'du': {
        const summary = args.some((a) => a.startsWith('-') && a.includes('s'));
        const target = args.find((a) => !a.startsWith('-')) || '.';
        const res = this.getNode(target);
        if (!res.node) return err(`du: no se puede acceder a '${target}': No existe el archivo o el directorio`);
        const sizeKb = Math.max(4, Math.ceil(this.nodeTotalSize(res.node) / 1024));
        if (summary || res.node.type !== 'dir') {
          return ok(`${sizeKb}K\t${target}`);
        }
        const lines: string[] = [];
        if (res.node.children) {
          Object.values(res.node.children).forEach((ch) => {
            const kb = Math.max(4, Math.ceil(this.nodeTotalSize(ch) / 1024));
            lines.push(`${kb}K\t${target.replace(/\/$/, '')}/${ch.name}`);
          });
        }
        lines.push(`${sizeKb}K\t${target}`);
        return ok(lines.join('\n'));
      }

      case 'lsblk': {
        const lines = ['NAME   MAJ:MIN RM  SIZE RO TYPE  MOUNTPOINT'];
        this.disks.forEach((d, idx) => {
          lines.push(`${d.name.padEnd(6)} 8:${idx * 16}    0 ${d.size.padStart(5)}  0 disk`);
          d.partitions.forEach((p, pIdx) => {
            const devPath = `/dev/${p.name}`;
            const m = this.mounts.find((x) => x.device === devPath);
            const raid = this.raids.find((r) => r.state !== 'stopped' && r.devices.includes(devPath));
            const prefix = pIdx === d.partitions.length - 1 ? '└─' : '├─';
            lines.push(
              `${prefix}${p.name.padEnd(4)} 8:${idx * 16 + pIdx + 1}    0 ${p.size.padStart(5)}  0 part  ${m ? m.mountPoint : ''}`
            );
            if (raid) {
              lines.push(`  └─${raid.device.replace('/dev/', '').padEnd(4)} 9:0  0  50G  0 raid${raid.level}`);
            }
          });
        });
        return ok(lines.join('\n'));
      }

      case 'mount': {
        if (args.length === 0) {
          return ok(
            this.mounts.map((m) => `${m.device} on ${m.mountPoint} type ${m.fsType} (${m.options})`).join('\n')
          );
        }
        let fsType = 'ext4';
        let ro = false;
        const pos: string[] = [];
        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if (a === '-t' && args[i + 1]) {
            fsType = args[++i];
          } else if (a === '-r') {
            ro = true;
          } else if (!a.startsWith('-')) {
            pos.push(a);
          }
        }
        if (pos.length < 2) return err('mount: uso: mount [-t tipo] [-r|-w] dispositivo punto_montaje');
        const [dev, mp] = pos;
        const mpRes = this.getNode(mp);
        if (!mpRes.node || mpRes.node.type !== 'dir') {
          return err(`mount: ${mp}: el punto de montaje no existe`);
        }
        this.mounts = this.mounts.filter((m) => m.mountPoint !== mpRes.absPath);
        this.mounts.push({
          device: dev,
          mountPoint: mpRes.absPath,
          fsType,
          options: ro ? 'ro,relatime' : 'rw,relatime',
          size: '50G',
          used: '1.2G',
          avail: '48G',
          pct: '3%',
        });
        return ok(`Dispositivo ${dev} montado en ${mpRes.absPath} (${fsType}, ${ro ? 'solo lectura' : 'lectura/escritura'})`);
      }

      case 'umount': {
        if (!args[0]) return err('umount: falta el dispositivo o punto de montaje');
        const target = args[0];
        if (target === '/') return err('umount: /: el destino está ocupado.');
        const before = this.mounts.length;
        this.mounts = this.mounts.filter((m) => m.device !== target && m.mountPoint !== target);
        if (this.mounts.length === before) return err(`umount: ${target}: no está montado.`);
        return ok(`Desmontado ${target} correctamente.`);
      }

      case 'mkfs':
      case 'mkfs.ext4':
      case 'mkfs.ntfs':
      case 'mkfs.vfat':
      case 'mkntfs': {
        let fsType = cmd.includes('.') ? cmd.split('.')[1] : cmd === 'mkntfs' ? 'ntfs' : 'ext4';
        let dev = '';
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-t' && args[i + 1]) fsType = args[++i];
          else if (!args[i].startsWith('-')) dev = args[i];
        }
        if (!dev) return err(`${cmd}: falta especificar dispositivo (ej. /dev/sdb1)`);
        const partName = dev.replace('/dev/', '');
        this.disks.forEach((d) => {
          const p = d.partitions.find((x) => x.name === partName);
          if (p) p.fsType = fsType;
        });
        return ok(
          `mke2fs / mkfs (${fsType})\nCreando sistema de archivos ${fsType} en ${dev}...\nTabla de inodos y superbloques escritos correctamente.`
        );
      }

      case 'fsck': {
        const dev = args.find((a) => !a.startsWith('-') && a.startsWith('/dev/')) || '/dev/sda1';
        return ok(
          `fsck (util-linux)\nComprobando ${dev}...\n${dev}: limpio, 12480/7680000 ficheros, 842012/30680000 bloques`
        );
      }

      case 'mdadm': {
        if (args.includes('--create') || args.includes('-C')) {
          const dev = args.find((a) => a.startsWith('/dev/md')) || '/dev/md0';
          const levelArg = args.find((a) => a.startsWith('--level=') || a.startsWith('-l'));
          let level = '1';
          if (levelArg?.includes('=')) level = levelArg.split('=')[1];
          else {
            const idx = args.findIndex((a) => a === '-l' || a === '--level');
            if (idx !== -1 && args[idx + 1]) level = args[idx + 1];
          }
          const devs = args.filter((a) => a.startsWith('/dev/') && a !== dev);
          this.raids = this.raids.filter((r) => r.device !== dev);
          this.raids.push({ device: dev, level, devices: devs, failedDevices: [], state: 'active' });
          return ok(`mdadm: array ${dev} started (RAID ${level} con ${devs.join(', ')})`);
        }
        if (args.includes('--detail')) {
          if (this.raids.length === 0) return ok('mdadm: no active arrays found');
          const dev = args.find((a) => a.startsWith('/dev/md'));
          const targets = dev ? this.raids.filter((r) => r.device === dev) : this.raids;
          if (targets.length === 0) return err(`mdadm: cannot open ${dev}: No such device`);
          return ok(
            targets
              .map(
                (r) =>
                  `${r.device}:\n   Raid Level : raid${r.level}\n   State : ${r.state}\n   Active Devices : ${r.devices.length - r.failedDevices.length}\n   Devices : ${r.devices.join(', ')}`
              )
              .join('\n')
          );
        }
        if (args.includes('--fail') || args.includes('--remove') || args.includes('--add')) {
          const md = args.find((a) => a.startsWith('/dev/md')) || '/dev/md0';
          const disk = args.find((a) => a.startsWith('/dev/sd')) || '';
          const r = this.raids.find((x) => x.device === md);
          if (!r) return err(`mdadm: ${md} no encontrado`);
          if (args.includes('--fail') && disk) {
            if (!r.failedDevices.includes(disk)) r.failedDevices.push(disk);
            r.state = 'degraded';
            return ok(`mdadm: set ${disk} faulty in ${md}`);
          }
          if (args.includes('--remove') && disk) {
            r.devices = r.devices.filter((d) => d !== disk);
            r.failedDevices = r.failedDevices.filter((d) => d !== disk);
            return ok(`mdadm: hot removed ${disk} from ${md}`);
          }
          if (args.includes('--add') && disk) {
            if (!r.devices.includes(disk)) r.devices.push(disk);
            r.state = 'active';
            return ok(`mdadm: added ${disk} to ${md}`);
          }
        }
        if (args.includes('--stop')) {
          const md = args.find((a) => a.startsWith('/dev/md')) || '/dev/md0';
          this.raids = this.raids.filter((x) => x.device !== md);
          return ok(`mdadm: stopped ${md}`);
        }
        return ok('mdadm: usa --create, --detail, --fail, --remove, --add o --stop');
      }

      default:
        return err(`bash: ${cmd}: no se encontró la orden. Escribe "help" para ver los comandos disponibles.`, 127);
    }
  }

  private renderMdstat(): string {
    if (this.raids.length === 0) {
      return 'Personalities : [raid0] [raid1] [raid5]\nunused devices: <none>';
    }
    const lines = ['Personalities : [raid0] [raid1] [raid5]'];
    this.raids.forEach((r) => {
      const name = r.device.replace('/dev/', '');
      const devList = r.devices
        .map((d, i) => `${d.replace('/dev/', '')}[${i}]${r.failedDevices.includes(d) ? '(F)' : ''}`)
        .join(' ');
      lines.push(`${name} : ${r.state} raid${r.level} ${devList}`);
      lines.push(`      52395008 blocks super 1.2 [${r.devices.length}/${r.devices.length - r.failedDevices.length}]`);
    });
    return lines.join('\n');
  }

  private nodeByteSize(node: VfsNode): number {
    if (node.type === 'dir') return 4096;
    return Math.max(0, (node.content || '').length);
  }

  private nodeTotalSize(node: VfsNode): number {
    if (node.type !== 'dir') return this.nodeByteSize(node);
    let total = 4096;
    if (node.children) {
      for (const ch of Object.values(node.children)) {
        total += this.nodeTotalSize(ch);
      }
    }
    return total;
  }

  private countInodeLinks(targetInode: number, cur: VfsNode = this.root): number {
    let count = cur.inode === targetInode ? 1 : 0;
    if (cur.children) {
      for (const ch of Object.values(cur.children)) {
        count += this.countInodeLinks(targetInode, ch);
      }
    }
    return count;
  }

  private formatLinuxLongLine(node: VfsNode, human: boolean): string {
    const links =
      node.type === 'dir' ? 2 + Object.values(node.children || {}).filter((c) => c.type === 'dir').length : this.countInodeLinks(node.inode);
    const bytes = this.nodeByteSize(node);
    const sizeStr = human ? (bytes >= 1024 ? `${(bytes / 1024).toFixed(1)}K` : `${bytes}`) : String(bytes).padStart(5);
    const suffix = node.type === 'symlink' && node.target ? ` -> ${node.target}` : '';
    return `${node.perms} ${String(links).padStart(2)} docente docente ${sizeStr} ${node.mtime} ${node.name}${suffix}`;
  }

  private applyChmod(currentPerms: string, modeSpec: string): string | null {
    const lead = currentPerms[0] || '-';
    const triads = [currentPerms.slice(1, 4), currentPerms.slice(4, 7), currentPerms.slice(7, 10)];

    if (/^[0-7]{3}$/.test(modeSpec)) {
      const toStr = (digit: number) =>
        `${digit & 4 ? 'r' : '-'}${digit & 2 ? 'w' : '-'}${digit & 1 ? 'x' : '-'}`;
      return lead + toStr(Number(modeSpec[0])) + toStr(Number(modeSpec[1])) + toStr(Number(modeSpec[2]));
    }

    const permsArr = triads.map((t) => t.split(''));
    const clauses = modeSpec.split(',');
    for (const c of clauses) {
      const m = /^([ugoa]*)([+\-=])([rwx]+)$/.exec(c.trim());
      if (!m) return null;
      const who = m[1] || 'a';
      const op = m[2];
      const bits = m[3];
      const indices: number[] = [];
      if (who.includes('a')) indices.push(0, 1, 2);
      else {
        if (who.includes('u')) indices.push(0);
        if (who.includes('g')) indices.push(1);
        if (who.includes('o')) indices.push(2);
      }
      for (const idx of indices) {
        if (op === '=') permsArr[idx] = ['-', '-', '-'];
        if (op === '+' || op === '=') {
          if (bits.includes('r')) permsArr[idx][0] = 'r';
          if (bits.includes('w')) permsArr[idx][1] = 'w';
          if (bits.includes('x')) permsArr[idx][2] = 'x';
        } else if (op === '-') {
          if (bits.includes('r')) permsArr[idx][0] = '-';
          if (bits.includes('w')) permsArr[idx][1] = '-';
          if (bits.includes('x')) permsArr[idx][2] = '-';
        }
      }
    }
    return lead + permsArr.map((p) => p.join('')).join('');
  }

  // =========================================================================
  // WINDOWS COMMANDS (UD3 - CMD + alias básicos PowerShell)
  // =========================================================================

  private runWindowsCommand(cmd: string, rawArgs: ParsedToken[], stdin?: string): StageResult {
    const ok = (stdout = ''): StageResult => ({ stdout, stderr: [], exitCode: 0 });
    const err = (msg: string, exitCode = 1): StageResult => ({ stdout: '', stderr: [msg], exitCode });

    const noGlobCmds = new Set(['findstr', 'find', 'echo', 'mkdir', 'md', 'attrib', 'select-string']);
    const args: string[] = [];
    for (const t of rawArgs) {
      if (t.quoted || noGlobCmds.has(cmd) || t.value.startsWith('/')) {
        args.push(t.value);
      } else {
        args.push(...this.expandGlobArg(t.value));
      }
    }

    switch (cmd) {
      case 'cls':
      case 'clear':
        return { stdout: '', stderr: [], exitCode: 0, clear: true };

      case 'ver':
        return ok('Microsoft Windows [Versión 10.0.22631.4317]');

      case 'whoami':
        return ok('iesbenigaslo\\docente');

      case 'hostname':
        return ok('LAB-DOCENTE-UD3');

      case 'help':
        return ok(
          [
            'LABORATORIO LIBRE DOCENTE - CONSOLA WINDOWS CMD (VFS en memoria)',
            'Carpetas/Nav : cd, dir (/a,/b,/s), tree (/f), mkdir/md, rmdir/rd (/s,/q), xcopy (/e,/s,/i)',
            'Archivos     : type (type nul > f.txt), echo, copy, move, ren/rename, del/erase, attrib (+r/-r,+h/-h,+s/-s,+a/-a,/s)',
            'Filtros/Disco: findstr (/i,/v), find (/i,/v,/c), sort (/r), chkdsk, cls, ver',
            'Operadores   : tuberías (|), redirecciones (>, >>, <), encadenamiento (&&, &) y comodines (*, ?)',
          ].join('\n')
        );

      case 'cd':
      case 'set-location': {
        if (args.length === 0) return ok(this.cwd);
        const res = this.getNode(args[0]);
        if (!res.node) return err('El sistema no puede encontrar la ruta especificada.');
        if (res.node.type !== 'dir') return err('El nombre del directorio no es válido.');
        this.cwd = res.absPath;
        return ok('');
      }

      case 'echo':
      case 'echo.': {
        if (cmd === 'echo.' || args.length === 0) return ok('');
        return ok(args.join(' '));
      }

      case 'mkdir':
      case 'md': {
        const targets = args.filter((a) => !a.startsWith('/'));
        if (targets.length === 0) return err('La sintaxis del comando no es correcta.');
        for (const t of targets) {
          const parts = this.resolvePathParts(t);
          let cur = this.root;
          for (const p of parts) {
            cur.children = cur.children || {};
            const child = this.getChild(cur, p);
            if (!child) {
              cur.children[p] = this.makeDir(p, 'd');
              cur = cur.children[p];
            } else if (child.type === 'dir') {
              cur = child;
            } else {
              return err(`Ya existe un archivo con ese nombre: ${t}`);
            }
          }
        }
        return ok('');
      }

      case 'rmdir':
      case 'rd': {
        const recursive = args.some((a) => a.toLowerCase() === '/s');
        const targets = args.filter((a) => !a.startsWith('/'));
        if (targets.length === 0) return err('La sintaxis del comando no es correcta.');
        for (const t of targets) {
          const { parent, name } = this.getParentAndName(t);
          const node = parent ? this.getChild(parent, name) : undefined;
          if (!parent || !node) return err('El sistema no puede encontrar el archivo especificado.');
          if (node.type !== 'dir') return err('El nombre del directorio no es válido.');
          if (node.children && Object.keys(node.children).length > 0 && !recursive) {
            return err('El directorio no está vacío.');
          }
          this.deleteChild(parent, name);
        }
        return ok('');
      }

      case 'dir':
      case 'get-childitem':
      case 'gci': {
        const showHidden = args.some((a) => a.toLowerCase() === '/a');
        const bare = args.some((a) => a.toLowerCase() === '/b');
        const subdirs = args.some((a) => a.toLowerCase() === '/s' || a.toLowerCase() === '-recurse');
        const target = args.find((a) => !a.startsWith('/') && !a.startsWith('-')) || '.';
        const res = this.getNode(target);
        if (!res.node) return err('No se encuentra el archivo.');

        const collectDir = (dirNode: VfsNode, dirAbs: string): string[] => {
          const children = Object.values(dirNode.children || {})
            .filter((ch) => showHidden || !ch.attrs.h)
            .sort((a, b) => a.name.localeCompare(b.name, 'es'));

          if (bare) {
            const lines = children.map((ch) => (subdirs ? `${dirAbs}\\${ch.name}` : ch.name));
            if (subdirs) {
              children
                .filter((ch) => ch.type === 'dir')
                .forEach((sub) => lines.push(...collectDir(sub, `${dirAbs}\\${sub.name}`)));
            }
            return lines;
          }

          const lines: string[] = [` Directorio de ${dirAbs}\n`];
          lines.push(`${dirNode.mtime}    <DIR>          .`);
          lines.push(`${dirNode.mtime}    <DIR>          ..`);
          let fileCount = 0;
          let dirCount = 2;
          let totalBytes = 0;

          children.forEach((ch) => {
            if (ch.type === 'dir') {
              dirCount++;
              const hTag = ch.attrs.h ? '[H]' : '   ';
              lines.push(`${ch.mtime}    <DIR>   ${hTag}    ${ch.name}`);
            } else {
              fileCount++;
              const bytes = this.nodeByteSize(ch);
              totalBytes += bytes;
              lines.push(`${ch.mtime}           ${String(bytes).padStart(7)} ${ch.name}`);
            }
          });
          lines.push(`               ${fileCount} archivos         ${totalBytes} bytes`);
          lines.push(`               ${dirCount} dirs`);

          if (subdirs) {
            children
              .filter((ch) => ch.type === 'dir')
              .forEach((sub) => {
                lines.push('');
                lines.push(...collectDir(sub, `${dirAbs}\\${sub.name}`));
              });
          }
          return lines;
        };

        if (res.node.type !== 'dir') {
          return ok(bare ? res.absPath : `${res.node.mtime}  ${this.nodeByteSize(res.node)} ${res.node.name}`);
        }
        return ok(collectDir(res.node, res.absPath).join('\n'));
      }

      case 'tree': {
        const showFiles = args.some((a) => a.toLowerCase() === '/f');
        const target = args.find((a) => !a.startsWith('/')) || '.';
        const res = this.getNode(target);
        if (!res.node || res.node.type !== 'dir') return err('Ruta no válida');
        const lines = [res.absPath.toUpperCase()];
        const walk = (node: VfsNode, prefix: string) => {
          const all = Object.values(node.children || {}).sort((a, b) => a.name.localeCompare(b.name));
          const dirs = all.filter((c) => c.type === 'dir');
          const files = showFiles ? all.filter((c) => c.type !== 'dir') : [];

          if (showFiles) {
            files.forEach((f) => {
              const pipe = dirs.length > 0 ? '│   ' : '    ';
              lines.push(`${prefix}${pipe}${f.name}`);
            });
          }
          dirs.forEach((d, idx) => {
            const last = idx === dirs.length - 1;
            lines.push(`${prefix}${last ? '└───' : '├───'}${d.name}`);
            walk(d, prefix + (last ? '    ' : '│   '));
          });
        };
        walk(res.node, '');
        return ok(lines.join('\n'));
      }

      case 'type':
      case 'get-content':
      case 'gc': {
        if (!args[0]) return err('La sintaxis del comando no es correcta.');
        if (args[0].toLowerCase() === 'nul') return ok('');
        const res = this.getNode(args[0]);
        if (!res.node) return err(`El sistema no puede encontrar el archivo especificado: ${args[0]}`);
        if (res.node.type === 'dir') return err('Acceso denegado.');
        return ok(res.node.content || '');
      }

      case 'copy':
      case 'copy-item': {
        const paths = args.filter((a) => !a.startsWith('/'));
        if (paths.length < 2) return err('La sintaxis del comando no es correcta.');
        const dest = paths[paths.length - 1];
        const sources = paths.slice(0, -1);
        const destRes = this.getNode(dest);
        let copied = 0;
        for (const s of sources) {
          const srcRes = this.getNode(s);
          if (!srcRes.node || srcRes.node.type === 'dir') {
            return err(`El sistema no puede encontrar el archivo especificado: ${s}`);
          }
          if (destRes.node && destRes.node.type === 'dir') {
            destRes.node.children = destRes.node.children || {};
            destRes.node.children[srcRes.node.name] = this.cloneNode(srcRes.node, srcRes.node.name, false);
          } else {
            const { parent, name } = this.getParentAndName(dest);
            if (!parent || parent.type !== 'dir') return err('El sistema no puede encontrar la ruta especificada.');
            parent.children = parent.children || {};
            parent.children[name] = this.cloneNode(srcRes.node, name, false);
          }
          copied++;
        }
        return ok(`        ${copied} archivo(s) copiado(s).`);
      }

      case 'xcopy': {
        const paths = args.filter((a) => !a.startsWith('/'));
        if (paths.length < 2) return err('Número de parámetros no válido');
        const [src, dest] = paths;
        const srcRes = this.getNode(src);
        if (!srcRes.node) return err(`Archivo no encontrado - ${src}`);
        const treeOnly = args.some((a) => a.toLowerCase() === '/t');
        const includeEmpty = args.some((a) => a.toLowerCase() === '/e');

        const destParts = this.resolvePathParts(dest);
        let destRoot = this.root;
        for (const p of destParts) {
          destRoot.children = destRoot.children || {};
          const existing = this.getChild(destRoot, p);
          if (!existing) {
            destRoot.children[p] = this.makeDir(p, 'd');
            destRoot = destRoot.children[p];
          } else {
            destRoot = existing;
          }
        }

        let count = 0;
        const copyTree = (sNode: VfsNode, dNode: VfsNode, rel: string) => {
          if (!sNode.children) return;
          Object.values(sNode.children).forEach((ch) => {
            if (ch.type === 'dir') {
              const hasSubFiles = includeEmpty || (ch.children && Object.keys(ch.children).length > 0);
              if (hasSubFiles) {
                dNode.children = dNode.children || {};
                const sub = this.getChild(dNode, ch.name) || this.makeDir(ch.name, 'd');
                dNode.children[sub.name] = sub;
                copyTree(ch, sub, `${rel}\\${ch.name}`);
              }
            } else if (!treeOnly) {
              dNode.children = dNode.children || {};
              dNode.children[ch.name] = this.cloneNode(ch, ch.name, false);
              count++;
            }
          });
        };
        copyTree(srcRes.node, destRoot, src);
        return ok(`${count} archivo(s) copiado(s)`);
      }

      case 'move':
      case 'move-item': {
        const paths = args.filter((a) => !a.startsWith('/'));
        if (paths.length < 2) return err('La sintaxis del comando no es correcta.');
        const dest = paths[paths.length - 1];
        const sources = paths.slice(0, -1);
        const destRes = this.getNode(dest);
        let moved = 0;

        for (const s of sources) {
          const { parent: srcParent, name: srcName } = this.getParentAndName(s);
          const srcNode = srcParent ? this.getChild(srcParent, srcName) : undefined;
          if (!srcParent || !srcNode) return err(`El sistema no puede encontrar el archivo especificado: ${s}`);
          if (destRes.node && destRes.node.type === 'dir') {
            destRes.node.children = destRes.node.children || {};
            destRes.node.children[srcNode.name] = srcNode;
            this.deleteChild(srcParent, srcName);
          } else {
            const { parent: dParent, name: dName } = this.getParentAndName(dest);
            if (!dParent || dParent.type !== 'dir') return err('El sistema no puede encontrar la ruta especificada.');
            dParent.children = dParent.children || {};
            srcNode.name = dName;
            dParent.children[dName] = srcNode;
            this.deleteChild(srcParent, srcName);
          }
          moved++;
        }
        return ok(`        ${moved} archivo(s) movido(s).`);
      }

      case 'ren':
      case 'rename':
      case 'rename-item': {
        const paths = args.filter((a) => !a.startsWith('/'));
        if (paths.length < 2) return err('La sintaxis del comando no es correcta.');
        const [src, rawNewName] = paths;
        const newName = rawNewName.split(/[\\/]/).pop() || rawNewName;
        const { parent, name } = this.getParentAndName(src);
        const node = parent ? this.getChild(parent, name) : undefined;
        if (!parent || !node) return err('El sistema no puede encontrar el archivo especificado.');
        if (this.getChild(parent, newName)) return err('Ya existe un archivo con ese nombre o no se encontró el archivo.');
        this.deleteChild(parent, name);
        node.name = newName;
        parent.children = parent.children || {};
        parent.children[newName] = node;
        return ok('');
      }

      case 'del':
      case 'erase':
      case 'remove-item': {
        const targets = args.filter((a) => !a.startsWith('/'));
        if (targets.length === 0) return err('La sintaxis del comando no es correcta.');
        const errs: string[] = [];
        for (const t of targets) {
          const { parent, name } = this.getParentAndName(t);
          const node = parent ? this.getChild(parent, name) : undefined;
          if (!parent || !node) {
            errs.push(`No se pudo encontrar ${t}`);
            continue;
          }
          if (node.type === 'dir') {
            errs.push(`Para eliminar carpetas usa rmdir /s ${t}`);
            continue;
          }
          if (node.attrs.r || node.attrs.h) {
            errs.push(
              `Acceso denegado: ${node.name} tiene atributos [${formatWinAttrs(node.attrs, node.type)}]. Retíralos antes con attrib -r -h ${node.name}.`
            );
            continue;
          }
          this.deleteChild(parent, name);
        }
        return errs.length > 0 ? { stdout: '', stderr: errs, exitCode: 1 } : ok('');
      }

      case 'attrib': {
        const modFlags = args.filter((a) => /^[+-][rhsa]$/i.test(a));
        const subdirs = args.some((a) => a.toLowerCase() === '/s');
        const targets = args.filter((a) => !/^[+-][rhsa]$/i.test(a) && !a.startsWith('/'));

        if (modFlags.length === 0) {
          const dirRes = this.getNode(targets[0] || '.');
          if (!dirRes.node) return err('No se encuentra el archivo');
          if (dirRes.node.type !== 'dir') {
            return ok(`${formatWinAttrs(dirRes.node.attrs, dirRes.node.type).padEnd(10)} ${dirRes.absPath}`);
          }
          const lines = Object.values(dirRes.node.children || {}).map(
            (ch) => `${formatWinAttrs(ch.attrs, ch.type).padEnd(10)} ${dirRes.absPath}\\${ch.name}`
          );
          return ok(lines.join('\n'));
        }

        const applyFlagsToNode = (node: VfsNode) => {
          for (const f of modFlags) {
            const enable = f[0] === '+';
            const attrKey = f[1].toLowerCase() as keyof VfsAttrs;
            node.attrs[attrKey] = enable;
          }
          if (subdirs && node.children) {
            Object.values(node.children).forEach(applyFlagsToNode);
          }
        };

        const targetNodes = targets.length > 0 ? targets : ['.'];
        for (const t of targetNodes) {
          const res = this.getNode(t);
          if (!res.node) return err(`Archivo no encontrado - ${t}`);
          applyFlagsToNode(res.node);
        }
        return ok('');
      }

      case 'findstr':
      case 'find':
      case 'select-string': {
        const ignoreCase = args.some((a) => a.toLowerCase() === '/i');
        const invert = args.some((a) => a.toLowerCase() === '/v');
        const countOnly = args.some((a) => a.toLowerCase() === '/c');
        const pos = args.filter((a) => !a.startsWith('/'));
        if (pos.length === 0) return err(`${cmd}: sintaxis incorrecta`);
        const pat = pos[0];
        const fileArg = pos[1];
        let text = stdin ?? '';
        if (fileArg) {
          const res = this.getNode(fileArg);
          if (!res.node || res.node.type !== 'file') return err(`FINDSTR: No se puede abrir ${fileArg}`);
          text = res.node.content || '';
        }
        const matched = (text === '' ? [] : text.split('\n')).filter((line) => {
          const hit = ignoreCase ? line.toLowerCase().includes(pat.toLowerCase()) : line.includes(pat);
          return invert ? !hit : hit;
        });
        return ok(countOnly ? String(matched.length) : matched.join('\n'));
      }

      case 'sort':
      case 'sort-object': {
        const rev = args.some((a) => a.toLowerCase() === '/r');
        const fileArg = args.find((a) => !a.startsWith('/'));
        let text = stdin ?? '';
        if (fileArg) {
          const res = this.getNode(fileArg);
          if (!res.node || res.node.type !== 'file') return err(`El sistema no puede encontrar el archivo: ${fileArg}`);
          text = res.node.content || '';
        }
        const lines = (text === '' ? [] : text.split('\n')).sort((a, b) => a.localeCompare(b, 'es'));
        if (rev) lines.reverse();
        return ok(lines.join('\n'));
      }

      case 'more': {
        const fileArg = args.find((a) => !a.startsWith('/'));
        if (!fileArg) return ok(stdin ?? '');
        const res = this.getNode(fileArg);
        if (!res.node) return err(`No se tiene acceso al archivo ${fileArg}`);
        return ok(res.node.content || '');
      }

      case 'chkdsk': {
        const drive = args.find((a) => /^[a-z]:?$/i.test(a)) || 'C:';
        return ok(
          `El tipo del sistema de archivos es NTFS.\nComprobando volumen ${drive.toUpperCase()}...\nEtapa 1: Examen de estructura básica...\nWindows ha comprobado el sistema de archivos y no ha encontrado problemas.`
        );
      }

      default:
        return err(
          `'${cmd}' no se reconoce como un comando interno o externo. Escribe "help" para ver los comandos disponibles.`
        );
    }
  }

  // =========================================================================
  // TREE SNAPSHOT & TAB AUTOCOMPLETE
  // =========================================================================

  public getTreeSnapshot(): VirtualTreeEntry[] {
    const entries: VirtualTreeEntry[] = [];
    const displayRootPath = this.os === 'linux' ? '/home/usuario' : 'C:\\Users\\Docente';

    const pushBranch = (rootPath: string) => {
      const res = this.getNode(rootPath, false);
      if (!res.node) return;
      entries.push({
        path: res.absPath,
        name: res.absPath,
        depth: 0,
        type: res.node.type,
        perms: res.node.perms,
        attrs: formatWinAttrs(res.node.attrs, res.node.type),
        hidden: false,
        isCwd: this.cwd === res.absPath,
      });

      const walk = (node: VfsNode, parentAbs: string, depth: number) => {
        if (!node.children || depth > 4) return;
        const sorted = Object.values(node.children).sort((a, b) => {
          if (a.type === 'dir' && b.type !== 'dir') return -1;
          if (a.type !== 'dir' && b.type === 'dir') return 1;
          return a.name.localeCompare(b.name, 'es');
        });
        for (const ch of sorted) {
          const sep = this.os === 'linux' ? '/' : '\\';
          const full = parentAbs.endsWith(sep) ? `${parentAbs}${ch.name}` : `${parentAbs}${sep}${ch.name}`;
          const hidden = this.os === 'linux' ? ch.name.startsWith('.') : ch.attrs.h;
          entries.push({
            path: full,
            name: ch.name,
            depth,
            type: ch.type,
            perms: ch.perms,
            attrs: formatWinAttrs(ch.attrs, ch.type),
            hidden,
            isCwd: this.os === 'windows' ? this.cwd.toLowerCase() === full.toLowerCase() : this.cwd === full,
            target: ch.target,
          });
          if (ch.type === 'dir') {
            walk(ch, full, depth + 1);
          }
        }
      };

      walk(res.node, res.absPath, 1);
    };

    pushBranch(displayRootPath);

    // Si en Linux el docente ha navegado fuera de /home/usuario (p. ej. /mnt o /etc), mostrar también esa rama activa
    if (
      this.os === 'linux' &&
      this.cwd !== displayRootPath &&
      !this.cwd.startsWith(displayRootPath + '/')
    ) {
      const topBranch = '/' + (this.cwd.split('/').filter(Boolean)[0] || '');
      if (topBranch !== '/home') {
        pushBranch(topBranch);
      }
    }

    return entries;
  }

  public getCompletions(partialInput: string): string[] {
    const parts = partialInput.split(/\s+/);
    const lastWord = parts[parts.length - 1] || '';
    const sep = this.os === 'linux' ? '/' : '\\';
    const normalized = this.os === 'windows' ? lastWord.replace(/\//g, '\\') : lastWord;
    const lastSep = normalized.lastIndexOf(sep);
    const dirPart = lastSep === -1 ? '.' : normalized.slice(0, lastSep) || sep;
    const prefix = lastSep === -1 ? normalized : normalized.slice(lastSep + 1);

    const dirRes = this.getNode(dirPart);
    if (!dirRes.node || dirRes.node.type !== 'dir' || !dirRes.node.children) return [];

    return Object.values(dirRes.node.children)
      .filter((ch) =>
        this.os === 'windows'
          ? ch.name.toLowerCase().startsWith(prefix.toLowerCase())
          : ch.name.startsWith(prefix)
      )
      .map((ch) => {
        const suffix = ch.type === 'dir' ? sep : '';
        return lastSep === -1 ? ch.name + suffix : lastWord.slice(0, lastSep + 1) + ch.name + suffix;
      })
      .sort();
  }
}
