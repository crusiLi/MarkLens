import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Plus, Tag, Check } from 'lucide-react'
import { useAppStore } from '@/store'
import { FileItem } from '@/types'
import clsx from 'clsx'

interface InlineTagEditorProps {
  file: FileItem
  onClose: () => void
  position?: { x: number; y: number }
}

export function InlineTagEditor({ file, onClose, position }: InlineTagEditorProps) {
  const { allTags, addTagToFile, removeTagFromFile, createTag } = useAppStore()
  const [newTagName, setNewTagName] = useState('')
  const [showNewTagInput, setShowNewTagInput] = useState(false)
  const [filteredTags, setFilteredTags] = useState(allTags)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // 常用标签推荐
  const suggestedTags = ['工作', '个人', '学习', '项目', '重要', '草稿', '完成', '待办']

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  useEffect(() => {
    if (showNewTagInput && inputRef.current) {
      inputRef.current.focus()
    }
  }, [showNewTagInput])

  useEffect(() => {
    // 过滤标签：显示未添加到文件的标签
    const fileTags = file.tags || []
    const availableTags = allTags.filter(tag => !fileTags.includes(tag))
    setFilteredTags(availableTags)
  }, [allTags, file.tags])

  const handleAddTag = (tag: string) => {
    addTagToFile(file.id, tag)
  }

  const handleRemoveTag = (tag: string) => {
    removeTagFromFile(file.id, tag)
  }

  const handleCreateNewTag = () => {
    if (newTagName.trim() && !allTags.includes(newTagName.trim())) {
      const tag = newTagName.trim()
      createTag(tag)
      addTagToFile(file.id, tag)
      setNewTagName('')
      setShowNewTagInput(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreateNewTag()
    } else if (e.key === 'Escape') {
      setNewTagName('')
      setShowNewTagInput(false)
    }
  }

  const handleQuickAddTag = (tag: string) => {
    if (!allTags.includes(tag)) {
      createTag(tag)
    }
    addTagToFile(file.id, tag)
  }

  const getTagColor = (tag: string) => {
    const colors = [
      'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300',
      'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
      'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
      'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    ]
    
    let hash = 0
    for (let i = 0; i < tag.length; i++) {
      hash = tag.charCodeAt(i) + ((hash << 5) - hash)
    }
    
    return colors[Math.abs(hash) % colors.length]
  }

  // 过滤推荐标签
  const availableSuggestedTags = suggestedTags.filter(tag => 
    !allTags.includes(tag) && !(file.tags || []).includes(tag)
  )

  // 计算最佳位置，避免超出视口
  const getOptimalPosition = () => {
    if (!position) {
             return {
         position: 'absolute' as const,
         top: '100%',
         left: 0,
         zIndex: 9999,
       }
    }

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const componentWidth = 320 // min-w-80 = 320px
    const componentHeight = 400 // 估算高度

    let { x, y } = position

    // 如果右侧空间不足，向左显示
    if (x + componentWidth > viewportWidth) {
      x = Math.max(8, viewportWidth - componentWidth - 8)
    }

    // 如果下方空间不足，向上显示
    if (y + componentHeight > viewportHeight) {
      y = Math.max(8, y - componentHeight)
    }

         return {
       position: 'fixed' as const,
       top: y,
       left: x,
       zIndex: 9999,
     }
  }

  const containerStyle = getOptimalPosition()

  const editorContent = (
    <div
      ref={containerRef}
      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-4 min-w-80 max-w-sm"
      style={containerStyle}
    >
      {/* 头部 */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center">
          <Tag size={14} className="mr-2" />
          快速标签编辑
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
        >
          <X size={14} className="text-slate-500" />
        </button>
      </div>

      {/* 当前标签 */}
      <div className="mb-3">
        <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">当前标签</div>
        {file.tags && file.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {file.tags.map(tag => (
              <div
                key={tag}
                className={clsx(
                  'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
                  getTagColor(tag)
                )}
              >
                <span>{tag}</span>
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 hover:bg-black/20 dark:hover:bg-white/20 rounded-full p-0.5 transition-colors"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-slate-400 dark:text-slate-500 italic">
            暂无标签
          </div>
        )}
      </div>

      {/* 推荐标签 */}
      {availableSuggestedTags.length > 0 && (
        <div className="mb-3">
          <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">推荐标签</div>
          <div className="flex flex-wrap gap-1">
            {availableSuggestedTags.map(tag => (
              <button
                key={tag}
                onClick={() => handleQuickAddTag(tag)}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700 hover:bg-primary-100 dark:bg-primary-900/30 dark:text-primary-400 dark:hover:bg-primary-900/50 transition-colors"
              >
                <Plus size={10} className="mr-1" />
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 可用标签 */}
      {filteredTags.length > 0 && (
        <div className="mb-3">
          <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">可用标签</div>
          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
            {filteredTags.map(tag => (
              <button
                key={tag}
                onClick={() => handleAddTag(tag)}
                className={clsx(
                  'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium transition-colors hover:opacity-80',
                  getTagColor(tag)
                )}
              >
                <Plus size={10} className="mr-1" />
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 创建新标签 */}
      <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
        {showNewTagInput ? (
          <div className="flex items-center space-x-2">
            <input
              ref={inputRef}
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="输入新标签..."
              className="flex-1 px-2 py-1 text-xs border border-slate-200 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            />
            <button
              onClick={handleCreateNewTag}
              disabled={!newTagName.trim() || allTags.includes(newTagName.trim())}
              className="p-1 bg-primary-500 text-white rounded hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Check size={12} />
            </button>
            <button
              onClick={() => {
                setNewTagName('')
                setShowNewTagInput(false)
              }}
              className="p-1 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowNewTagInput(true)}
            className="w-full flex items-center justify-center space-x-2 py-2 text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded transition-colors"
          >
            <Plus size={12} />
            <span>创建新标签</span>
          </button>
        )}
      </div>
    </div>
  )

  return createPortal(editorContent, document.body)
} 