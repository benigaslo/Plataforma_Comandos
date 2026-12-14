import { Exercise, ExerciseModule } from '../types';

export const BASE_EXERCISES: Exercise[] = [
  // =========================================================================
  // WINDOWS (CMD / PowerShell) - TEMARIO COMPLETO UD3 & PRÁCTICAS IES BENIGASLO
  // =========================================================================
  {
    id: 'win-01',
    title: 'Crear una carpeta básica',
    os: 'windows',
    module: 'Windows - Creación y Navegación',
    difficulty: 'fácil',
    xpReward: 50,
    startingDir: 'C:\\Users\\Alumno\\Desktop',
    mission: 'Estás en el Escritorio. Crea una carpeta llamada "Proyecto".',
    explanation: 'El comando mkdir (o md) crea un nuevo directorio en la ruta actual o en la ruta indicada.',
    hint: 'Escribe: mkdir Proyecto',
    validCommandPatterns: [
      /^mkdir\s+proyecto$/i,
      /^md\s+proyecto$/i,
      /^new-item\s+-itemtype\s+directory\s+-name\s+["']?proyecto["']?$/i,
      /^mkdir\s+["']proyecto["']$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop> mkdir Proyecto\n(Carpeta "Proyecto" creada con éxito)',
  },
  {
    id: 'win-02',
    title: 'Crear un archivo de texto vacío',
    os: 'windows',
    module: 'Windows - Archivos y Documentos',
    difficulty: 'fácil',
    xpReward: 50,
    startingDir: 'C:\\Users\\Alumno\\Desktop\\Proyecto',
    mission: 'Dentro de la carpeta Proyecto, crea un archivo vacío llamado "informe.txt".',
    explanation: 'En Windows puedes usar "type nul > archivo" o "echo. > archivo" para crear un fichero en blanco.',
    hint: 'Prueba: echo. > informe.txt  o  type nul > informe.txt',
    validCommandPatterns: [
      /^echo\.?\s*>\s*informe\.txt$/i,
      /^type\s+nul\s*>\s*informe\.txt$/i,
      /^new-item\s+informe\.txt$/i,
      /^copy\s+con\s+informe\.txt$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop\\Proyecto> type nul > informe.txt\n(Archivo informe.txt generado de tamaño 0 bytes)',
  },
  {
    id: 'win-03',
    title: 'Renombrar un archivo',
    os: 'windows',
    module: 'Windows - Archivos y Documentos',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: 'C:\\Users\\Alumno\\Desktop\\Proyecto',
    mission: 'Cambia el nombre del archivo "informe.txt" por "resumen.txt".',
    explanation: 'El comando "ren" (o rename) toma el nombre original y el nuevo nombre deseado.',
    hint: 'Usa: ren informe.txt resumen.txt',
    validCommandPatterns: [
      /^ren(ame)?\s+informe\.txt\s+resumen\.txt$/i,
      /^ren(ame)?\s+["']informe\.txt["']\s+["']resumen\.txt["']$/i,
      /^rename-item\s+informe\.txt\s+resumen\.txt$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop\\Proyecto> ren informe.txt resumen.txt\n(1 archivo renombrado a resumen.txt)',
  },
  {
    id: 'win-04',
    title: 'Crear múltiples subcarpetas',
    os: 'windows',
    module: 'Windows - Creación y Navegación',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: 'C:\\Users\\Alumno\\Desktop\\Proyecto',
    mission: 'Dentro de Proyecto, crea dos subcarpetas en un solo comando: "Imágenes" y "Documentos".',
    explanation: 'Puedes pasar múltiples nombres separados por espacios a mkdir para crearlos en lote.',
    hint: 'Usa: mkdir Imágenes Documentos (o Imagenes Documentos)',
    validCommandPatterns: [
      /^mkdir\s+(im[aá]genes\s+documentos|documentos\s+im[aá]genes)$/i,
      /^md\s+(im[aá]genes\s+documentos|documentos\s+im[aá]genes)$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop\\Proyecto> mkdir Imágenes Documentos\nDirectorios creados:\n  [DIR] Imágenes\n  [DIR] Documentos',
  },
  {
    id: 'win-05',
    title: 'Mover un archivo a otra carpeta',
    os: 'windows',
    module: 'Windows - Archivos y Documentos',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: 'C:\\Users\\Alumno\\Desktop\\Proyecto',
    mission: 'Mueve el archivo "resumen.txt" dentro de la carpeta "Documentos".',
    explanation: 'El comando "move" transfiere archivos de una ruta origen a una ruta destino.',
    hint: 'Escribe: move resumen.txt Documentos\\',
    validCommandPatterns: [
      /^move\s+resumen\.txt\s+documentos\\?$/i,
      /^move-item\s+resumen\.txt\s+documentos\\?$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop\\Proyecto> move resumen.txt Documentos\\\n        1 archivo(s) movido(s).',
  },
  {
    id: 'win-06',
    title: 'Eliminar un archivo en subcarpeta',
    os: 'windows',
    module: 'Windows - Eliminación y Limpieza',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: 'C:\\Users\\Alumno\\Desktop\\Proyecto',
    mission: 'Elimina el archivo "resumen.txt" ubicado dentro de la carpeta "Documentos".',
    explanation: '"del" (o erase) elimina archivos permanentes en Windows.',
    hint: 'Escribe: del Documentos\\resumen.txt',
    validCommandPatterns: [
      /^del\s+documentos\\resumen\.txt$/i,
      /^erase\s+documentos\\resumen\.txt$/i,
      /^remove-item\s+documentos\\resumen\.txt$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop\\Proyecto> del Documentos\\resumen.txt\n(Archivo eliminado)',
  },
  {
    id: 'win-07',
    title: 'Eliminar una carpeta vacía',
    os: 'windows',
    module: 'Windows - Eliminación y Limpieza',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: 'C:\\Users\\Alumno\\Desktop\\Proyecto',
    mission: 'Elimina la carpeta vacía "Imágenes".',
    explanation: 'El comando rmdir (o rd) borra un directorio siempre que esté vacío.',
    hint: 'Usa: rmdir Imágenes (o rmdir Imagenes)',
    validCommandPatterns: [
      /^rmdir\s+im[aá]genes$/i,
      /^rd\s+im[aá]genes$/i,
      /^remove-item\s+im[aá]genes$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop\\Proyecto> rmdir Imágenes\n(Directorio Imágenes eliminado)',
  },
  {
    id: 'win-08',
    title: 'Eliminar carpeta con contenido recursivo',
    os: 'windows',
    module: 'Windows - Eliminación y Limpieza',
    difficulty: 'medio',
    xpReward: 80,
    startingDir: 'C:\\Users\\Alumno\\Desktop',
    mission: 'Elimina completamente la carpeta "Proyecto" junto con todo su contenido sin pedir confirmación.',
    explanation: 'Los modificadores /s borran subdirectorios y archivos, y /q activa el modo silencioso (quiet).',
    hint: 'Escribe: rmdir /s /q Proyecto',
    validCommandPatterns: [
      /^rmdir\s+(\/s\s+\/q|\/q\s+\/s)\s+proyecto$/i,
      /^rd\s+(\/s\s+\/q|\/q\s+\/s)\s+proyecto$/i,
      /^remove-item\s+-recurse\s+-force\s+proyecto$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop> rmdir /s /q Proyecto\n(Carpeta Proyecto y todo su árbol eliminados)',
  },
  {
    id: 'win-09',
    title: 'Crear lote de carpetas temáticas',
    os: 'windows',
    module: 'Windows - Creación y Navegación',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: 'C:\\Users\\Alumno',
    mission: 'Dentro de una carpeta llamada Multimedia, crea a la vez: Música, Videos y Notas.',
    explanation: 'Crea primero Multimedia y luego en su interior genera las tres subcarpetas en un comando.',
    hint: 'Usa: mkdir Multimedia\\Música Multimedia\\Videos Multimedia\\Notas',
    validCommandPatterns: [
      /^mkdir\s+multimedia\\m[uú]sica\s+multimedia\\videos\s+multimedia\\notas$/i,
      /^md\s+multimedia\\m[uú]sica\s+multimedia\\videos\s+multimedia\\notas$/i,
      /mkdir\s+m[uú]sica\s+videos\s+notas/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno> mkdir Multimedia\\Música Multimedia\\Videos Multimedia\\Notas\n(Directorios creados en Multimedia: Música, Videos, Notas)',
  },
  {
    id: 'win-10',
    title: 'Crear archivo con contenido usando redirección',
    os: 'windows',
    module: 'Windows - Archivos y Documentos',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: 'C:\\Users\\Alumno\\Notas',
    mission: 'Crea un archivo llamado "lista.txt" que contenga el texto: Tareas pendientes',
    explanation: 'El operador de redirección > canaliza la salida de echo hacia un archivo nuevo.',
    hint: 'Usa: echo Tareas pendientes > lista.txt',
    validCommandPatterns: [
      /^echo\s+tareas\s+pendientes\s*>\s*lista\.txt$/i,
      /^echo\s+["']tareas pendientes["']\s*>\s*lista\.txt$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Notas> echo Tareas pendientes > lista.txt\n(Contenido escrito en lista.txt)',
  },
  {
    id: 'win-11',
    title: 'Visualizar el contenido de un archivo',
    os: 'windows',
    module: 'Windows - Archivos y Documentos',
    difficulty: 'fácil',
    xpReward: 50,
    startingDir: 'C:\\Users\\Alumno\\Notas',
    mission: 'Muestra por pantalla el contenido del archivo "lista.txt".',
    explanation: 'En Windows, "type" es el comando clásico para ver ficheros de texto.',
    hint: 'Escribe: type lista.txt',
    validCommandPatterns: [
      /^type\s+lista\.txt$/i,
      /^get-content\s+lista\.txt$/i,
      /^cat\s+lista\.txt$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Notas> type lista.txt\nTareas pendientes',
  },
  {
    id: 'win-12',
    title: 'Copiar un archivo a la carpeta superior',
    os: 'windows',
    module: 'Windows - Archivos y Documentos',
    difficulty: 'medio',
    xpReward: 65,
    startingDir: 'C:\\Users\\Alumno\\Multimedia\\Notas',
    mission: 'Copia el archivo lista.txt hacia la carpeta hermana Música (..\\Música\\).',
    explanation: 'La notación .. hace referencia al directorio padre, permitiendo moverse en rutas relativas.',
    hint: 'Usa: copy lista.txt ..\\Música\\',
    validCommandPatterns: [
      /^copy\s+lista\.txt\s+\.\.\\m[uú]sica\\?$/i,
      /^copy-item\s+lista\.txt\s+\.\.\\m[uú]sica\\?$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Multimedia\\Notas> copy lista.txt ..\\Música\\\n        1 archivo(s) copiado(s).',
  },
  {
    id: 'win-14',
    title: 'Listar archivos y carpetas ocultas',
    os: 'windows',
    module: 'Windows - Creación y Navegación',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: 'C:\\Users\\Alumno',
    mission: 'Muestra todos los archivos del directorio actual, incluyendo archivos ocultos y del sistema.',
    explanation: 'El modificador /a muestra atributos específicos o todos los ficheros ocultos.',
    hint: 'Escribe: dir /a  o  dir /ah',
    validCommandPatterns: [
      /^dir\s+\/a$/i,
      /^dir\s+\/ah$/i,
      /^get-childitem\s+-force$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno> dir /a\n Directorio de C:\\Users\\Alumno\n\n16/11/2026  12:00    <DIR>          .\n16/11/2026  12:00    <DIR>          ..\n16/11/2026  10:15    <DIR>   [H]    .config\n16/11/2026  09:30             1.024 NTUSER.DAT\n16/11/2026  11:45    <DIR>          Documentos',
  },
  {
    id: 'win-15',
    title: 'Renombrar una carpeta',
    os: 'windows',
    module: 'Windows - Creación y Navegación',
    difficulty: 'fácil',
    xpReward: 55,
    startingDir: 'C:\\Users\\Alumno\\Multimedia',
    mission: 'Cambia el nombre de la carpeta "Notas" por "Textos".',
    explanation: 'El comando ren se usa exactamente igual para carpetas que para archivos.',
    hint: 'Escribe: ren Notas Textos',
    validCommandPatterns: [
      /^ren(ame)?\s+notas\s+textos$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Multimedia> ren Notas Textos\n(Carpeta Notas renombrada a Textos)',
  },
  {
    id: 'win-16',
    title: 'Eliminar archivos con comodines (*.txt)',
    os: 'windows',
    module: 'Windows - Eliminación y Limpieza',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: 'C:\\Users\\Alumno\\Multimedia',
    mission: 'Elimina todos los archivos que terminen en .txt dentro de la carpeta Textos.',
    explanation: 'El asterisco (*) actúa como comodín para cualquier cadena de caracteres.',
    hint: 'Escribe: del Textos\\*.txt',
    validCommandPatterns: [
      /^del\s+textos\\\*\.txt$/i,
      /^erase\s+textos\\\*\.txt$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Multimedia> del Textos\\*.txt\n(Archivos .txt eliminados en Textos)',
  },
  {
    id: 'win-17',
    title: 'Crear estructuras de carpetas anidadas',
    os: 'windows',
    module: 'Windows - Creación y Navegación',
    difficulty: 'medio',
    xpReward: 80,
    startingDir: 'C:\\Users\\Alumno',
    mission: 'Crea en una sola línea la ruta completa: Empresa\\RecursosHumanos\\Contratos',
    explanation: 'mkdir crea automáticamente todas las carpetas intermedias que no existan.',
    hint: 'Usa: mkdir Empresa\\RecursosHumanos\\Contratos',
    validCommandPatterns: [
      /^mkdir\s+empresa\\recursoshumanos\\contratos$/i,
      /^md\s+empresa\\recursoshumanos\\contratos$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno> mkdir Empresa\\RecursosHumanos\\Contratos\n(Estructura anidada creada: Empresa -> RecursosHumanos -> Contratos)',
  },
  {
    id: 'win-tree-01',
    title: 'Ver árbol de directorios con archivos',
    os: 'windows',
    module: 'Windows - Inspección y Atributos',
    difficulty: 'fácil',
    xpReward: 65,
    startingDir: 'C:\\Users\\Alumno\\Empresa',
    mission: 'Visualiza la estructura gráfica en árbol de la carpeta actual incluyendo los nombres de los archivos.',
    explanation: 'El comando "tree" dibuja el árbol de carpetas. Con el parámetro /f muestra también los archivos en cada rama.',
    hint: 'Escribe: tree /f',
    validCommandPatterns: [
      /^tree\s+\/f$/i,
      /^tree$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Empresa> tree /f\nEstructura de carpetas para el volumen OS\nNúmero de serie del volumen: 84B2-79A1\nC:\\USERS\\ALUMNO\\EMPRESA\n├───Finanzas\n│   └───Informes\n│           balance_2026.xlsx\n└───RecursosHumanos\n    └───Contratos\n            contrato_dam.pdf',
  },
  {
    id: 'win-attrib-01',
    title: 'Ocultar archivo con attrib',
    os: 'windows',
    module: 'Windows - Inspección y Atributos',
    difficulty: 'medio',
    xpReward: 75,
    startingDir: 'C:\\Users\\Alumno\\Documentos',
    mission: 'Asigna el atributo de archivo oculto al archivo "claves.txt" usando el comando attrib.',
    explanation: 'En Windows, "attrib +h archivo" añade el atributo Hidden (oculto). Para quitarlo se usaría "-h".',
    hint: 'Escribe: attrib +h claves.txt',
    validCommandPatterns: [
      /^attrib\s+\+h\s+claves\.txt$/i,
      /^attrib\s+claves\.txt\s+\+h$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Documentos> attrib +h claves.txt\n(Atributo [H] Oculto asignado a claves.txt)',
  },
  {
    id: 'win-attrib-02',
    title: 'Protección contra escritura (+r)',
    os: 'windows',
    module: 'Windows - Inspección y Atributos',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: 'C:\\Users\\Alumno\\Documentos',
    mission: 'Marca el archivo "claves.txt" como de solo lectura usando attrib.',
    explanation: 'attrib +r activa el atributo Read-Only (Solo Lectura) protegiendo el archivo de modificaciones.',
    hint: 'Escribe: attrib +r claves.txt',
    validCommandPatterns: [
      /^attrib\s+\+r\s+claves\.txt$/i,
      /^attrib\s+claves\.txt\s+\+r$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Documentos> attrib +r claves.txt\n(Atributo [R] Solo Lectura asignado a claves.txt)',
  },
  {
    id: 'win-pipe-01',
    title: 'Filtrar texto en Windows con findstr',
    os: 'windows',
    module: 'Windows - Redirecciones y Filtros',
    difficulty: 'medio',
    xpReward: 80,
    startingDir: 'C:\\Users\\Alumno',
    mission: 'Muestra por pantalla únicamente las líneas que contengan la palabra "ERROR" dentro del archivo "registro.log".',
    explanation: 'findstr es la herramienta nativa de Windows equivalente a grep para filtrar texto.',
    hint: 'Usa: findstr "ERROR" registro.log  o  type registro.log | findstr "ERROR"',
    validCommandPatterns: [
      /^findstr\s+["']?ERROR["']?\s+registro\.log$/i,
      /^type\s+registro\.log\s+\|\s+findstr\s+["']?ERROR["']?$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno> findstr "ERROR" registro.log\n[2026-11-16 10:14:02] ERROR: Fallo de autenticación en puerto 22\n[2026-11-16 11:05:43] ERROR: Disco secundario no montado',
  },
  {
    id: 'win-redir-01',
    title: 'Redirigir listado limpio a un archivo',
    os: 'windows',
    module: 'Windows - Redirecciones y Filtros',
    difficulty: 'medio',
    xpReward: 75,
    startingDir: 'C:\\Users\\Alumno\\Desktop',
    mission: 'Genera una lista en formato simple (/b) de todos los archivos y guárdala en un fichero llamado "catalogo.txt".',
    explanation: 'El parámetro /b de dir omite encabezados y resúmenes. Con > se canaliza hacia un nuevo archivo.',
    hint: 'Escribe: dir /b > catalogo.txt',
    validCommandPatterns: [
      /^dir\s+\/b\s*>\s*catalogo\.txt$/i,
      /^dir\s*>\s*catalogo\.txt$/i
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop> dir /b > catalogo.txt\n(Salida redirigida a catalogo.txt)',
  },
  {
    id: 'win-disk-01',
    title: 'Chequeo de disco en Windows (chkdsk)',
    os: 'windows',
    module: 'Windows - Almacenamiento y Sistema',
    difficulty: 'medio',
    xpReward: 80,
    startingDir: 'C:\\Windows\\system32',
    mission: 'Ejecuta el verificador de volumen y sistema de archivos de la unidad C: en modo solo lectura.',
    explanation: 'chkdsk C: examina metadatos del sistema de archivos NTFS/FAT sin modificar sectores.',
    hint: 'Escribe: chkdsk C:',
    validCommandPatterns: [
      /^chkdsk\s+c:?$/i,
      /^chkdsk$/i
    ],
    simulatedOutput: 'C:\\Windows\\system32> chkdsk C:\nEl tipo del sistema de archivos es NTFS.\nEtiqueta de volumen: OS.\nEtapa 1: Examen de la estructura básica del sistema de archivos...\nEtapa 2: Examen de la vinculación de nombres de archivo...\nEtapa 3: Examen de los descriptores de seguridad...\nWindows ha comprobado el sistema de archivos y no ha encontrado problemas.',
  },

  // =========================================================================
  // WINDOWS - COMANDOS COMBINADOS (2 COMANDOS - TEMARIO UD3)
  // =========================================================================
  {
    id: 'win-comb-01',
    title: 'Crear carpeta y acceder a ella (mkdir && cd)',
    os: 'windows',
    module: 'Windows - Comandos Combinados (UD3)',
    difficulty: 'fácil',
    xpReward: 75,
    startingDir: 'C:\\Users\\Alumno\\Desktop',
    mission: 'En una sola línea, crea una carpeta llamada "Practicas" y entra inmediatamente dentro de ella.',
    explanation: 'En CMD puedes encadenar dos órdenes con && (la segunda solo se ejecuta si la primera tiene éxito) o con &.',
    hint: 'Escribe: mkdir Practicas && cd Practicas',
    validCommandPatterns: [
      /^(mkdir|md)\s+["']?practicas["']?\s*&&?\s*cd\s+(\.\\)?["']?practicas["']?\\?$/i,
      /^new-item\s+-itemtype\s+directory\s+(-name\s+)?["']?practicas["']?\s*;\s*(set-location|cd)\s+(\.\\)?["']?practicas["']?\\?$/i,
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Desktop> mkdir Practicas && cd Practicas\nC:\\Users\\Alumno\\Desktop\\Practicas>\n(Carpeta Practicas creada y seleccionada como directorio activo)',
  },
  {
    id: 'win-comb-02',
    title: 'Crear archivo vacío y aplicar atributos (type nul > && attrib)',
    os: 'windows',
    module: 'Windows - Comandos Combinados (UD3)',
    difficulty: 'medio',
    xpReward: 90,
    startingDir: 'C:\\Users\\Alumno\\Proyecto',
    mission: 'Crea un archivo vacío llamado "secreto.txt" usando redirección y, en la misma línea, aplícale los atributos de oculto (+h) y solo lectura (+r).',
    explanation: 'type nul > archivo.txt crea un fichero de 0 bytes y attrib +h +r protege el archivo como oculto y de solo lectura.',
    hint: 'Usa: type nul > secreto.txt && attrib +h +r secreto.txt',
    validCommandPatterns: [
      /^(type\s+nul|echo\.)\s*>\s*["']?secreto\.txt["']?\s*&&?\s*attrib\s+(\+h\s+\+r|\+r\s+\+h)\s+["']?secreto\.txt["']?$/i,
      /^(type\s+nul|echo\.)\s*>\s*["']?secreto\.txt["']?\s*&&?\s*attrib\s+["']?secreto\.txt["']?\s+(\+h\s+\+r|\+r\s+\+h)$/i,
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Proyecto> type nul > secreto.txt && attrib +h +r secreto.txt\n(Archivo secreto.txt creado y marcado con atributos [R] Solo lectura y [H] Oculto)',
  },
  {
    id: 'win-comb-03',
    title: 'Buscar en subdirectorios y filtrar con tubería (dir /s | findstr)',
    os: 'windows',
    module: 'Windows - Comandos Combinados (UD3)',
    difficulty: 'medio',
    xpReward: 90,
    startingDir: 'C:\\Users\\Alumno\\Documentos',
    mission: 'Lista recursivamente todos los archivos de los subdirectorios (dir /s) y filtra la salida con una tubería (|) usando findstr para mostrar solo las líneas que contengan ".pdf".',
    explanation: 'La tubería | conecta la salida de dir /s directamente a la entrada de findstr para filtrar patrones en CMD.',
    hint: 'Escribe: dir /s | findstr ".pdf"',
    validCommandPatterns: [
      /^dir\s+(\/s(\s+\/b)?|\/b\s+\/s)\s*\|\s*(findstr|find)(\s+\/i)?\s+["']?\.?pdf["']?$/i,
      /^(get-childitem|gci|dir)\s+-recurse\s*\|\s*(select-string|findstr)\s+["']?\.?pdf["']?$/i,
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Documentos> dir /s | findstr ".pdf"\n14/12/2026  09:10           428.120 UD3_Gestion_Archivos.pdf\n14/12/2026  09:15           215.400 Practica_Comandos_CMD.pdf',
  },
  {
    id: 'win-comb-04',
    title: 'Visualizar archivo y ordenar su contenido (type | sort)',
    os: 'windows',
    module: 'Windows - Comandos Combinados (UD3)',
    difficulty: 'medio',
    xpReward: 85,
    startingDir: 'C:\\Users\\Alumno\\Clase',
    mission: 'Muestra el contenido del archivo "alumnos.txt" y envíalo mediante una tubería (|) al comando sort para ordenarlo alfabéticamente.',
    explanation: 'type vuelca el contenido del fichero a la salida estándar y sort ordena las líneas recibidas por la tubería.',
    hint: 'Escribe: type alumnos.txt | sort',
    validCommandPatterns: [
      /^type\s+["']?alumnos\.txt["']?\s*\|\s*sort(\s+\/r)?$/i,
      /^(get-content|gc|cat)\s+["']?alumnos\.txt["']?\s*\|\s*(sort-object|sort)$/i,
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Clase> type alumnos.txt | sort\nAlba Martínez\nCarlos Gómez\nLaura Pérez\nMarc Ramos',
  },
  {
    id: 'win-comb-05',
    title: 'Copiar archivo a Backup y renombrar la copia (copy && ren)',
    os: 'windows',
    module: 'Windows - Comandos Combinados (UD3)',
    difficulty: 'medio',
    xpReward: 95,
    startingDir: 'C:\\Users\\Alumno\\Proyecto',
    mission: 'Copia el archivo "plantilla.txt" dentro de la carpeta "Backup" y, en la misma línea, renombra la copia "Backup\\plantilla.txt" a "entrega.txt".',
    explanation: 'copy duplica el archivo al destino y ren cambia su nombre indicando solo el nuevo nombre en el segundo argumento.',
    hint: 'Usa: copy plantilla.txt Backup && ren Backup\\plantilla.txt entrega.txt',
    validCommandPatterns: [
      /^copy\s+["']?plantilla\.txt["']?\s+["']?backup[\\/]?["']?\s*&&?\s*ren(ame)?\s+["']?backup[\\/]plantilla\.txt["']?\s+["']?entrega\.txt["']?$/i,
      /^copy-item\s+["']?plantilla\.txt["']?\s+["']?backup[\\/]?["']?\s*;\s*rename-item\s+["']?backup[\\/]plantilla\.txt["']?\s+["']?entrega\.txt["']?$/i,
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Proyecto> copy plantilla.txt Backup && ren Backup\\plantilla.txt entrega.txt\n        1 archivo(s) copiado(s).\n(Copia renombrada a Backup\\entrega.txt)',
  },
  {
    id: 'win-comb-06',
    title: 'Clonar estructura de carpetas y verificar árbol (xcopy && tree)',
    os: 'windows',
    module: 'Windows - Comandos Combinados (UD3)',
    difficulty: 'avanzado',
    xpReward: 110,
    startingDir: 'C:\\Users\\Alumno\\Datos',
    mission: 'Copia toda la estructura de directorios y archivos de "Origen" a "Destino" con xcopy (usando /e /i) y, en la misma orden, verifica el resultado mostrando el árbol de "Destino" con tree.',
    explanation: 'xcopy con /e copia subdirectorios (incluso vacíos) y /i asume que el destino es un directorio; tree dibuja la jerarquía resultante.',
    hint: 'Escribe: xcopy Origen Destino /e /i && tree Destino',
    validCommandPatterns: [
      /^xcopy\s+["']?origen["']?\s+["']?destino["']?\s+(\/[seihct](\s+\/[seihct])*)\s*&&?\s*tree(\s+\/f)?\s+["']?destino["']?\\?$/i,
      /^xcopy\s+(\/[seihct](\s+\/[seihct])*)\s+["']?origen["']?\s+["']?destino["']?\s*&&?\s*tree(\s+\/f)?\s+["']?destino["']?\\?$/i,
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Datos> xcopy Origen Destino /e /i && tree Destino\nOrigen\\Docs\\tema3.txt\nOrigen\\Scripts\\inicio.bat\n2 archivo(s) copiado(s)\nListado de rutas de carpetas\nC:\\USERS\\ALUMNO\\DATOS\\DESTINO\n├───Docs\n└───Scripts',
  },
  {
    id: 'win-comb-07',
    title: 'Desproteger archivo y eliminarlo (attrib && del)',
    os: 'windows',
    module: 'Windows - Comandos Combinados (UD3)',
    difficulty: 'avanzado',
    xpReward: 105,
    startingDir: 'C:\\Users\\Alumno\\Temporal',
    mission: 'Quita los atributos de solo lectura (-r) y oculto (-h) al archivo "bloqueado.txt" y elimínalo inmediatamente en una sola línea.',
    explanation: 'del no puede borrar archivos marcados como solo lectura u ocultos sin retirar antes esos atributos mediante attrib -r -h.',
    hint: 'Escribe: attrib -r -h bloqueado.txt && del bloqueado.txt',
    validCommandPatterns: [
      /^attrib\s+(-r\s+-h|-h\s+-r)\s+["']?bloqueado\.txt["']?\s*&&?\s*(del|erase)\s+["']?bloqueado\.txt["']?$/i,
      /^attrib\s+["']?bloqueado\.txt["']?\s+(-r\s+-h|-h\s+-r)\s*&&?\s*(del|erase)\s+["']?bloqueado\.txt["']?$/i,
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Temporal> attrib -r -h bloqueado.txt && del bloqueado.txt\n(Atributos R y H retirados. Archivo bloqueado.txt eliminado definitivamente)',
  },
  {
    id: 'win-comb-08',
    title: 'Mover lote de archivos .txt y listar destino (move && dir)',
    os: 'windows',
    module: 'Windows - Comandos Combinados (UD3)',
    difficulty: 'fácil',
    xpReward: 80,
    startingDir: 'C:\\Users\\Alumno\\Descargas',
    mission: 'Mueve todos los archivos con extensión .txt hacia la carpeta "Textos" y lista inmediatamente el contenido de "Textos" en la misma línea.',
    explanation: 'El comodín *.txt selecciona todos los archivos de texto y al encadenar && dir Textos confirmas al instante el traslado.',
    hint: 'Escribe: move *.txt Textos && dir Textos',
    validCommandPatterns: [
      /^move\s+\*\.txt\s+(\.\\)?["']?textos["']?\\?\s*&&?\s*dir\s+(\.\\)?["']?textos["']?\\?$/i,
      /^move-item\s+\*\.txt\s+(\.\\)?["']?textos["']?\\?\s*;\s*(get-childitem|dir|ls)\s+(\.\\)?["']?textos["']?\\?$/i,
    ],
    simulatedOutput: 'C:\\Users\\Alumno\\Descargas> move *.txt Textos && dir Textos\n        3 archivo(s) movido(s).\n Directorio de C:\\Users\\Alumno\\Descargas\\Textos\n14/12/2026  09:20               512 apuntes.txt\n14/12/2026  09:20             1.024 comandos.txt\n14/12/2026  09:20               256 notas.txt',
  },

  // =========================================================================
  // LINUX (Bash) - TEMARIO COMPLETO UD3 & PRÁCTICAS IES BENIGASLO
  // =========================================================================
  {
    id: 'linux-01',
    title: 'Crear un archivo de tamaño 0',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'fácil',
    xpReward: 50,
    startingDir: '/home/usuario',
    mission: 'Crea un archivo vacío de tamaño 0 llamado "arch_tam0".',
    explanation: 'El comando "touch" actualiza la marca temporal de un archivo o lo crea vacío si no existe.',
    hint: 'Escribe: touch arch_tam0',
    validCommandPatterns: [
      /^touch\s+arch_tam0$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ touch arch_tam0\n(Archivo creado: -rw-r--r-- 1 usuario usuario 0 bytes arch_tam0)',
  },
  {
    id: 'linux-02',
    title: 'Listar directorio bin',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'fácil',
    xpReward: 50,
    startingDir: '/home/usuario',
    mission: 'Lista todos los archivos y ejecutables del directorio /bin.',
    explanation: 'El comando ls muestra los ficheros del directorio indicado como argumento.',
    hint: 'Usa: ls /bin',
    validCommandPatterns: [
      /^ls\s+\/bin\/?$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ ls /bin\nbash  cat  chmod  cp  date  grep  kill  ls  mkdir  mv  pwd  rm  rmdir  touch  wc',
  },
  {
    id: 'linux-03',
    title: 'Listado en orden inverso con filtro',
    os: 'linux',
    module: 'Linux - Filtros y Comodines',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: '/home/usuario',
    mission: 'Lista los archivos de /etc que empiecen por "t" en orden inverso.',
    explanation: 'El modificador -r invierte el orden alfabético del listado.',
    hint: 'Escribe: ls -r /etc/t*',
    validCommandPatterns: [
      /^ls\s+-r\s+\/etc\/t\*$/,
      /^ls\s+\/etc\/t\*\s+-r$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ ls -r /etc/t*\n/etc/tzdata  /etc/terminfo  /etc/timezone  /etc/tar.conf',
  },
  {
    id: 'linux-04',
    title: 'Comodines de longitud fija (?)',
    os: 'linux',
    module: 'Linux - Filtros y Comodines',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: '/home/usuario',
    mission: 'Lista los archivos de /dev que empiecen por "tty" y tengan exactamente 5 caracteres de longitud total.',
    explanation: 'Cada carácter "?" representa exactamente un carácter cualquiera (tty + ?? = 5 caracteres).',
    hint: 'Escribe: ls /dev/tty??',
    validCommandPatterns: [
      /^ls\s+\/dev\/tty\?\?$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ ls /dev/tty??\n/dev/tty10  /dev/tty11  /dev/tty12  /dev/tty20  /dev/tty63',
  },
  {
    id: 'linux-05',
    title: 'Rangos de caracteres entre corchetes []',
    os: 'linux',
    module: 'Linux - Filtros y Comodines',
    difficulty: 'medio',
    xpReward: 75,
    startingDir: '/home/usuario',
    mission: 'Lista los dispositivos de /dev que empiecen por "tty" y acaben en 1, 2, 3 o 4.',
    explanation: 'Los corchetes [1-4] coinciden con cualquier dígito dentro del rango.',
    hint: 'Usa: ls /dev/tty[1-4]  o  ls /dev/tty[1,2,3,4]',
    validCommandPatterns: [
      /^ls\s+\/dev\/tty\[1-4\]$/,
      /^ls\s+\/dev\/tty\[1,2,3,4\]$/,
      /^ls\s+\/dev\/tty\*\[1-4\]$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ ls /dev/tty[1-4]\n/dev/tty1  /dev/tty2  /dev/tty3  /dev/tty4',
  },
  {
    id: 'linux-06',
    title: 'Listar todo con detalle y archivos ocultos',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: '/home/usuario',
    mission: 'Lista todos los archivos, incluidos los ocultos y detalles de permisos, del directorio raíz (/).',
    explanation: 'Las opciones -l (long format) y -a (all) son las más utilizadas por los administradores.',
    hint: 'Usa: ls -la /  o  ls -al /',
    validCommandPatterns: [
      /^ls\s+(-la|-al|-l\s+-a|-a\s+-l)\s+\/\/?$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ ls -la /\ntotal 64\ndrwxr-xr-x  18 root root  4096 nov 16 00:00 .\ndrwxr-xr-x  18 root root  4096 nov 16 00:00 ..\nlrwxrwxrwx   1 root root     7 nov 16 00:00 bin -> usr/bin\ndrwxr-xr-x   2 root root  4096 nov 16 00:00 boot\ndrwxr-xr-x  14 root root  3120 nov 16 00:00 dev\ndrwxr-xr-x 115 root root 12288 nov 16 00:00 etc\ndrwxr-xr-x   3 root root  4096 nov 16 00:00 home\ndrwx------   2 root root 16384 nov 16 00:00 root\ndrwxrwxrwt  10 root root  4096 nov 16 00:00 tmp',
  },
  {
    id: 'linux-ls-size',
    title: 'Listar archivos ordenados por tamaño (ls -S)',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: '/var/log',
    mission: 'Muestra en formato largo (-l) los archivos de /var/log ordenados por tamaño (-S) de mayor a menor.',
    explanation: 'El parámetro -S de ls ordena los ficheros según el tamaño que ocupan en disco.',
    hint: 'Escribe: ls -lS  o  ls -l -S',
    validCommandPatterns: [
      /^ls\s+(-lS|-Sl|-l\s+-S|-S\s+-l)(\s+\/var\/log)?$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:/var/log$ ls -lS\ntotal 1840\n-rw-r-----  1 syslog adm 854012 nov 16 12:00 syslog\n-rw-r-----  1 syslog adm 312040 nov 16 11:30 auth.log\n-rw-r--r--  1 root   root 124500 nov 16 10:00 dpkg.log',
  },
  {
    id: 'linux-09',
    title: 'Navegación y verificación de ruta',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'fácil',
    xpReward: 50,
    startingDir: '/home/usuario',
    mission: 'Cámbiate al directorio temporal /tmp y muestra tu ruta actual de trabajo.',
    explanation: '"cd /tmp" cambia de directorio y "pwd" (print working directory) imprime la ruta absoluta.',
    hint: 'Escribe: cd /tmp && pwd  o  cd /tmp; pwd',
    validCommandPatterns: [
      /^cd\s+\/tmp\s*(&&|;)\s*pwd$/,
      /^cd\s+\/tmp$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ cd /tmp && pwd\n/tmp',
  },
  {
    id: 'linux-11',
    title: 'Volver al directorio personal HOME',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'fácil',
    xpReward: 50,
    startingDir: '/var/log',
    mission: 'Desde /var/log, vuelve con un solo comando al directorio de tu usuario ($HOME).',
    explanation: 'Ejecutar simplemente "cd" sin parámetros te lleva directamente a tu carpeta personal.',
    hint: 'Escribe: cd  (o cd ~)',
    validCommandPatterns: [
      /^cd$/,
      /^cd\s+~$/,
      /^cd\s+\$HOME$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:/var/log$ cd\nusuario@ies-benigaslo:~$ pwd\n/home/usuario',
  },
  {
    id: 'linux-12',
    title: 'Creación de árbol anidado con mkdir -p',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'medio',
    xpReward: 80,
    startingDir: '/home/usuario',
    mission: 'Crea dentro del directorio PRUEBA la subcarpeta anidada: PRUEBA/dir3/dir31/dir311',
    explanation: 'El modificador -p (parents) genera todos los directorios padres si no existen sin dar error.',
    hint: 'Usa: mkdir -p PRUEBA/dir3/dir31/dir311',
    validCommandPatterns: [
      /^mkdir\s+-p\s+PRUEBA\/dir3\/dir31\/dir311\/?$/,
      /^mkdir\s+-p\s+~\/PRUEBA\/dir3\/dir31\/dir311\/?$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ mkdir -p PRUEBA/dir3/dir31/dir311\n(Árbol de directorios creado: PRUEBA -> dir3 -> dir31 -> dir311)',
  },
  {
    id: 'linux-13',
    title: 'Copiar un archivo del sistema a tu carpeta',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: '/home/usuario',
    mission: 'Copia el archivo /etc/motd a un nuevo archivo llamado "mensaje" dentro de tu carpeta PRUEBA.',
    explanation: '"cp origen destino" copia ficheros conservando el archivo original.',
    hint: 'Usa: cp /etc/motd PRUEBA/mensaje  (o ~/PRUEBA/mensaje)',
    validCommandPatterns: [
      /^cp\s+\/etc\/motd\s+(~\/)?PRUEBA\/mensaje$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ cp /etc/motd PRUEBA/mensaje\n(Archivo copiado: PRUEBA/mensaje)',
  },
  {
    id: 'linux-cp-preserve',
    title: 'Copiar preservando atributos y fecha (cp -p)',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'medio',
    xpReward: 75,
    startingDir: '/home/usuario',
    mission: 'Copia "archivo1.txt" a "archivo_respaldo.txt" manteniendo intacta la fecha de modificación original (-p).',
    explanation: 'cp -p (preserve) copia conservando marcas de tiempo, propietario y permisos originales.',
    hint: 'Escribe: cp -p archivo1.txt archivo_respaldo.txt',
    validCommandPatterns: [
      /^cp\s+-p\s+archivo1\.txt\s+archivo_respaldo\.txt$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ cp -p archivo1.txt archivo_respaldo.txt\n(Archivo copiado manteniendo marcas temporales y permisos)',
  },
  {
    id: 'linux-18',
    title: 'Ocultar un archivo en Linux',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'medio',
    xpReward: 65,
    startingDir: '/home/usuario/PRUEBA',
    mission: 'Oculta el archivo "mensaje" renombrándolo a ".mensaje".',
    explanation: 'En Linux, cualquier archivo o directorio que empiece por un punto (.) se considera oculto.',
    hint: 'Escribe: mv mensaje .mensaje',
    validCommandPatterns: [
      /^mv\s+mensaje\s+\.mensaje$/,
      /^mv\s+\.\/mensaje\s+\.\/\.mensaje$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~/PRUEBA$ mv mensaje .mensaje\n(Archivo ocultado con éxito)',
  },
  {
    id: 'linux-19',
    title: 'Eliminar un directorio con contenido',
    os: 'linux',
    module: 'Linux - Archivos y Navegación',
    difficulty: 'medio',
    xpReward: 75,
    startingDir: '/home/usuario/PRUEBA',
    mission: 'Elimina el directorio "dir1" y todo lo que contenga de forma recursiva.',
    explanation: 'El comando rm con el parámetro -r (o -rf) elimina carpetas completas.',
    hint: 'Usa: rm -r dir1  o  rm -rf dir1',
    validCommandPatterns: [
      /^rm\s+(-r|-rf|-fr)\s+dir1\/?$/,
      /^rm\s+(-r|-rf|-fr)\s+\.\/dir1\/?$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~/PRUEBA$ rm -rf dir1\n(Directorio dir1 eliminado recursivamente)',
  },
  {
    id: 'linux-view-head',
    title: 'Visualizar las primeras líneas (head)',
    os: 'linux',
    module: 'Linux - Visualización de Archivos',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: '/home/usuario',
    mission: 'Muestra las primeras 5 líneas del archivo "/etc/passwd" usando el comando head.',
    explanation: 'head imprime las primeras líneas de un archivo (por defecto 10; con -n 5 especifica cinco).',
    hint: 'Escribe: head -n 5 /etc/passwd',
    validCommandPatterns: [
      /^head\s+(-n\s*5|-5)\s+\/etc\/passwd$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ head -n 5 /etc/passwd\nroot:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nbin:x:2:2:bin:/bin:/usr/sbin/nologin\nsys:x:3:3:sys:/dev:/usr/sbin/nologin\nsync:x:4:65534:sync:/bin:/bin/sync',
  },
  {
    id: 'linux-view-tail',
    title: 'Visualizar las últimas líneas (tail)',
    os: 'linux',
    module: 'Linux - Visualización de Archivos',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: '/home/usuario',
    mission: 'Muestra las últimas 3 líneas del archivo "/var/log/syslog" usando el comando tail.',
    explanation: 'tail muestra el final de un archivo. Con -n 3 imprime exactamente las últimas 3 líneas.',
    hint: 'Escribe: tail -n 3 /var/log/syslog',
    validCommandPatterns: [
      /^tail\s+(-n\s*3|-3)\s+\/var\/log\/syslog$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ tail -n 3 /var/log/syslog\nNov 16 14:20:01 ies-benigaslo CRON[2040]: (root) CMD (/usr/local/bin/backup.sh)\nNov 16 14:21:15 ies-benigaslo systemd[1]: Started User Manager for UID 1000.\nNov 16 14:22:00 ies-benigaslo kernel: [ 450.210] usb 1-1: reset high-speed USB device',
  },
  {
    id: 'linux-24',
    title: 'Creación de enlace simbólico (Soft link)',
    os: 'linux',
    module: 'Linux - Enlaces y Permisos',
    difficulty: 'avanzado',
    xpReward: 90,
    startingDir: '/home/usuario',
    mission: 'Crea un enlace simbólico llamado "enlace_datos" que apunte al archivo "/var/log/syslog".',
    explanation: 'El modificador -s crea un soft link (acceso directo en Unix). Sin -s crearía un enlace duro (hard link).',
    hint: 'Usa: ln -s /var/log/syslog enlace_datos',
    validCommandPatterns: [
      /^ln\s+-s\s+\/var\/log\/syslog\s+enlace_datos$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ ln -s /var/log/syslog enlace_datos\n(Enlace creado: enlace_datos -> /var/log/syslog)',
  },
  {
    id: 'linux-29',
    title: 'Gestión de permisos simbólicos con chmod',
    os: 'linux',
    module: 'Linux - Enlaces y Permisos',
    difficulty: 'avanzado',
    xpReward: 95,
    startingDir: '/home/usuario',
    mission: 'Quita los permisos de escritura a todos (usuario, grupo y otros) en la carpeta "segura".',
    explanation: 'En notación simbólica: a-w (all minus write) o ugo-w. En octal suele ser chmod 555.',
    hint: 'Usa: chmod a-w segura  o  chmod u-w,g-w,o-w segura',
    validCommandPatterns: [
      /^chmod\s+(a-w|ugo-w|u-w,g-w,o-w|555)\s+segura\/?$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ chmod a-w segura\n(Permisos actualizados: dr-xr-xr-x 2 usuario usuario segura)',
  },
  {
    id: 'linux-chmod-octal',
    title: 'Permisos en notación octal (755)',
    os: 'linux',
    module: 'Linux - Enlaces y Permisos',
    difficulty: 'medio',
    xpReward: 85,
    startingDir: '/home/usuario',
    mission: 'Asigna permisos 755 (lectura, escritura y ejecución para el dueño; lectura y ejecución para los demás) al script "deploy.sh".',
    explanation: '7 = rwx (4+2+1), 5 = r-x (4+0+1). Es el permiso estándar de ejecutables y scripts en Linux.',
    hint: 'Escribe: chmod 755 deploy.sh',
    validCommandPatterns: [
      /^chmod\s+755\s+deploy\.sh$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ chmod 755 deploy.sh\n-rwxr-xr-x 1 usuario usuario 1240 nov 16 12:00 deploy.sh',
  },
  {
    id: 'linux-pipe-01',
    title: 'Tuberías (Pipes): Conteo de procesos o archivos',
    os: 'linux',
    module: 'Linux - Tuberías y Redirecciones',
    difficulty: 'medio',
    xpReward: 80,
    startingDir: '/home/usuario',
    mission: 'Conecta mediante una tubería (|) el listado de archivos de /etc con el comando wc para contar cuántas entradas hay.',
    explanation: 'La barra vertical (|) canaliza la salida estándar del primer comando como entrada del segundo.',
    hint: 'Escribe: ls /etc | wc -l',
    validCommandPatterns: [
      /^ls\s+\/etc\/?\s*\|\s*wc\s+-l$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ ls /etc | wc -l\n184',
  },
  {
    id: 'linux-cut-01',
    title: 'Extraer columnas de texto con cut',
    os: 'linux',
    module: 'Linux - Filtros y Procesamiento',
    difficulty: 'medio',
    xpReward: 85,
    startingDir: '/home/usuario',
    mission: 'Extrae únicamente el primer campo (los nombres de usuario) del archivo /etc/passwd usando dos puntos (:) como delimitador.',
    explanation: 'cut -d: -f1 define los dos puntos como separador (-d) y selecciona la columna 1 (-f1).',
    hint: 'Escribe: cut -d: -f1 /etc/passwd',
    validCommandPatterns: [
      /^cut\s+-d\s*:\s*-f\s*1\s+\/etc\/passwd$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ cut -d: -f1 /etc/passwd\nroot\ndaemon\nbin\nsys\nsync\ngames\nusuario',
  },
  {
    id: 'linux-sort-01',
    title: 'Ordenar líneas alfabéticamente con sort',
    os: 'linux',
    module: 'Linux - Filtros y Procesamiento',
    difficulty: 'fácil',
    xpReward: 65,
    startingDir: '/home/usuario',
    mission: 'Ordena alfabéticamente el contenido del archivo "alumnos.txt" y muéstralo por pantalla.',
    explanation: 'El comando sort ordena las líneas de texto en orden ASCII / alfabético estándar.',
    hint: 'Escribe: sort alumnos.txt',
    validCommandPatterns: [
      /^sort\s+alumnos\.txt$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ sort alumnos.txt\nAlejandro Martínez\nBeatriz Navarro\nCarlos Gómez\nDaniela Soler\nElena Valls',
  },
  {
    id: 'linux-grep-01',
    title: 'Filtrado de texto con grep',
    os: 'linux',
    module: 'Linux - Filtros y Procesamiento',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: '/home/usuario',
    mission: 'Busca todas las líneas que contengan la palabra "cat" dentro del archivo "diccionario.txt".',
    explanation: 'grep busca patrones y cadenas de texto dentro de archivos o flujos de entrada.',
    hint: 'Escribe: grep "cat" diccionario.txt  (o grep cat diccionario.txt)',
    validCommandPatterns: [
      /^grep\s+["']?cat["']?\s+diccionario\.txt$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ grep "cat" diccionario.txt\nAlcatraz/M\nDecatur/M\nHecate/M\ncatastrophe/S\nscattered/U',
  },
  {
    id: 'linux-grep-inverse',
    title: 'Búsqueda inversa con grep -v',
    os: 'linux',
    module: 'Linux - Filtros y Procesamiento',
    difficulty: 'medio',
    xpReward: 75,
    startingDir: '/home/usuario',
    mission: 'Muestra todas las líneas del archivo "servicios.conf" que NO contengan comentarios (#).',
    explanation: 'El modificador -v invierte el sentido de búsqueda, mostrando las líneas que no coinciden.',
    hint: 'Escribe: grep -v "#" servicios.conf',
    validCommandPatterns: [
      /^grep\s+-v\s+["']?#["']?\s+servicios\.conf$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ grep -v "#" servicios.conf\nPORT=8080\nHOST=0.0.0.0\nMAX_CONN=500\nSSL_ENABLE=true',
  },
  {
    id: 'linux-wc-01',
    title: 'Conteo de líneas con wc',
    os: 'linux',
    module: 'Linux - Filtros y Procesamiento',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: '/home/usuario',
    mission: 'Cuenta cuántas líneas contiene el archivo "archivo1.txt" utilizando el comando wc.',
    explanation: 'El parámetro -l (lines) indica a wc que solo imprima el total de saltos de línea.',
    hint: 'Escribe: wc -l archivo1.txt',
    validCommandPatterns: [
      /^wc\s+-l\s+archivo1\.txt$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ wc -l archivo1.txt\n42 archivo1.txt',
  },
  {
    id: 'linux-find-01',
    title: 'Búsqueda por nombre con find',
    os: 'linux',
    module: 'Linux - Búsqueda y Localización',
    difficulty: 'medio',
    xpReward: 80,
    startingDir: '/home/usuario',
    mission: 'Busca dentro de /var todos los archivos que terminen con la extensión ".log".',
    explanation: '"find ruta -name patron" busca de forma recursiva a partir del directorio especificado.',
    hint: 'Usa: find /var -name "*.log"',
    validCommandPatterns: [
      /^find\s+\/var\/?\s+-name\s+["']?\*\.log["']?$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ find /var -name "*.log"\n/var/log/dpkg.log\n/var/log/auth.log\n/var/log/syslog\n/var/log/boot.log\n/var/log/nginx/access.log',
  },
  {
    id: 'linux-find-size',
    title: 'Búsqueda por tamaño con find',
    os: 'linux',
    module: 'Linux - Búsqueda y Localización',
    difficulty: 'avanzado',
    xpReward: 85,
    startingDir: '/home/usuario',
    mission: 'Busca en /var/log todos los archivos que pesen más de 1 Megabyte (+1M).',
    explanation: 'El parámetro -size +1M filtra ficheros por encima del tamaño indicado.',
    hint: 'Escribe: find /var/log -size +1M',
    validCommandPatterns: [
      /^find\s+\/var\/log\/?\s+-size\s+\+1M$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ find /var/log -size +1M\n/var/log/journal/system.journal\n/var/log/syslog.1',
  },
  {
    id: 'linux-disk-01',
    title: 'Inspeccionar espacio libre en disco',
    os: 'linux',
    module: 'Linux - Almacenamiento y RAID',
    difficulty: 'fácil',
    xpReward: 60,
    startingDir: '/home/usuario',
    mission: 'Comprueba el espacio libre y ocupado en todos los sistemas de archivos montados en formato legible para humanos.',
    explanation: 'df (disk free) con la opción -h (human readable) muestra los tamaños en MB y GB.',
    hint: 'Escribe: df -h',
    validCommandPatterns: [
      /^df\s+-h$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ df -h\nS.ficheros     Tamaño Usados Disp Uso% Montado en\nudev             3,9G      0  3,9G   0% /dev\ntmpfs            792M   1,6M  790M   1% /run\n/dev/sda1        117G    32G   80G  29% /\ntmpfs            3,9G      0  3,9G   0% /dev/shm',
  },
  {
    id: 'linux-disk-02',
    title: 'Comprobar tamaño ocupado por una carpeta (du)',
    os: 'linux',
    module: 'Linux - Almacenamiento y RAID',
    difficulty: 'medio',
    xpReward: 70,
    startingDir: '/home/usuario',
    mission: 'Calcula el tamaño total resumido (-sh) que ocupa la carpeta /var/log en disco.',
    explanation: 'du (disk usage) con -s (summary) y -h (human readable) muestra la ocupación total sin listar cada subfichero.',
    hint: 'Escribe: du -sh /var/log',
    validCommandPatterns: [
      /^du\s+-sh\s+\/var\/log\/?$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ du -sh /var/log\n428M\t/var/log',
  },
  {
    id: 'linux-lsblk',
    title: 'Listar dispositivos de bloques y particiones',
    os: 'linux',
    module: 'Linux - Almacenamiento y RAID',
    difficulty: 'medio',
    xpReward: 75,
    startingDir: '/home/usuario',
    mission: 'Muestra en forma de árbol los discos y particiones disponibles en la máquina con lsblk.',
    explanation: 'lsblk lista información detallada sobre todos los dispositivos de almacenamiento en bloque.',
    hint: 'Escribe: lsblk',
    validCommandPatterns: [
      /^lsblk$/
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ lsblk\nNAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda      8:0    0  120G  0 disk \n├─sda1   8:1    0  118G  0 part /\n└─sda2   8:2    0    2G  0 part [SWAP]\nsdb      8:16   0  500G  0 disk \n└─sdb1   8:17   0  500G  0 part /mnt/datos',
  },
  {
    id: 'linux-raid1-mdadm',
    title: 'Creación de matriz RAID 1 con mdadm (Actividad RAID)',
    os: 'linux',
    module: 'Linux - Almacenamiento y RAID',
    difficulty: 'avanzado',
    xpReward: 100,
    startingDir: '/home/usuario',
    mission: 'Crea un dispositivo RAID 1 en espejo llamado "/dev/md0" usando dos discos: /dev/sdb1 y /dev/sdc1.',
    explanation: 'mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 /dev/sdc1 inicializa un RAID 1 por software en Linux.',
    hint: 'Usa: mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 /dev/sdc1',
    validCommandPatterns: [
      /^(sudo\s+)?mdadm\s+(--create|-C)\s+\/dev\/md0\s+(--level[=\s](1|mirror|raid1)|-l[=\s]?(1|mirror|raid1))\s+(--raid-devices[=\s]2|-n[=\s]?2)\s+\/dev\/sdb1\s+\/dev\/sdc1$/i,
      /^(sudo\s+)?mdadm\s+(--create|-C)\s+\/dev\/md0\s+(--raid-devices[=\s]2|-n[=\s]?2)\s+(--level[=\s](1|mirror|raid1)|-l[=\s]?(1|mirror|raid1))\s+\/dev\/sdb1\s+\/dev\/sdc1$/i,
      /^(sudo\s+)?mdadm\s+--create\s+\/dev\/md0\s+--level=1\s+--raid-devices=2\s+\/dev\/sdb1\s+\/dev\/sdc1$/i
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb1 /dev/sdc1\nmdadm: Note: checking device /dev/sdb1...\nmdadm: Note: checking device /dev/sdc1...\nmdadm: Defaulting to version 1.2 metadata\nmdadm: array /dev/md0 started.\n(Matriz RAID 1 creada con éxito en /dev/md0 con redundancia en espejo)',
  },
  {
    id: 'linux-tar-01',
    title: 'Empaquetar archivos con tar',
    os: 'linux',
    module: 'Linux - Compresión y Empaquetado',
    difficulty: 'medio',
    xpReward: 85,
    startingDir: '/home/usuario',
    mission: 'Crea un paquete llamado "copia.tar" que contenga todo el directorio "Documentos".',
    explanation: 'tar -cvf archivo.tar directorio (c = create, v = verbose, f = file).',
    hint: 'Escribe: tar -cvf copia.tar Documentos',
    validCommandPatterns: [
      /^tar\s+(-?c[vf]*|-?cfv)\s+copia\.tar\s+Documentos\/?$/i
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ tar -cvf copia.tar Documentos\nDocumentos/\nDocumentos/informe.txt\nDocumentos/presupuesto.pdf\nDocumentos/notas.md\n(Paquete copia.tar creado correctamente)',
  },

  // =========================================================================
  // LINUX - COMANDOS COMBINADOS (2 COMANDOS - TEMARIO UD3)
  // =========================================================================
  {
    id: 'linux-comb-01',
    title: 'Crear ruta anidada y entrar en ella (mkdir -p && cd)',
    os: 'linux',
    module: 'Linux - Comandos Combinados (UD3)',
    difficulty: 'fácil',
    xpReward: 75,
    startingDir: '/home/usuario',
    mission: 'En una sola línea, crea la estructura de directorios "Princip/Apuntes/Sistemas" y entra inmediatamente dentro de "Princip/Apuntes/Sistemas".',
    explanation: 'mkdir -p crea los directorios intermedios si no existen y && ejecuta cd solo si la creación tuvo éxito.',
    hint: 'Escribe: mkdir -p Princip/Apuntes/Sistemas && cd Princip/Apuntes/Sistemas',
    validCommandPatterns: [
      /^mkdir\s+-p\s+Princip\/Apuntes\/Sistemas\/?\s*(&&|;)\s*cd\s+(\.\/)?Princip\/Apuntes\/Sistemas\/?$/,
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ mkdir -p Princip/Apuntes/Sistemas && cd Princip/Apuntes/Sistemas\nusuario@ies-benigaslo:~/Princip/Apuntes/Sistemas$\n(Estructura Princip/Apuntes/Sistemas creada y directorio activo actualizado)',
  },
  {
    id: 'linux-comb-02',
    title: 'Crear script vacío y asignar permisos de ejecución (touch && chmod)',
    os: 'linux',
    module: 'Linux - Comandos Combinados (UD3)',
    difficulty: 'fácil',
    xpReward: 80,
    startingDir: '/home/usuario/scripts',
    mission: 'Crea un archivo vacío llamado "backup.sh" con touch y, en la misma orden, otórgale permisos de ejecución (chmod 755, chmod +x o chmod u+x).',
    explanation: 'Combinar touch y chmod con && es un patrón habitual al crear scripts ejecutables en sistemas Linux.',
    hint: 'Usa: touch backup.sh && chmod 755 backup.sh (o chmod +x backup.sh)',
    validCommandPatterns: [
      /^touch\s+backup\.sh\s*(&&|;)\s*chmod\s+(755|750|700|\+x|u\+x|a\+x|ugo\+x)\s+(\.\/)?backup\.sh$/,
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~/scripts$ touch backup.sh && chmod 755 backup.sh\n-rwxr-xr-x 1 usuario usuario 0 dic 14 09:30 backup.sh',
  },
  {
    id: 'linux-comb-03',
    title: 'Filtrar errores en un log y contar líneas (grep | wc -l)',
    os: 'linux',
    module: 'Linux - Comandos Combinados (UD3)',
    difficulty: 'medio',
    xpReward: 90,
    startingDir: '/var/log',
    mission: 'Busca sin distinguir mayúsculas (-i) la palabra "error" en "sistema.log" y cuenta cuántas líneas coinciden pasando la salida por tubería a wc -l.',
    explanation: 'grep -i filtra coincidencias ignorando mayúsculas/minúsculas y | wc -l contabiliza el número exacto de líneas resultantes.',
    hint: 'Escribe: grep -i error sistema.log | wc -l',
    validCommandPatterns: [
      /^grep\s+-i\s+["']?error["']?\s+sistema\.log\s*\|\s*wc\s+-l$/,
      /^grep\s+["']?error["']?\s+-i\s+sistema\.log\s*\|\s*wc\s+-l$/,
    ],
    simulatedOutput: 'usuario@ies-benigaslo:/var/log$ grep -i error sistema.log | wc -l\n14',
  },
  {
    id: 'linux-comb-04',
    title: 'Extraer usuarios de /etc/passwd y ordenarlos (cut | sort)',
    os: 'linux',
    module: 'Linux - Comandos Combinados (UD3)',
    difficulty: 'medio',
    xpReward: 95,
    startingDir: '/home/usuario',
    mission: 'Extrae el primer campo (nombre de usuario, separador ":") de /etc/passwd usando cut y ordena el listado alfabéticamente mediante una tubería hacia sort.',
    explanation: 'cut -d: -f1 extrae la primera columna delimitada por dos puntos y | sort ordena alfabéticamente todas las cuentas.',
    hint: 'Usa: cut -d: -f1 /etc/passwd | sort',
    validCommandPatterns: [
      /^cut\s+-d\s*["']?:["']?\s+-f\s*1\s+\/etc\/passwd\s*\|\s*sort(\s+-r)?$/,
      /^cut\s+-f\s*1\s+-d\s*["']?:["']?\s+\/etc\/passwd\s*\|\s*sort(\s+-r)?$/,
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ cut -d: -f1 /etc/passwd | sort\nalumno\nbin\ndaemon\nroot\nsys\nusuario',
  },
  {
    id: 'linux-comb-05',
    title: 'Listar con detalle y filtrar solo directorios (ls -l | grep ^d)',
    os: 'linux',
    module: 'Linux - Comandos Combinados (UD3)',
    difficulty: 'medio',
    xpReward: 95,
    startingDir: '/home/usuario',
    mission: 'Lista en formato largo el directorio actual (ls -l o ls -la) y utiliza grep con la expresión regular de inicio de línea "^d" para mostrar únicamente los directorios.',
    explanation: 'En ls -l el primer carácter de cada línea indica el tipo de archivo (d = directorio). El ancla ^ de grep selecciona solo líneas que comienzan por d.',
    hint: 'Escribe: ls -l | grep "^d"',
    validCommandPatterns: [
      /^ls\s+-(l|la|al|lh|lah|alh)\s*\|\s*grep\s+["']?\^d["']?$/,
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ ls -l | grep "^d"\ndrwxr-xr-x 2 usuario usuario 4096 dic 14 09:00 Apuntes\ndrwxr-xr-x 2 usuario usuario 4096 dic 14 09:05 Documentos\ndrwxr-xr-x 3 usuario usuario 4096 dic 14 09:10 Princip',
  },
  {
    id: 'linux-comb-06',
    title: 'Localizar archivos .conf en /etc y contarlos (find | wc -l)',
    os: 'linux',
    module: 'Linux - Comandos Combinados (UD3)',
    difficulty: 'avanzado',
    xpReward: 105,
    startingDir: '/home/usuario',
    mission: 'Busca con find todos los archivos cuyo nombre termine en ".conf" dentro de /etc y envía el resultado por tubería a wc -l para saber cuántos hay.',
    explanation: 'find localiza archivos de forma recursiva por nombre (-name "*.conf") y | wc -l cuenta cada ruta encontrada (puedes añadir 2>/dev/null para omitir errores de permisos).',
    hint: 'Escribe: find /etc -name "*.conf" | wc -l',
    validCommandPatterns: [
      /^(sudo\s+)?find\s+\/etc\/?\s+(-type\s+f\s+)?-name\s+["']\*\.conf["'](\s+2>\s*\/dev\/null)?\s*\|\s*wc\s+-l$/,
      /^(sudo\s+)?find\s+\/etc\/?\s+-name\s+["']\*\.conf["']\s+-type\s+f(\s+2>\s*\/dev\/null)?\s*\|\s*wc\s+-l$/,
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ find /etc -name "*.conf" | wc -l\n87',
  },
  {
    id: 'linux-comb-07',
    title: 'Ordenar fichero y ver las 5 primeras líneas (sort | head)',
    os: 'linux',
    module: 'Linux - Comandos Combinados (UD3)',
    difficulty: 'medio',
    xpReward: 90,
    startingDir: '/home/usuario/datos',
    mission: 'Ordena alfabéticamente el archivo "frutas.txt" con sort y muestra únicamente las 5 primeras líneas del resultado encadenando una tubería hacia head.',
    explanation: 'sort ordena las líneas de frutas.txt y | head -n 5 recorta la salida mostrando solo las cinco primeras entradas.',
    hint: 'Escribe: sort frutas.txt | head -n 5',
    validCommandPatterns: [
      /^sort\s+(\.\/)?frutas\.txt\s*\|\s*head\s+(-n\s*5|-5)$/,
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~/datos$ sort frutas.txt | head -n 5\nAguacate\nAlbaricoque\nCereza\nFresa\nKiwi',
  },
  {
    id: 'linux-comb-08',
    title: 'Crear punto de montaje y montar partición vfat (mkdir && mount)',
    os: 'linux',
    module: 'Linux - Comandos Combinados (UD3)',
    difficulty: 'avanzado',
    xpReward: 115,
    startingDir: '/home/usuario',
    mission: 'Crea el punto de montaje "/mnt/pendrive" con mkdir y, en la misma línea, monta la partición "/dev/sdb1" indicando el tipo de sistema de archivos "vfat" con mount -t.',
    explanation: 'Antes de montar un dispositivo con mount -t tipo dispositivo punto_montaje debe existir la carpeta destino; encadenarlos con && garantiza ambos pasos.',
    hint: 'Usa: sudo mkdir -p /mnt/pendrive && sudo mount -t vfat /dev/sdb1 /mnt/pendrive',
    validCommandPatterns: [
      /^(sudo\s+)?mkdir(\s+-p)?\s+\/mnt\/pendrive\/?\s*&&\s*(sudo\s+)?mount\s+-t\s+vfat\s+\/dev\/sdb1\s+\/mnt\/pendrive\/?$/,
    ],
    simulatedOutput: 'usuario@ies-benigaslo:~$ sudo mkdir -p /mnt/pendrive && sudo mount -t vfat /dev/sdb1 /mnt/pendrive\n(Punto de montaje /mnt/pendrive creado y dispositivo /dev/sdb1 montado correctamente como vfat)',
  }
];

export function getStoredCustomExercises(): Exercise[] {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem('comandquest_custom_exercises');
  if (saved) {
    try {
      const parsed: any[] = JSON.parse(saved);
      return parsed.map((e) => ({
        ...e,
        validCommandPatterns: (e.validCommandPatterns || []).map((p: any) => {
          if (p instanceof RegExp) return p;
          if (typeof p === 'string') {
            if (p.startsWith('/') && p.lastIndexOf('/') > 0) {
              const lastSlash = p.lastIndexOf('/');
              const pattern = p.slice(1, lastSlash);
              const flags = p.slice(lastSlash + 1) || 'i';
              return new RegExp(pattern, flags);
            }
            return new RegExp(p, 'i');
          }
          if (p && typeof p === 'object' && p.source) {
            return new RegExp(p.source, p.flags || 'i');
          }
          return /^$/;
        }),
      }));
    } catch {
      // fallback
    }
  }
  return [];
}

export function saveCustomExercise(exercise: Exercise): Exercise[] {
  const current = getStoredCustomExercises().filter((e) => e.id !== exercise.id);
  const updated = [...current, exercise];
  
  const toStore = updated.map((e) => ({
    ...e,
    validCommandPatterns: e.validCommandPatterns.map((p) =>
      p instanceof RegExp ? `/${p.source}/${p.flags}` : String(p)
    ),
  }));

  localStorage.setItem('comandquest_custom_exercises', JSON.stringify(toStore));
  return updated;
}

export function deleteCustomExercise(id: string): Exercise[] {
  const current = getStoredCustomExercises().filter((e) => e.id !== id);
  const toStore = current.map((e) => ({
    ...e,
    validCommandPatterns: e.validCommandPatterns.map((p) =>
      p instanceof RegExp ? `/${p.source}/${p.flags}` : String(p)
    ),
  }));
  localStorage.setItem('comandquest_custom_exercises', JSON.stringify(toStore));
  return current;
}

export function getAllExercises(): Exercise[] {
  const custom = getStoredCustomExercises();
  return [...BASE_EXERCISES, ...custom];
}

export function getModulesForExercises(allExercises: Exercise[]): ExerciseModule[] {
  const modulesMap = new Map<string, ExerciseModule>();

  allExercises.forEach((ex) => {
    const key = `${ex.os}-${ex.module}`;
    if (!modulesMap.has(key)) {
      modulesMap.set(key, {
        id: key.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: ex.module,
        os: ex.os,
        description: `Módulo formativo: ${ex.module}`,
        exercises: [],
      });
    }
    modulesMap.get(key)!.exercises.push(ex);
  });

  return Array.from(modulesMap.values());
}
