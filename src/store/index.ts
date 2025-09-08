import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppState, FileItem, EditorState, AppSettings, SearchFilters } from '@/types'
import { getDocumentStats } from '@/utils/markdown'

// 默认设置
const defaultSettings: AppSettings = {
  theme: 'light',
  fontSize: 14,
  fontFamily: 'Inter',
  lineHeight: 1.6,
  wordWrap: true,
  showLineNumbers: false,
  tabSize: 2,
  autoSave: true,
  autoSaveInterval: 30000, // 30秒
  previewMode: 'live',
  autoNumberHeadings: true,
}

// 默认搜索过滤设置
const defaultSearchFilters: SearchFilters = {
  fileTypes: ['all'],
  timeRange: 'all',
  sortBy: 'name',
  sortOrder: 'asc',
  tags: [],
}

// 默认编辑器状态
const defaultEditorState: EditorState = {
  content: '',
  cursorPosition: { line: 1, column: 1 },
  isModified: false,
  wordCount: 0,
  charCount: 0,
  readingTime: 1,
  selectedText: '',
}

// 示例文件数据
const sampleFiles: FileItem[] = [
  {
    id: 'welcome',
    name: '🌟 欢迎使用 MarkLens.md',
    type: 'file',
    path: '🌟 欢迎使用 MarkLens.md',
    tags: ['欢迎', '指南'],
    content: `# 🌟 欢迎使用 MarkLens

> **一个现代化的 Markdown 编辑器，专为创作者而生**

---

## 🎯 什么是 MarkLens？

MarkLens 是一款灵感来自 Typora 的现代化 Markdown 编辑器，致力于提供**简洁、高效、美观**的写作体验。无论您是技术博客作者、学术研究者，还是日常笔记爱好者，MarkLens 都能满足您的需求。

---

## ✨ 核心特性

### 🎨 现代化界面
- **精美设计**：简洁优雅的用户界面
- **深浅色主题**：支持明暗两种主题模式
- **响应式布局**：适配各种屏幕尺寸

### ⚡ 智能编辑
- **所见即所得**：实时 Markdown 渲染预览
- **语法高亮**：丰富的代码语言支持
- **智能补全**：自动完成 Markdown 语法
- **快捷键支持**：提高编辑效率

### 📁 强大的文件管理
- **文件夹组织**：树状结构管理文档
- **标签系统**：为文件添加彩色标签分类
- **智能搜索**：快速定位文件和内容
- **搜索过滤**：按类型、时间、大小筛选

---

## 🚀 新功能亮点

### 📷 图片支持
- **拖拽上传**：直接拖拽图片到编辑器
- **粘贴插入**：\`Ctrl+V\` 快速粘贴图片
- **自动转换**：图片自动转为 base64 格式

### 📊 表格编辑器
- **可视化编辑**：直观的表格创建界面
- **动态调整**：实时添加/删除行列
- **即时预览**：查看 Markdown 表格效果

### 🏷️ 标签管理
- **灵活分类**：为文件添加多个标签
- **颜色标识**：标签自动生成独特颜色
- **快速筛选**：按标签快速找到文件

### 🔍 高级搜索
- **文件类型过滤**：支持 .md、.txt 等格式
- **时间范围**：今天、本周、本月等时间筛选
- **排序选项**：按名称、时间、大小排序

---

## 🎮 快捷键大全

### 📝 编辑快捷键
| 快捷键 | 功能 | 示例 |
|--------|------|------|
| \`Ctrl+B\` | **粗体** | **这是粗体文字** |
| \`Ctrl+I\` | *斜体* | *这是斜体文字* |
| \`Ctrl+K\` | [链接]() | [GitHub](https://github.com) |
| \`Ctrl+\`\` | \`代码\` | \`console.log('Hello')\` |
| \`Ctrl+S\` | 保存文件 | 立即保存当前文档 |

### 🔍 导航快捷键
| 快捷键 | 功能 |
|--------|------|
| \`Ctrl+F\` | 全局搜索 |
| \`Ctrl+N\` | 新建文件 |
| \`Ctrl+O\` | 打开文件 |

---

## 📋 视图模式

MarkLens 提供三种视图模式，满足不同的写作需求：

### 📝 编辑模式
- 专注于内容编写
- 显示 Markdown 原始语法
- 支持行号显示

### ⚖️ 分屏模式
- 左侧编辑，右侧预览
- 实时同步滚动
- 最佳的编写体验

### 👁️ 预览模式
- 纯预览界面
- 文档最终效果展示
- 适合阅读和演示

---

## 🛠️ 自定义设置

### 🎨 外观定制
- **主题选择**：明亮主题 / 深色主题
- **字体设置**：多种字体族选择
- **字号调整**：14px - 24px 可调
- **行高设置**：1.2 - 2.0 倍行距

### ⚙️ 编辑器配置
- **自动换行**：长行自动换行显示
- **行号显示**：显示/隐藏行号
- **Tab 大小**：2/4/8 空格
- **自动保存**：定时自动保存文档

### 📐 标题编号
- **自动编号**：为标题自动添加数字编号
- **层级结构**：支持多级标题编号（1.1.1）

---

## 📊 支持的功能

### 📝 Markdown 语法
- ✅ 标题（H1-H6）
- ✅ 段落和换行
- ✅ **粗体** 和 *斜体*
- ✅ ~~删除线~~
- ✅ \`行内代码\`
- ✅ 代码块
- ✅ 列表（有序/无序）
- ✅ 引用块
- ✅ 表格
- ✅ 链接和图片
- ✅ 分隔线

### 🧮 数学公式
支持 MathJax 渲染，完美显示数学公式：

行内公式：$E = mc^2$

块级公式：
$$\\sum_{i=1}^{n} a_i = a_1 + a_2 + \\cdots + a_n$$

### 💻 代码高亮
支持多种编程语言的语法高亮：

\`\`\`javascript
// JavaScript 示例
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(10)); // 55
\`\`\`

\`\`\`python
# Python 示例
def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quick_sort(left) + middle + quick_sort(right)
\`\`\`

---

## 📤 导出功能

MarkLens 支持多种格式的文档导出：

- **📄 Markdown (.md)**：保持原始格式
- **🌐 HTML (.html)**：网页格式，包含样式
- **📝 纯文本 (.txt)**：去除所有格式
- **📄 PDF**：通过浏览器打印功能

---

## 🎯 使用技巧

### 1. **快速创建文档结构**
使用标题创建文档大纲，然后通过右侧的大纲面板快速导航。

### 2. **利用标签分类**
为不同类型的文档添加标签，如：
- 🔵 工作文档
- 🟢 个人笔记  
- 🟡 学习资料
- 🟣 项目规划

### 3. **善用搜索过滤**
结合关键词搜索和过滤器，快速定位需要的文档。

### 4. **自定义工作环境**
根据个人偏好调整主题、字体、行高等设置，创造最舒适的写作环境。

---

## 🏁 开始您的创作之旅

1. **📝 创建第一个文档**
   - 点击左侧的 "新建文件" 按钮
   - 输入文件名（建议以 .md 结尾）
   - 开始您的创作

2. **🎨 个性化设置**
   - 点击右上角的设置按钮
   - 选择您喜欢的主题和字体
   - 调整编辑器参数

3. **📁 组织您的文档**
   - 使用文件夹管理文档
   - 为文档添加标签
   - 利用搜索功能快速定位

4. **🚀 提升写作效率**
   - 熟练掌握快捷键
   - 使用工具栏快速插入格式
   - 善用表格编辑器和图片功能

---

## 💡 小贴士

> **💪 专业提示**：MarkLens 的设计理念是"简单而强大"。不要被功能的丰富性所困扰，从基础的文本编辑开始，逐步探索高级功能。

> **🎯 效率建议**：建立自己的文档管理习惯，合理使用文件夹和标签，这将大大提升您的工作效率。

> **🔧 自定义建议**：花几分钟时间调整编辑器设置，一个舒适的工作环境能让您的创作事半功倍。

---

**🎉 享受用 MarkLens 创作的乐趣吧！**

*如果您有任何问题或建议，欢迎通过 GitHub 与我们交流。*`,
    modified: new Date(),
  }
]

