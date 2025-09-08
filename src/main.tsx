import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/index.css'
import 'highlight.js/styles/github.css'
import { initMathJax } from './utils/markdown'

// 等待DOM准备好后再初始化MathJax
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM已准备好，开始初始化MathJax');
  initMathJax();
});

const root = createRoot(document.getElementById('root')!)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
) 