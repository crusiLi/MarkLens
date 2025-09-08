import React, { useState, useEffect, useRef } from 'react'
import { X, File, FileText, Folder, Plus } from 'lucide-react'
import { useAppStore } from '@/store'
import { FileItem } from '@/types'
import clsx from 'clsx'

interface NewFileModalProps {
  isOpen: boolean
  onClose: () => void
  parentFolder?: FileItem | null
}

export function NewFileModal({ isOpen, onClose, parentFolder }: NewFileModalProps) {
  const { addFile, openFile, files } = useAppStore()
  const [fileName, setFileName] = useState('')
  const [fileType, setFileType] = useState<'file' | 'folder'>('file')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  
  const parentPath = parentFolder?.path || ''

  // 重置表单
  const resetForm = () => {
    setFileName('')
    setFileType('file')
    setError('')
  }

  // 监听模态框打开
  useEffect(() => {
    if (isOpen) {
      resetForm()
      // 延迟聚焦，确保模态框已经渲染
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }
  }, [isOpen])

  // 验证文件名
  const validateFileName = (name: string): string => {
    if (!name.trim()) {
      return '文件名不能为空'
    }

    // 检查文件名是否包含非法字符
    const invalidChars = /[<>:"/\\|?*\x00-\x1F]/
    if (invalidChars.test(name)) {
      return '文件名包含非法字符'
    }

    // 检查是否与现有文件重复
    const fullPath = parentPath ? `${parentPath}/${name}` : name
    const existingFile = findFileByPath(files, fullPath)
    if (existingFile) {
      return '文件名已存在'
    }

    return ''
  }

  // 递归查找文件
  const findFileByPath = (files: FileItem[], path: string): FileItem | null => {
    for (const file of files) {
      if (file.path === path) {
        return file
      }
      if (file.children) {
        const found = findFileByPath(file.children, path)
        if (found) return found
      }
    }
    return null
  }

  // 处理文件名变化
  const handleFileNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setFileName(value)
    
    // 实时验证
    if (value.trim()) {
      const validationError = validateFileName(value)
      setError(validationError)
    } else {
      setError('')
    }
  }

  // 处理创建
  const handleCreate = () => {
    const trimmedName = fileName.trim()
    
    if (!trimmedName) {
      setError('文件名不能为空')
      return
    }

    const validationError = validateFileName(trimmedName)
    if (validationError) {
      setError(validationError)
      return
    }

    // 自动添加扩展名
    let finalName = trimmedName
    if (fileType === 'file' && !finalName.includes('.')) {
      finalName = `${finalName}.md`
    }

    const fullPath = parentPath ? `${parentPath}/${finalName}` : finalName
    const newFile: FileItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: finalName,
      type: fileType,
      path: fullPath,
      content: fileType === 'file' ? `# ${finalName.replace(/\.[^/.]+$/, '')}\n\n开始你的写作...\n` : undefined,
      children: fileType === 'folder' ? [] : undefined,
      modified: new Date()
    }

    addFile(newFile)
    
    // 如果创建的是文件，立即打开
    if (fileType === 'file') {
      openFile(newFile)
    }

    // 显示成功提示
    const event = new CustomEvent('showToast', {
      detail: { 
        message: `${fileType === 'file' ? '文件' : '文件夹'} "${finalName}" 创建成功`, 
        type: 'success' 
      }
    })
    window.dispatchEvent(event)

    onClose()
  }

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleCreate()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-700">
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
              <Plus size={20} className="text-primary-600 dark:text-primary-400" />
            </div>
                         <div>
               <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                 新建{fileType === 'file' ? '文件' : '文件夹'}
               </h3>
               <p className="text-sm text-slate-500 dark:text-slate-400">
                 {parentFolder 
                   ? `在 "${parentFolder.name}" 中创建新的${fileType === 'file' ? 'Markdown文件' : '文件夹'}`
                   : `创建新的${fileType === 'file' ? 'Markdown文件' : '文件夹'}`
                 }
               </p>
             </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all duration-200"
          >
            <X size={20} className="text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        {/* 内容 */}
        <div className="p-6 space-y-4">
          {/* 类型选择 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              类型
            </label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setFileType('file')}
                className={clsx(
                  'flex items-center space-x-2 px-4 py-2.5 rounded-xl border transition-all duration-200 flex-1',
                  fileType === 'file'
                    ? 'bg-primary-50 border-primary-200 text-primary-700 dark:bg-primary-900/30 dark:border-primary-600 dark:text-primary-300'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-600'
                )}
              >
                <FileText size={16} />
                <span className="text-sm font-medium">文件</span>
              </button>
              <button
                type="button"
                onClick={() => setFileType('folder')}
                className={clsx(
                  'flex items-center space-x-2 px-4 py-2.5 rounded-xl border transition-all duration-200 flex-1',
                  fileType === 'folder'
                    ? 'bg-primary-50 border-primary-200 text-primary-700 dark:bg-primary-900/30 dark:border-primary-600 dark:text-primary-300'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-600'
                )}
              >
                <Folder size={16} />
                <span className="text-sm font-medium">文件夹</span>
              </button>
            </div>
          </div>

          {/* 文件名输入 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {fileType === 'file' ? '文件名' : '文件夹名'}
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={fileName}
                onChange={handleFileNameChange}
                onKeyDown={handleKeyDown}
                placeholder={fileType === 'file' ? '例如：my-document' : '例如：my-folder'}
                className={clsx(
                  'w-full px-4 py-2.5 border rounded-xl transition-all duration-200',
                  'bg-white dark:bg-slate-700',
                  'text-slate-800 dark:text-slate-200',
                  'placeholder-slate-400',
                  'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
                  error
                    ? 'border-red-300 dark:border-red-600'
                    : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                )}
              />
              {fileType === 'file' && fileName && !fileName.includes('.') && (
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-slate-400">
                  .md
                </span>
              )}
            </div>
            {error && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
            {fileType === 'file' && !error && fileName && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {fileName.includes('.') ? '文件名包含扩展名' : '将自动添加 .md 扩展名'}
              </p>
            )}
          </div>

          {/* 预览 */}
          {fileName && (
            <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">将创建：</p>
              <div className="flex items-center space-x-2">
                {fileType === 'file' ? (
                  <FileText size={16} className="text-primary-500" />
                ) : (
                  <Folder size={16} className="text-primary-500" />
                )}
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {fileType === 'file' && !fileName.includes('.') ? `${fileName}.md` : fileName}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 底部 */}
        <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all duration-200"
          >
            取消
          </button>
          <button
            onClick={handleCreate}
            disabled={!fileName.trim() || !!error}
            className={clsx(
              'px-6 py-2 text-sm font-medium rounded-xl transition-all duration-200',
              !fileName.trim() || !!error
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-primary-500 hover:bg-primary-600 text-white shadow-lg hover:shadow-xl hover:scale-105'
            )}
          >
            创建
          </button>
        </div>
      </div>
    </div>
  )
} 