interface AppStore extends AppState {
  // 文件操作
  setFiles: (files: FileItem[]) => void
  addFile: (file: FileItem) => void
  updateFile: (id: string, content: string) => void
  deleteFile: (id: string) => void
  setCurrentFile: (file: FileItem | null) => void
  openFile: (file: FileItem) => void
  closeFile: (id: string) => void
  
  // UI操作
  toggleSidebar: () => void
  toggleOutline: () => void
  updateSettings: (settings: Partial<AppSettings>) => void
  
  // 编辑器操作
  updateEditorState: (state: Partial<EditorState>) => void
  updateContent: (content: string) => void
  
  // 搜索操作
  setSearchQuery: (query: string) => void
  search: (query: string) => void
  
  // 文件夹展开状态操作
  toggleFolderExpanded: (folderId: string) => void
  setFolderExpanded: (folderId: string, expanded: boolean) => void
  getFolderExpanded: (folderId: string) => boolean
  
  // 搜索过滤操作
  updateSearchFilters: (filters: Partial<SearchFilters>) => void
  resetSearchFilters: () => void
  
  // 标签系统操作
  addTagToFile: (fileId: string, tag: string) => void
  removeTagFromFile: (fileId: string, tag: string) => void
  createTag: (tag: string) => void
  deleteTag: (tag: string) => void
  getFilesByTag: (tag: string) => FileItem[]
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      files: sampleFiles,
      currentFile: sampleFiles[0],
      openFiles: [sampleFiles[0]],
      recentFiles: [],
      sidebarOpen: true,
      outlineOpen: true,
      settings: defaultSettings,
      editorState: {
        ...defaultEditorState,
        content: sampleFiles[0].content || '',
        wordCount: 1580, // 大概的字数统计
        charCount: sampleFiles[0].content?.length || 0,
        readingTime: 4, // 大概4分钟阅读时间
      },
        searchQuery: '',
  searchResults: [],
  folderExpandedStates: {},
  searchFilters: defaultSearchFilters,
  allTags: ['欢迎', '指南'],

