import React, { useState, useRef, useEffect } from 'react'
import { X, Plus, Tag, Trash2, Search, Hash } from 'lucide-react'
import { useAppStore } from '@/store'
import { FileItem } from '@/types'
import clsx from 'clsx'

interface TagManagerProps {
  isOpen: boolean
  onClose: () => void
  file: FileItem | null
}

export function TagManager({ isOpen, onClose, file }: TagManagerProps) {
  const { allTags, addTagToFile, removeTagFromFile, createTag, deleteTag } = useAppStore()
  const [newTagName, setNewTagName] = useState('')
  const [showNewTagInput, setShowNewTagInput] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const modalRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  
  // 常用标签推荐
  const suggestedTags = ['工作', '个人', '学习', '项目', '重要', '草稿', '完成', '待办']

  // 处理点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  // 自动聚焦输入框
  useEffect(() => {
    if (showNewTagInput && inputRef.current) {
      inputRef.current.focus()
    }
  }, [showNewTagInput])

  const handleAddTag = (tag: string) => {
    if (file && file.type === 'file') {
      addTagToFile(file.id, tag)
    }
  }

  const handleRemoveTag = (tag: string) => {
    if (file && file.type === 'file') {
      removeTagFromFile(file.id, tag)
    }
  }

  const handleCreateNewTag = () => {
    if (newTagName.trim() && !allTags.includes(newTagName.trim())) {
      const tag = newTagName.trim()
      createTag(tag)
      if (file && file.type === 'file') {
        addTagToFile(file.id, tag)
      }
      setNewTagName('')
      setShowNewTagInput(false)
    }
  }

  // 快速创建并添加标签
  const handleQuickCreateTag = (tagName: string) => {
    if (!allTags.includes(tagName)) {
      createTag(tagName)
    }
    if (file && file.type === 'file') {
      addTagToFile(file.id, tagName)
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

  const getTagColor = (tag: string) => {
    // 基于标签名生成一致的颜色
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

  if (!isOpen || !file || file.type !== 'file') return null

  const fileTags = file.tags || []
  
  // 过滤可用标签
  const filteredAllTags = allTags.filter(tag => 
    tag.toLowerCase().includes(searchQuery.toLowerCase())
  )
  const availableTags = filteredAllTags.filter(tag => !fileTags.includes(tag))
  
  // 过滤推荐标签
  const filteredSuggestedTags = suggestedTags.filter(tag => 
    !allTags.includes(tag) && 
    tag.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div
        ref={modalRef}
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-lg max-h-[80vh] overflow-hidden"
      >
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center">
              <Hash size={20} className="mr-2 text-primary-500" />
              标签管理
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              为 "{file.name}" 管理标签
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
          >
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* 搜索栏 */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索标签..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>

        {/* 当前文件的标签 */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 flex items-center">
            <Tag size={14} className="mr-2" />
            当前标签 {fileTags.length > 0 && <span className="ml-1 text-xs text-slate-500">({fileTags.length})</span>}
          </h3>
          {fileTags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {fileTags.map(tag => (
                <div
                  key={tag}
                  className={clsx(
                    'inline-flex items-center px-3 py-2 rounded-full text-sm font-medium transition-all hover:scale-105',
                    getTagColor(tag)
                  )}
                >
                  <span>{tag}</span>
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-2 hover:bg-black/20 dark:hover:bg-white/20 rounded-full p-1 transition-colors"
                    title="移除标签"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Tag size={32} className="mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                该文件还没有标签
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                从下方选择或创建标签
              </p>
            </div>
          )}
        </div>

        {/* 推荐标签 */}
        {filteredSuggestedTags.length > 0 && (
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 flex items-center">
              <Plus size={14} className="mr-2" />
              推荐标签
            </h3>
            <div className="flex flex-wrap gap-2">
              {filteredSuggestedTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => handleQuickCreateTag(tag)}
                  className="inline-flex items-center px-3 py-2 rounded-full text-sm font-medium bg-primary-100 text-primary-700 hover:bg-primary-200 dark:bg-primary-900/30 dark:text-primary-400 dark:hover:bg-primary-900/50 transition-colors"
                >
                  <Plus size={12} className="mr-1" />
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 可用标签 */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center">
              <Tag size={14} className="mr-2" />
              可用标签 {availableTags.length > 0 && <span className="ml-1 text-xs text-slate-500">({availableTags.length})</span>}
            </h3>
            <button
              onClick={() => setShowNewTagInput(true)}
              className="flex items-center space-x-1 text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors px-3 py-1.5 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/30"
            >
              <Plus size={12} />
              <span>新建标签</span>
            </button>
          </div>

          {/* 新建标签输入 */}
          {showNewTagInput && (
            <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <input
                ref={inputRef}
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="输入新标签名称..."
                className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <div className="flex items-center justify-end space-x-2 mt-2">
                <button
                  onClick={() => {
                    setNewTagName('')
                    setShowNewTagInput(false)
                  }}
                  className="px-3 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateNewTag}
                  disabled={!newTagName.trim() || allTags.includes(newTagName.trim())}
                  className="px-3 py-1 text-xs bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  创建
                </button>
              </div>
            </div>
          )}

          {/* 标签列表 */}
          <div className="max-h-60 overflow-y-auto">
            {availableTags.length > 0 ? (
              <div className="space-y-2">
                {availableTags.map(tag => (
                  <div
                    key={tag}
                    className="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    <div
                      className={clsx(
                        'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
                        getTagColor(tag)
                      )}
                    >
                      <Tag size={12} className="mr-1" />
                      <span>{tag}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleAddTag(tag)}
                        className="p-1 text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
                        title="添加到文件"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        onClick={() => deleteTag(tag)}
                        className="p-1 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                        title="删除标签"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
                {allTags.length === 0 ? '还没有创建任何标签' : '没有可用的标签'}
              </p>
            )}
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  )
} 