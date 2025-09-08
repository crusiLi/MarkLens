import React, { useState, useCallback, useEffect, useRef } from 'react'
import { X, Plus, Minus, Check } from 'lucide-react'
import clsx from 'clsx'

interface TableEditorProps {
  isOpen: boolean
  onClose: () => void
  onInsert: (tableMarkdown: string) => void
  initialData?: string[][] // 可选的初始表格数据
}

export function TableEditor({ isOpen, onClose, onInsert, initialData }: TableEditorProps) {
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [tableData, setTableData] = useState<string[][]>(() => {
    if (initialData) {
      return initialData
    }
    return Array(3).fill(null).map(() => Array(3).fill(''))
  })
  const modalRef = useRef<HTMLDivElement>(null)

  // 初始化表格数据
  useEffect(() => {
    if (initialData) {
      setTableData(initialData)
      setRows(initialData.length)
      setCols(initialData[0]?.length || 3)
    } else {
      // 创建新的空表格
      const newData = Array(rows).fill(null).map(() => Array(cols).fill(''))
      setTableData(newData)
    }
  }, [rows, cols, initialData])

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

  // 更新单元格内容
  const updateCell = useCallback((rowIndex: number, colIndex: number, value: string) => {
    setTableData(prev => {
      const newData = [...prev]
      newData[rowIndex] = [...newData[rowIndex]]
      newData[rowIndex][colIndex] = value
      return newData
    })
  }, [])

  // 添加行
  const addRow = useCallback(() => {
    const newRows = rows + 1
    setRows(newRows)
    setTableData(prev => [...prev, Array(cols).fill('')])
  }, [rows, cols])

  // 删除行
  const removeRow = useCallback(() => {
    if (rows > 1) {
      const newRows = rows - 1
      setRows(newRows)
      setTableData(prev => prev.slice(0, -1))
    }
  }, [rows])

  // 添加列
  const addCol = useCallback(() => {
    const newCols = cols + 1
    setCols(newCols)
    setTableData(prev => prev.map(row => [...row, '']))
  }, [cols])

  // 删除列
  const removeCol = useCallback(() => {
    if (cols > 1) {
      const newCols = cols - 1
      setCols(newCols)
      setTableData(prev => prev.map(row => row.slice(0, -1)))
    }
  }, [cols])

  // 生成Markdown表格
  const generateMarkdown = useCallback(() => {
    let markdown = ''
    
    // 表头
    markdown += '| ' + tableData[0].join(' | ') + ' |\n'
    
    // 分隔线
    markdown += '| ' + Array(cols).fill('---').join(' | ') + ' |\n'
    
    // 数据行
    for (let i = 1; i < rows; i++) {
      markdown += '| ' + tableData[i].join(' | ') + ' |\n'
    }
    
    return markdown
  }, [tableData, rows, cols])

  // 插入表格
  const handleInsert = useCallback(() => {
    const markdown = generateMarkdown()
    onInsert(markdown)
    onClose()
  }, [generateMarkdown, onInsert, onClose])

  // 重置表格
  const handleReset = useCallback(() => {
    setRows(3)
    setCols(3)
    setTableData(Array(3).fill(null).map(() => Array(3).fill('')))
  }, [])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div
        ref={modalRef}
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-4xl max-h-[90vh] overflow-hidden"
      >
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              表格编辑器
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              创建和编辑Markdown表格
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
          >
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* 工具栏 */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">行数:</span>
              <button
                onClick={removeRow}
                disabled={rows <= 1}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Minus size={16} />
              </button>
              <span className="w-8 text-center text-sm font-mono">{rows}</span>
              <button
                onClick={addRow}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">列数:</span>
              <button
                onClick={removeCol}
                disabled={cols <= 1}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Minus size={16} />
              </button>
              <span className="w-8 text-center text-sm font-mono">{cols}</span>
              <button
                onClick={addCol}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
          >
            重置
          </button>
        </div>

        {/* 表格编辑区域 */}
        <div className="p-6 overflow-auto max-h-96">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  {Array(cols).fill(null).map((_, colIndex) => (
                    <th key={colIndex} className="border border-slate-300 dark:border-slate-600 p-2 bg-slate-100 dark:bg-slate-700">
                      <input
                        type="text"
                        value={tableData[0]?.[colIndex] || ''}
                        onChange={(e) => updateCell(0, colIndex, e.target.value)}
                        placeholder={`列 ${colIndex + 1}`}
                        className="w-full px-2 py-1 text-sm bg-transparent border-none outline-none text-center font-medium"
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array(rows - 1).fill(null).map((_, rowIndex) => (
                  <tr key={rowIndex + 1}>
                    {Array(cols).fill(null).map((_, colIndex) => (
                      <td key={colIndex} className="border border-slate-300 dark:border-slate-600 p-2">
                        <input
                          type="text"
                          value={tableData[rowIndex + 1]?.[colIndex] || ''}
                          onChange={(e) => updateCell(rowIndex + 1, colIndex, e.target.value)}
                          placeholder="内容"
                          className="w-full px-2 py-1 text-sm bg-transparent border-none outline-none text-center"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 预览区域 */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <div className="mb-3">
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Markdown预览:</h3>
            <pre className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3 text-xs font-mono overflow-x-auto">
              {generateMarkdown()}
            </pre>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleInsert}
            className="px-6 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-colors flex items-center space-x-2"
          >
            <Check size={16} />
            <span>插入表格</span>
          </button>
        </div>
      </div>
    </div>
  )
} 