  // 文件操作
      setFiles: (files) => set({ files }),
      
      addFile: (file) => set((state) => {
        // 如果文件路径包含斜杠，需要创建或找到对应的文件夹
        if (file.path.includes('/')) {
          const pathParts = file.path.split('/')
          const fileName = pathParts.pop()!
          const folderPath = pathParts.join('/')
          
          // 递归创建文件夹结构并添加文件
          const addToFolder = (files: FileItem[], targetPath: string, remainingParts: string[]): FileItem[] => {
            if (remainingParts.length === 0) {
              // 在当前层级添加文件
              return [...files, { ...file, name: fileName, path: file.path }]
            }
            
            const [currentPart, ...restParts] = remainingParts
            const existingFolder = files.find(f => f.name === currentPart && f.type === 'folder')
            
            if (existingFolder) {
              // 文件夹已存在，递归添加到子文件夹
              return files.map(f => 
                f.id === existingFolder.id
                  ? { ...f, children: addToFolder(f.children || [], targetPath, restParts) }
                  : f
              )
            } else {
              // 创建新的文件夹
              const newFolderId = Date.now().toString() + Math.random().toString(36).substr(2, 9)
              const currentPath = targetPath ? `${targetPath}/${currentPart}` : currentPart
              const newFolder: FileItem = {
                id: newFolderId,
                name: currentPart,
                type: 'folder',
                path: currentPath,
                children: addToFolder([], currentPath, restParts),
                modified: new Date()
              }
              
              return [...files, newFolder]
            }
          }
          
          return {
            files: addToFolder(state.files, '', pathParts)
          }
        } else {
          // 直接添加到根目录
          return {
            files: [...state.files, file]
          }
        }
      }),
      
      updateFile: (id, content) => set((state) => {
        const updateFileRecursive = (files: FileItem[]): FileItem[] =>
          files.map(file => {
            if (file.id === id) {
              return { ...file, content, modified: new Date() }
            }
            if (file.children) {
              return { ...file, children: updateFileRecursive(file.children) }
            }
            return file
          })
        
        return {
          files: updateFileRecursive(state.files),
          currentFile: state.currentFile?.id === id 
            ? { ...state.currentFile, content }
            : state.currentFile,
        }
      }),
      
      deleteFile: (id) => set((state) => {
        const removeFileRecursive = (files: FileItem[]): FileItem[] =>
          files.filter(file => {
            if (file.id === id) return false
            if (file.children) {
              file.children = removeFileRecursive(file.children)
            }
            return true
          })
        
        return {
          files: removeFileRecursive(state.files),
          openFiles: state.openFiles.filter(f => f.id !== id),
          currentFile: state.currentFile?.id === id ? null : state.currentFile,
        }
      }),
      
      setCurrentFile: (file) => set((state) => ({
        currentFile: file,
        editorState: file ? {
          ...state.editorState,
          content: file.content || '',
          isModified: false,
        } : state.editorState,
      })),
      
