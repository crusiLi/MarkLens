import React, { useEffect, useRef } from 'react'
import { Edit3, Trash2, Plus, FileText, Folder, Copy } from 'lucide-react'
import { useAppStore } from '@/store'
import { FileItem } from '@/types'
import clsx from 'clsx'

interface FileContextMenuProps {
  isOpen: boolean
  position: { x: number; y: number }
  file: FileItem | null
  onClose: () => void
  onNewFile: () => void
  onNewFolder: () => void
  onRename: () => void
}

export function FileContextMenu({
  isOpen,
  position,
  file,
  onClose,
  onNewFile,
  onNewFolder,
  onRename
}: FileContextMenuProps) {
  const { deleteFile } = useAppStore()
  const menuRef = useRef<HTMLDivElement>(null)

  // 处理删除
  const handleDelete = () => {
    if (file && window.confirm(`确定要删除 "${file.name}" 吗？`)) {
      deleteFile(file.id)
      
      // 显示删除成功提示
      const event = new CustomEvent('showToast', {
        detail: { 
          message: `${file.type === 'file' ? '文件' : '文件夹'} "${file.name}" 已删除`, 
          type: 'success' 
        }
      })
      window.dispatchEvent(event)
    }
    onClose()
  }

  // 处理复制
  const handleCopy = () => {
    if (file && file.content) {
      navigator.clipboard.writeText(file.content).then(() => {
        const event = new CustomEvent('showToast', {
          detail: { 
            message: '内容已复制到剪贴板', 
            type: 'success' 
          }
        })
        window.dispatchEvent(event)
      }).catch(() => {
        const event = new CustomEvent('showToast', {
          detail: { 
            message: '复制失败', 
            type: 'error' 
          }
        })
        window.dispatchEvent(event)
      })
    }
    onClose()
  }

  // 点击外部关闭菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  // ESC键关闭菜单
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen || !file) return null

  const menuItems = [
    // 文件夹特有操作
    ...(file.type === 'folder' ? [
      {
        icon: FileText,
        label: '新建文件',
        action: onNewFile,
        className: 'text-green-600 dark:text-green-400'
      },
      {
        icon: Folder,
        label: '新建文件夹',
        action: onNewFolder,
        className: 'text-blue-600 dark:text-blue-400'
      },
      { type: 'separator' }
    ] : []),
    
    // 通用操作
    {
      icon: Edit3,
      label: '重命名',
      action: onRename,
      className: 'text-slate-600 dark:text-slate-400'
    },
    
    // 文件特有操作
    ...(file.type === 'file' ? [
      {
        icon: Copy,
        label: '复制内容',
        action: handleCopy,
        className: 'text-slate-600 dark:text-slate-400'
      }
    ] : []),
    
    { type: 'separator' },
    
    {
      icon: Trash2,
      label: '删除',
      action: handleDelete,
      className: 'text-red-600 dark:text-red-400',
      dangerous: true
    }
  ]

  return (
    <div
      ref={menuRef}
      className="fixed bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-50 py-2 min-w-[160px]"
      style={{
        left: position.x,
        top: position.y,
      }}
    >
      {menuItems.map((item, index) => {
        if (item.type === 'separator') {
          return (
            <div
              key={index}
              className="my-1 border-t border-slate-200 dark:border-slate-600"
            />
          )
        }

        const Icon = item.icon
        return (
          <button
            key={index}
            onClick={item.action}
            className={clsx(
              'w-full flex items-center space-x-3 px-4 py-2 text-sm transition-all duration-200 hover:bg-slate-50 dark:hover:bg-slate-700',
              item.dangerous && 'hover:bg-red-50 dark:hover:bg-red-900/20',
              item.className
            )}
          >
            {Icon && <Icon size={16} />}
            <span className="font-medium">{item.label}</span>
          </button>
        )
      })}
    </div>
  )
} 