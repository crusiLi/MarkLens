import React, { useState, useMemo, useEffect } from 'react'
import { 
  FolderOpen, 
  Folder,
  FileText, 
  Search, 
  Plus,
  MoreVertical,
  ChevronRight,
  ChevronDown,
  Filter,
  Tag
} from 'lucide-react'
import { useAppStore } from '@/store'
import { FileItem } from '@/types'
import { NewFileModal } from './NewFileModal'
import { FileContextMenu } from './FileContextMenu'
import { SearchFilters } from './SearchFilters'
import { TagManager } from './TagManager'
import { InlineTagEditor } from './InlineTagEditor'
import clsx from 'clsx'

interface FileTreeItemProps {
  file: FileItem
  level: number
  isExpanded: boolean
  onToggle: () => void
  onContextMenu: (e: React.MouseEvent, file: FileItem) => void
  onManageTags?: (file: FileItem) => void
  onTagSearch?: (tag: string) => void
  onInlineTagEdit?: (file: FileItem, position: { x: number; y: number }) => void
}

function FileTreeItem({ file, level, isExpanded, onToggle, onContextMenu, onManageTags, onTagSearch, onInlineTagEdit }: FileTreeItemProps) {
  const { currentFile, openFile } = useAppStore()
  const isActive = currentFile?.id === file.id

  const handleClick = () => {
    if (file.type === 'folder') {
      onToggle()
    } else {
      openFile(file)
    }
  }

  const getTagColor = (tag: string) => {
    const colors = [
      'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300',
    ]
    
    let hash = 0
    for (let i = 0; i < tag.length; i++) {
      hash = tag.charCodeAt(i) + ((hash << 5) - hash)
    }
    
    return colors[Math.abs(hash) % colors.length]
  }

  return (
    <div>
      <div
        className={clsx(
          'flex items-center px-3 py-2.5 cursor-pointer rounded-xl mx-1 transition-all duration-200 file-tree-item group',
          isActive && 'active',
          'hover:bg-slate-100 dark:hover:bg-slate-800'
        )}
        style={{ paddingLeft: `${level * 16 + 12}px` }}
        onClick={handleClick}
        onContextMenu={(e) => onContextMenu(e, file)}
      >
        {file.type === 'folder' && (
          <button className="p-0.5 mr-1">
            {isExpanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>
        )}

        <div className="mr-3">
          {file.type === 'folder' ? (
            isExpanded ? (
              <FolderOpen size={18} className="text-primary-500" />
            ) : (
              <Folder size={18} className="text-primary-500" />
            )
          ) : (
            <FileText size={18} className="text-slate-500 dark:text-slate-400" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center">
            <span className="text-sm font-medium truncate">{file.name}</span>
            {file.type === 'file' && file.tags && file.tags.length > 0 && (
              <div className="flex items-center ml-2 space-x-1">
                {file.tags.slice(0, 2).map(tag => (
                  <button
                    key={tag}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (onTagSearch) {
                        onTagSearch(tag)
                      }
                    }}
                    className={clsx(
                      'inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium transition-all hover:scale-105',
                      getTagColor(tag)
                    )}
                    title={`搜索标签：${tag}`}
                  >
                    {tag}
                  </button>
                ))}
                {file.tags.length > 2 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (onManageTags) {
                        onManageTags(file)
                      }
                    }}
                    className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                    title="查看所有标签"
                  >
                    +{file.tags.length - 2}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {file.type === 'file' && (
          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
            {onInlineTagEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  const rect = e.currentTarget.getBoundingClientRect()
                  onInlineTagEdit(file, {
                    x: rect.right + 8,
                    y: rect.top - 8
                  })
                }}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                title="快速编辑标签"
              >
                <Tag size={12} />
              </button>
            )}
            {onManageTags && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onManageTags(file)
                }}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                title="管理标签"
              >
                <MoreVertical size={12} />
              </button>
            )}
          </div>
        )}
      </div>

      {file.type === 'folder' && isExpanded && file.children && (
        <div>
          {file.children.map((child) => (
            <FileTreeItemContainer
              key={child.id}
              file={child}
              level={level + 1}
              onContextMenu={onContextMenu}
              onManageTags={onManageTags}
              onTagSearch={onTagSearch}
              onInlineTagEdit={onInlineTagEdit}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function FileTreeItemContainer({ 
  file, 
  level, 
  onContextMenu,
  onManageTags,
  onTagSearch,
  onInlineTagEdit
}: { 
  file: FileItem; 
  level: number; 
  onContextMenu: (e: React.MouseEvent, file: FileItem) => void;
  onManageTags?: (file: FileItem) => void;
  onTagSearch?: (tag: string) => void;
  onInlineTagEdit?: (file: FileItem, position: { x: number; y: number }) => void;
}) {
  const { getFolderExpanded, toggleFolderExpanded } = useAppStore()
  const isExpanded = getFolderExpanded(file.id)

  return (
    <FileTreeItem
      file={file}
      level={level}
      isExpanded={isExpanded}
      onToggle={() => toggleFolderExpanded(file.id)}
      onContextMenu={onContextMenu}
      onManageTags={onManageTags}
      onTagSearch={onTagSearch}
      onInlineTagEdit={onInlineTagEdit}
    />
  )
}

export function Sidebar() {
  const { files, searchQuery, searchResults, setSearchQuery, search, addFile, openFile } = useAppStore()
  const [localSearchQuery, setLocalSearchQuery] = useState('')
  const [isNewFileModalOpen, setIsNewFileModalOpen] = useState(false)
  const [showSearchFilters, setShowSearchFilters] = useState(false)
  const [showTagManager, setShowTagManager] = useState(false)
  const [selectedFileForTags, setSelectedFileForTags] = useState<FileItem | null>(null)
  const [showInlineTagEditor, setShowInlineTagEditor] = useState(false)
  const [selectedFileForInlineEdit, setSelectedFileForInlineEdit] = useState<FileItem | null>(null)
  const [inlineEditorPosition, setInlineEditorPosition] = useState<{ x: number; y: number } | null>(null)
  const [contextMenu, setContextMenu] = useState<{
    isOpen: boolean
    position: { x: number; y: number }
    file: FileItem | null
  }>({
    isOpen: false,
    position: { x: 0, y: 0 },
    file: null
  })

  // 文件导入处理函数
  const handleImportFile = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.md,.txt,.markdown'
    input.multiple = true
    
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files
      if (!files) return
      
      Array.from(files).forEach(file => {
        const reader = new FileReader()
        reader.onload = (event) => {
          const content = event.target?.result as string
          const newFile: FileItem = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            name: file.name,
            type: 'file',
            path: file.name,
            content: content,
            modified: new Date()
          }
          
          addFile(newFile)
          
          // 显示成功提示
          const toastEvent = new CustomEvent('showToast', {
            detail: { message: `文件 "${file.name}" 导入成功`, type: 'success' }
          })
          window.dispatchEvent(toastEvent)
        }
        
        reader.onerror = () => {
          const errorEvent = new CustomEvent('showToast', {
            detail: { message: `文件 "${file.name}" 导入失败`, type: 'error' }
          })
          window.dispatchEvent(errorEvent)
        }
        
        reader.readAsText(file)
      })
    }
    
    input.click()
  }

  // 监听导入事件
  useEffect(() => {
    const handleTriggerImport = () => {
      handleImportFile()
    }

    window.addEventListener('triggerImport', handleTriggerImport)
    
    return () => {
      window.removeEventListener('triggerImport', handleTriggerImport)
    }
  }, [handleImportFile])

  const displayFiles = useMemo(() => {
    return searchQuery ? searchResults : files
  }, [searchQuery, searchResults, files])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    setLocalSearchQuery(query)
    setSearchQuery(query)
    search(query)
  }

  const handleNewFile = () => {
    setModalParentFolder(null) // 在根目录创建
    setIsNewFileModalOpen(true)
  }

  // 右键菜单处理
  const handleContextMenu = (e: React.MouseEvent, file: FileItem) => {
    e.preventDefault()
    e.stopPropagation()
    
    setContextMenu({
      isOpen: true,
      position: { x: e.clientX, y: e.clientY },
      file
    })
  }

  const closeContextMenu = () => {
    setContextMenu(prev => ({ ...prev, isOpen: false }))
  }

  const [modalParentFolder, setModalParentFolder] = useState<FileItem | null>(null)

  const handleContextNewFile = () => {
    setModalParentFolder(contextMenu.file?.type === 'folder' ? contextMenu.file : null)
    setIsNewFileModalOpen(true)
    closeContextMenu()
  }

  const handleContextNewFolder = () => {
    setModalParentFolder(contextMenu.file?.type === 'folder' ? contextMenu.file : null)
    setIsNewFileModalOpen(true)
    closeContextMenu()
      }
      
  const handleContextRename = () => {
    if (contextMenu.file) {
      const newName = prompt('请输入新名称:', contextMenu.file.name)
      if (newName && newName.trim() && newName !== contextMenu.file.name) {
        // TODO: 实现重命名功能
      const event = new CustomEvent('showToast', {
          detail: { message: '重命名功能即将支持', type: 'info' }
      })
      window.dispatchEvent(event)
    }
    }
    closeContextMenu()
  }

  // 标签管理处理
  const handleManageTags = (file: FileItem) => {
    setSelectedFileForTags(file)
    setShowTagManager(true)
  }

  // 标签搜索处理
  const handleTagSearch = (tag: string) => {
    setLocalSearchQuery(tag)
    setSearchQuery(tag)
    search(tag)
  }

  // 内联标签编辑处理
  const handleInlineTagEdit = (file: FileItem, position: { x: number; y: number }) => {
    setSelectedFileForInlineEdit(file)
    setInlineEditorPosition(position)
    setShowInlineTagEditor(true)
  }

  const handleCloseInlineTagEditor = () => {
    setShowInlineTagEditor(false)
    setSelectedFileForInlineEdit(null)
    setInlineEditorPosition(null)
  }

  return (
    <div className="w-80 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-lg border-r border-slate-200 dark:border-slate-700 flex flex-col sidebar">
      {/* 头部 */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-200">
              文件管理器
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              管理您的文档
            </p>
          </div>
          <button
            onClick={handleNewFile}
            className="p-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
            title="新建文件"
          >
            <Plus size={16} />
          </button>
        </div>

        {/* 搜索框 */}
        <div className="relative">
          <Search 
            size={16} 
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" 
          />
          <input
            type="text"
            placeholder="搜索文件..."
            value={localSearchQuery}
            onChange={handleSearchChange}
            className={clsx(
              'w-full pl-10 pr-12 py-2.5 text-sm rounded-xl border transition-all duration-200',
              'bg-white dark:bg-slate-800',
              'border-slate-200 dark:border-slate-600',
              'text-slate-800 dark:text-slate-200',
              'placeholder-slate-400',
              'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
              'hover:border-slate-300 dark:hover:border-slate-500'
            )}
          />
          <button
            onClick={() => setShowSearchFilters(!showSearchFilters)}
            className={clsx(
              'absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded transition-all duration-200',
              showSearchFilters 
                ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/20' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            )}
            title="搜索过滤"
          >
            <Filter size={14} />
          </button>
        </div>

        {/* 搜索过滤器 */}
        <SearchFilters 
          isOpen={showSearchFilters} 
          onClose={() => setShowSearchFilters(false)} 
        />
      </div>

      {/* 文件列表 */}
      <div className="flex-1 overflow-auto py-2">
        {displayFiles.length > 0 ? (
          <div className="space-y-1 px-3">
            {displayFiles.map((file) => (
              <FileTreeItemContainer
                key={file.id}
                file={file}
                level={0}
                onContextMenu={handleContextMenu}
                onManageTags={handleManageTags}
                onTagSearch={handleTagSearch}
                onInlineTagEdit={handleInlineTagEdit}
              />
            ))}
          </div>
        ) : searchQuery ? (
          <div className="text-center text-slate-500 dark:text-slate-400 py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
              <Search size={28} className="opacity-50" />
            </div>
            <p className="text-sm font-medium">没有找到匹配的文件</p>
            <p className="text-xs text-slate-400 mt-1">尝试使用不同的关键词</p>
          </div>
        ) : (
          <div className="text-center text-slate-500 dark:text-slate-400 py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
              <FileText size={28} className="opacity-50" />
            </div>
            <p className="text-sm font-medium">暂无文件</p>
            <p className="text-xs text-slate-400 mt-1">创建您的第一个文档</p>
          </div>
        )}
      </div>

      {/* 底部操作区 */}
      {!searchQuery && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-25 dark:bg-slate-800/50">
          <div className="flex space-x-3">
            <button
              onClick={handleNewFile}
              className="flex-1 px-4 py-2.5 text-sm bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl hover:scale-105 btn btn-primary"
            >
              新建文件
            </button>
            <button
              onClick={handleImportFile}
              className="flex-1 px-4 py-2.5 text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all duration-200 font-medium border border-slate-200 dark:border-slate-600 hover:scale-105 btn btn-secondary"
            >
              导入文件
            </button>
          </div>
        </div>
      )}

      {/* 新建文件模态框 */}
      <NewFileModal 
        isOpen={isNewFileModalOpen} 
        onClose={() => {
          setIsNewFileModalOpen(false)
          setModalParentFolder(null)
        }}
        parentFolder={modalParentFolder}
      />

      {/* 文件右键菜单 */}
      <FileContextMenu
        isOpen={contextMenu.isOpen}
        position={contextMenu.position}
        file={contextMenu.file}
        onClose={closeContextMenu}
        onNewFile={handleContextNewFile}
        onNewFolder={handleContextNewFolder}
        onRename={handleContextRename}
      />

      {/* 标签管理器 */}
      <TagManager
        isOpen={showTagManager}
        onClose={() => {
          setShowTagManager(false)
          setSelectedFileForTags(null)
        }}
        file={selectedFileForTags}
      />

      {/* 内联标签编辑器 */}
      {showInlineTagEditor && selectedFileForInlineEdit && inlineEditorPosition && (
        <InlineTagEditor
          file={selectedFileForInlineEdit}
          onClose={handleCloseInlineTagEditor}
          position={inlineEditorPosition}
        />
      )}
    </div>
  )
} 