export const SUBJECT_OPTIONS = [
  { value: 'Computer Science', label: 'Computer Science' },
  { value: 'Mathematics', label: 'Mathematics' },
  { value: 'Physics', label: 'Physics' },
  { value: 'Database Systems', label: 'Database Systems' },
  { value: 'Software Engineering', label: 'Software Engineering' },
]

export const SEMESTER_OPTIONS = [
  { value: 'Semester 1', label: 'Semester 1' },
  { value: 'Semester 2', label: 'Semester 2' },
  { value: 'Semester 3', label: 'Semester 3' },
  { value: 'Semester 4', label: 'Semester 4' },
  { value: 'Semester 5', label: 'Semester 5' },
  { value: 'Semester 6', label: 'Semester 6' },
]

export const FILE_TYPE_OPTIONS = [
  { value: 'PDF', label: 'PDF' },
  { value: 'DOCX', label: 'DOCX' },
  { value: 'PPTX', label: 'PPT / PPTX' },
]

export const SAMPLE_NOTES = [
  {
    id: 'note-101',
    title: 'Dynamic Programming & Memoization Patterns',
    description:
      'Step-by-step breakdown of top-down memoization, bottom-up tabulation, and classic exam problems including knapsack and longest common subsequence.',
    subject: 'Computer Science',
    semester: 'Semester 4',
    fileType: 'PDF',
    fileSize: '2.4 MB',
    tags: ['algorithms', 'dp', 'midterm'],
    uploadedBy: 'Aarav Patel',
    uploadedAt: '2026-11-18',
    downloads: 142,
    status: 'Approved',
    isMine: true,
  },
  {
    id: 'note-102',
    title: 'Linear Algebra — Eigenvalues & Diagonalization',
    description:
      'Concise lecture summary covering characteristic polynomials, eigenspaces, and orthogonal diagonalization with worked examples.',
    subject: 'Mathematics',
    semester: 'Semester 3',
    fileType: 'PDF',
    fileSize: '1.8 MB',
    tags: ['linear-algebra', 'matrices', 'revision'],
    uploadedBy: 'Maya Lin',
    uploadedAt: '2026-11-14',
    downloads: 98,
    status: 'Approved',
    isMine: false,
  },
  {
    id: 'note-103',
    title: 'Relational Normalization (1NF to BCNF)',
    description:
      'Visual slide deck explaining functional dependencies, lossless-join decomposition, and normal forms with practical schema exercises.',
    subject: 'Database Systems',
    semester: 'Semester 4',
    fileType: 'PPTX',
    fileSize: '4.1 MB',
    tags: ['sql', 'normalization', 'slides'],
    uploadedBy: 'Aarav Patel',
    uploadedAt: '2026-11-10',
    downloads: 64,
    status: 'Pending',
    isMine: true,
  },
  {
    id: 'note-104',
    title: 'Quantum Mechanics — Wave-Particle Duality Notes',
    description:
      'Structured reading notes on de Broglie wavelength, Heisenberg uncertainty principle, and potential well problems.',
    subject: 'Physics',
    semester: 'Semester 2',
    fileType: 'DOCX',
    fileSize: '950 KB',
    tags: ['quantum', 'physics', 'lecture-notes'],
    uploadedBy: 'Elena Rostova',
    uploadedAt: '2026-11-05',
    downloads: 77,
    status: 'Approved',
    isMine: false,
  },
  {
    id: 'note-105',
    title: 'Software Architecture & SOLID Principles',
    description:
      'Practical guide to clean module boundaries, dependency inversion, and maintainable React/Node project structures.',
    subject: 'Software Engineering',
    semester: 'Semester 5',
    fileType: 'PDF',
    fileSize: '3.2 MB',
    tags: ['architecture', 'solid', 'design-patterns'],
    uploadedBy: 'Aarav Patel',
    uploadedAt: '2026-10-29',
    downloads: 31,
    status: 'Rejected',
    isMine: true,
  },
  {
    id: 'note-106',
    title: 'Graph Traversal: BFS, DFS & Shortest Paths',
    description:
      'Annotated pseudocode and complexity comparisons for breadth-first search, depth-first search, and Dijkstra’s algorithm.',
    subject: 'Computer Science',
    semester: 'Semester 4',
    fileType: 'PPTX',
    fileSize: '3.6 MB',
    tags: ['graphs', 'bfs', 'dfs'],
    uploadedBy: 'Liam O’Connor',
    uploadedAt: '2026-10-22',
    downloads: 119,
    status: 'Approved',
    isMine: false,
  },
]

export const POPULAR_SUBJECTS = [
  { name: 'Computer Science', count: 24 },
  { name: 'Mathematics', count: 18 },
  { name: 'Database Systems', count: 14 },
  { name: 'Physics', count: 11 },
]
