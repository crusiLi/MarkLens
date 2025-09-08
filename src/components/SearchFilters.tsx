import React, { useState } from 'react'
import { 
  Filter, 
  Calendar, 
  FileText, 
  SortAsc, 
  SortDesc, 
  X,
  ChevronDown,
  Tag
} from 'lucide-react'
import { useAppStore } from '@/store'
import { SearchFilters as SearchFiltersType } from '@/types'
import clsx from 'clsx'

interface SearchFiltersProps {
  isOpen: boolean
  onClose: () => void
}

export function SearchFilters({ isOpen, onClose }: SearchFiltersProps) {
  const { searchFilters, updateSearchFilters, resetSearchFilters, search, searchQuery, allTags } = useAppStore()
  const [showFileTypes, setShowFileTypes] = useState(false)
  const [showTimeRange, setShowTimeRange] = useState(false)
  const [showSort, setShowSort] = useState(false)
  const [showTags, setShowTags] = useState(false)

  const fileTypeOptions = [
    { value: 'all', label: '所有文件', count: 0 },
    { value: 'md', label: 'Markdown (.md)', count: 0 },
    { value: 'txt', label: '文本文件 (.txt)', count: 0 },
    { value: 'markdown', label: 'Markdown (.markdown)', count: 0 },
  ]

  const timeRangeOptions = [
    { value: 'all', label: '所有时间' },
    { value: 'today', label: '今天' },
    { value: 'week', label: '本周' },
    { value: 'month', label: '本月' },
    { value: 'year', label: '本年' },
  ]

  const sortOptions = [
    { value: 'name', label: '按名称' },
    { value: 'modified', label: '按修改时间' },
    { value: 'size', label: '按大小' },
  ]

  const handleFileTypeChange = (fileType: string) => {
    let newFileTypes = [...searchFilters.fileTypes]
    
    if (fileType === 'all') {
      newFileTypes = ['all']
    } else {
      // 移除 'all' 选项
      newFileTypes = newFileTypes.filter(type => type !== 'all')
      
      if (newFileTypes.includes(fileType)) {
        newFileTypes = newFileTypes.filter(type => type !== fileType)
      } else {
        newFileTypes.push(fileType)
      }
      
      // 如果没有选择任何类型，则默认选择 'all'
      if (newFileTypes.length === 0) {
        newFileTypes = ['all']
      }
    }
    
    updateSearchFilters({ fileTypes: newFileTypes })
    
    // 重新执行搜索
    if (searchQuery) {
      search(searchQuery)
    }
  }

  const handleTimeRangeChange = (timeRange: SearchFiltersType['timeRange']) => {
    updateSearchFilters({ timeRange })
    
    // 重新执行搜索
    if (searchQuery) {
      search(searchQuery)
    }
  }

  const handleSortChange = (sortBy: SearchFiltersType['sortBy']) => {
    updateSearchFilters({ sortBy })
    
    // 重新执行搜索
    if (searchQuery) {
      search(searchQuery)
    }
  }

  const handleSortOrderChange = () => {
    const newOrder = searchFilters.sortOrder === 'asc' ? 'desc' : 'asc'
    updateSearchFilters({ sortOrder: newOrder })
    
    // 重新执行搜索
    if (searchQuery) {
      search(searchQuery)
    }
  }

  const handleTagChange = (tag: string) => {
    let newTags = [...(searchFilters.tags || [])]
    
    if (newTags.includes(tag)) {
      newTags = newTags.filter(t => t !== tag)
    } else {
      newTags.push(tag)
    }
    
    updateSearchFilters({ tags: newTags })
    
    // 重新执行搜索
    if (searchQuery) {
      search(searchQuery)
    }
  }

  const handleReset = () => {
    resetSearchFilters()
    
    // 重新执行搜索
    if (searchQuery) {
      search(searchQuery)
    }
  }

  if (!isOpen) return null

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg p-4 mx-3 mb-3">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Filter size={16} className="text-slate-500" />
          <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">搜索过滤</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleReset}
            className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            重置
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
          >
            <X size={14} className="text-slate-500" />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* 文件类型过滤 */}
        <div>
          <button
            onClick={() => setShowFileTypes(!showFileTypes)}
            className="flex items-center justify-between w-full text-left p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <div className="flex items-center space-x-2">
              <FileText size={14} className="text-slate-500" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">文件类型</span>
            </div>
            <ChevronDown 
              size={14} 
              className={clsx(
                'text-slate-500 transition-transform',
                showFileTypes && 'transform rotate-180'
              )} 
            />
          </button>
          
          {showFileTypes && (
            <div className="mt-2 space-y-2 pl-6">
              {fileTypeOptions.map(option => (
                <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={searchFilters.fileTypes.includes(option.value)}
                    onChange={() => handleFileTypeChange(option.value)}
                    className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                  />
                  <span className="text-sm text-slate-600 dark:text-slate-400">{option.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* 时间范围过滤 */}
        <div>
          <button
            onClick={() => setShowTimeRange(!showTimeRange)}
            className="flex items-center justify-between w-full text-left p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <div className="flex items-center space-x-2">
              <Calendar size={14} className="text-slate-500" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">时间范围</span>
            </div>
            <ChevronDown 
              size={14} 
              className={clsx(
                'text-slate-500 transition-transform',
                showTimeRange && 'transform rotate-180'
              )} 
            />
          </button>
          
          {showTimeRange && (
            <div className="mt-2 space-y-2 pl-6">
              {timeRangeOptions.map(option => (
                <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="timeRange"
                    value={option.value}
                    checked={searchFilters.timeRange === option.value}
                    onChange={() => handleTimeRangeChange(option.value as SearchFiltersType['timeRange'])}
                    className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
                  />
                  <span className="text-sm text-slate-600 dark:text-slate-400">{option.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* 标签过滤 */}
        {allTags.length > 0 && (
          <div>
            <button
              onClick={() => setShowTags(!showTags)}
              className="flex items-center justify-between w-full text-left p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Tag size={14} className="text-slate-500" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">标签</span>
                {searchFilters.tags && searchFilters.tags.length > 0 && (
                  <span className="text-xs bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 px-2 py-0.5 rounded-full">
                    {searchFilters.tags.length}
                  </span>
                )}
              </div>
              <ChevronDown 
                size={14} 
                className={clsx(
                  'text-slate-500 transition-transform',
                  showTags && 'transform rotate-180'
                )} 
              />
            </button>
            
            {showTags && (
              <div className="mt-2 space-y-2 pl-6 max-h-32 overflow-y-auto">
                {allTags.map(tag => (
                  <label key={tag} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={searchFilters.tags?.includes(tag) || false}
                      onChange={() => handleTagChange(tag)}
                      className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-400">{tag}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 排序选项 */}
        <div>
          <button
            onClick={() => setShowSort(!showSort)}
            className="flex items-center justify-between w-full text-left p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <div className="flex items-center space-x-2">
              {searchFilters.sortOrder === 'asc' ? (
                <SortAsc size={14} className="text-slate-500" />
              ) : (
                <SortDesc size={14} className="text-slate-500" />
              )}
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">排序</span>
            </div>
            <ChevronDown 
              size={14} 
              className={clsx(
                'text-slate-500 transition-transform',
                showSort && 'transform rotate-180'
              )} 
            />
          </button>
          
          {showSort && (
            <div className="mt-2 space-y-2 pl-6">
              <div className="space-y-2">
                {sortOptions.map(option => (
                  <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="sortBy"
                      value={option.value}
                      checked={searchFilters.sortBy === option.value}
                      onChange={() => handleSortChange(option.value as SearchFiltersType['sortBy'])}
                      className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-400">{option.label}</span>
                  </label>
                ))}
              </div>
              
              <div className="pt-2 border-t border-slate-200 dark:border-slate-600">
                <button
                  onClick={handleSortOrderChange}
                  className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                >
                  {searchFilters.sortOrder === 'asc' ? (
                    <>
                      <SortAsc size={14} />
                      <span>升序</span>
                    </>
                  ) : (
                    <>
                      <SortDesc size={14} />
                      <span>降序</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 