      openFile: (file) => set((state) => {
        const isAlreadyOpen = state.openFiles.some(f => f.id === file.id)
        return {
          currentFile: file,
          openFiles: isAlreadyOpen ? state.openFiles : [...state.openFiles, file],
          editorState: {
            ...state.editorState,
            content: file.content || '',
            isModified: false,
          },
        }
      }),
      
      closeFile: (id) => set((state) => {
        const newOpenFiles = state.openFiles.filter(f => f.id !== id)
        const newCurrentFile = state.currentFile?.id === id 
          ? (newOpenFiles[0] || null)
          : state.currentFile
        
        return {
          openFiles: newOpenFiles,
          currentFile: newCurrentFile,
          editorState: newCurrentFile ? {
            ...state.editorState,
            content: newCurrentFile.content || '',
            isModified: false,
          } : state.editorState,
        }
      }),
      
      // UI操作
      toggleSidebar: () => set((state) => ({
        sidebarOpen: !state.sidebarOpen,
      })),
      
      toggleOutline: () => set((state) => ({
        outlineOpen: !state.outlineOpen,
      })),
      
      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings },
      })),
      
      // 编辑器操作
      updateEditorState: (newState) => set((state) => ({
        editorState: { ...state.editorState, ...newState },
      })),
      
      updateContent: (content) => set((state) => {
        // 使用导入的getDocumentStats函数
        const stats = getDocumentStats(content)
        
        const newEditorState = {
          ...state.editorState,
          content,
          wordCount: stats.wordCount,
          charCount: stats.charCount,
          readingTime: stats.readingTime,
          isModified: true,
        }
        
        // 如果有当前文件，更新其内容
        if (state.currentFile) {
          get().updateFile(state.currentFile.id, content)
        }
        
        return { editorState: newEditorState }
      }),
      
      // 搜索操作
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      search: (query) => set((state) => {
        if (!query.trim()) {
          return { searchResults: [] }
        }
        
        const searchInFiles = (files: FileItem[]): FileItem[] => {
          const results: FileItem[] = []
          
          for (const file of files) {
            if (file.type === 'file') {
              // 文本匹配
              const textMatch = file.name.toLowerCase().includes(query.toLowerCase()) ||
                               file.content?.toLowerCase().includes(query.toLowerCase())
              
              if (textMatch) {
                // 应用过滤器
                const filters = state.searchFilters
                
                // 文件类型过滤
                if (!filters.fileTypes.includes('all')) {
                  const fileExt = file.name.split('.').pop()?.toLowerCase() || ''
                  if (!filters.fileTypes.includes(fileExt)) {
                    continue
                  }
                }
                
                // 时间范围过滤
                if (filters.timeRange !== 'all' && file.modified) {
                  const now = new Date()
                  const fileDate = new Date(file.modified)
                  const timeDiff = now.getTime() - fileDate.getTime()
                  
                  let timeLimit = 0
                  switch (filters.timeRange) {
                    case 'today':
                      timeLimit = 24 * 60 * 60 * 1000 // 1天
                      break
                    case 'week':
                      timeLimit = 7 * 24 * 60 * 60 * 1000 // 7天
                      break
                    case 'month':
                      timeLimit = 30 * 24 * 60 * 60 * 1000 // 30天
                      break
                    case 'year':
                      timeLimit = 365 * 24 * 60 * 60 * 1000 // 365天
                      break
                  }
                  
                  if (timeDiff > timeLimit) {
                    continue
                  }
                }
                
                // 标签过滤
                if (filters.tags && filters.tags.length > 0) {
                  const fileTags = file.tags || []
                  const hasMatchingTag = filters.tags.some(filterTag => fileTags.includes(filterTag))
                  if (!hasMatchingTag) {
                    continue
                  }
                }
                
                results.push(file)
              }
            } else if (file.children) {
              results.push(...searchInFiles(file.children))
            }
          }
          
          // 排序结果
          const filters = state.searchFilters
          results.sort((a, b) => {
            let comparison = 0
            
            switch (filters.sortBy) {
              case 'name':
                comparison = a.name.localeCompare(b.name)
                break
              case 'modified':
                const aTime = a.modified ? new Date(a.modified).getTime() : 0
                const bTime = b.modified ? new Date(b.modified).getTime() : 0
                comparison = aTime - bTime
                break
              case 'size':
                const aSize = a.size || 0
                const bSize = b.size || 0
                comparison = aSize - bSize
                break
            }
            
            return filters.sortOrder === 'desc' ? -comparison : comparison
          })
          
          return results
        }
        
        return { searchResults: searchInFiles(state.files) }
      }),
      
      // 文件夹展开状态操作
      toggleFolderExpanded: (folderId) => set((state) => ({
        folderExpandedStates: {
          ...state.folderExpandedStates,
          [folderId]: !state.folderExpandedStates[folderId]
        }
      })),
      
      setFolderExpanded: (folderId, expanded) => set((state) => ({
        folderExpandedStates: {
          ...state.folderExpandedStates,
          [folderId]: expanded
        }
      })),
      
      getFolderExpanded: (folderId) => {
        const state = get()
        return state.folderExpandedStates[folderId] ?? false
      },
      
      // 搜索过滤操作
      updateSearchFilters: (filters) => set((state) => ({
        searchFilters: { ...state.searchFilters, ...filters }
      })),
      
      resetSearchFilters: () => set({
        searchFilters: defaultSearchFilters
      }),
      
      // 标签系统操作
      addTagToFile: (fileId, tag) => set((state) => {
        const updateFileRecursive = (files: FileItem[]): FileItem[] =>
          files.map(file => {
            if (file.id === fileId && file.type === 'file') {
              const currentTags = file.tags || []
              if (!currentTags.includes(tag)) {
                return { ...file, tags: [...currentTags, tag] }
              }
            }
            if (file.children) {
              return { ...file, children: updateFileRecursive(file.children) }
            }
            return file
          })
        
        const newFiles = updateFileRecursive(state.files)
        const newAllTags = [...new Set([...state.allTags, tag])]
        
        return { 
          files: newFiles,
          allTags: newAllTags,
          currentFile: state.currentFile?.id === fileId 
            ? { ...state.currentFile, tags: [...(state.currentFile.tags || []), tag].filter((t, i, arr) => arr.indexOf(t) === i) }
            : state.currentFile
        }
      }),
      
      removeTagFromFile: (fileId, tag) => set((state) => {
        const updateFileRecursive = (files: FileItem[]): FileItem[] =>
          files.map(file => {
            if (file.id === fileId && file.type === 'file') {
              const currentTags = file.tags || []
              return { ...file, tags: currentTags.filter(t => t !== tag) }
            }
            if (file.children) {
              return { ...file, children: updateFileRecursive(file.children) }
            }
            return file
          })
        
        return { 
          files: updateFileRecursive(state.files),
          currentFile: state.currentFile?.id === fileId 
            ? { ...state.currentFile, tags: (state.currentFile.tags || []).filter(t => t !== tag) }
            : state.currentFile
        }
      }),
      
      createTag: (tag) => set((state) => {
        if (!state.allTags.includes(tag)) {
          return { allTags: [...state.allTags, tag] }
        }
        return state
      }),
      
      deleteTag: (tag) => set((state) => {
        // 从所有文件中移除该标签
        const updateFileRecursive = (files: FileItem[]): FileItem[] =>
          files.map(file => {
            if (file.type === 'file' && file.tags) {
              return { ...file, tags: file.tags.filter(t => t !== tag) }
            }
            if (file.children) {
              return { ...file, children: updateFileRecursive(file.children) }
            }
            return file
          })
        
        return {
          files: updateFileRecursive(state.files),
          allTags: state.allTags.filter(t => t !== tag),
          currentFile: state.currentFile && state.currentFile.tags
            ? { ...state.currentFile, tags: state.currentFile.tags.filter(t => t !== tag) }
            : state.currentFile
        }
      }),
      
      getFilesByTag: (tag) => {
        const state = get()
        const searchInFiles = (files: FileItem[]): FileItem[] => {
          const results: FileItem[] = []
          
          for (const file of files) {
            if (file.type === 'file' && file.tags?.includes(tag)) {
              results.push(file)
            }
            if (file.children) {
              results.push(...searchInFiles(file.children))
            }
          }
          
          return results
        }
        
        return searchInFiles(state.files)
      },
    }),
    {
      name: 'marklens-storage',
      partialize: (state) => ({
        settings: state.settings,
        sidebarOpen: state.sidebarOpen,
        outlineOpen: state.outlineOpen,
        recentFiles: state.recentFiles,
        folderExpandedStates: state.folderExpandedStates,
      }),
    }
  )
) 