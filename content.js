class SidebarManager {
    constructor() {
        this.selectedText = '';
        this.currentContent = '';
        
        // Create sidebar with Shadow DOM
        this.sidebar = document.createElement('div');
        this.sidebar.id = 'lit-helper-sidebar';
        this.shadowRoot = this.sidebar.attachShadow({ mode: 'open' });
        
        // Import styles and create container
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="${chrome.runtime.getURL('sidebar.css')}">
            <div id="sidebar-container">
                <div id="sidebar-header">
                    <h3>Lit-Helper AI Assistant</h3>
                    <button id="close-btn">&times;</button>
                </div>
                <div id="sidebar-content"></div>
            </div>
        `;
        
        this.container = this.shadowRoot.getElementById('sidebar-container');
        this.contentArea = this.shadowRoot.getElementById('sidebar-content');
        
        // Style the sidebar host element
        this.sidebar.style.position = 'fixed';
        this.sidebar.style.right = '0';
        this.sidebar.style.top = '0';
        this.sidebar.style.height = '100%';
        this.sidebar.style.width = '400px';
        this.sidebar.style.display = 'none';
        this.sidebar.style.zIndex = '10000';
        
        document.body.appendChild(this.sidebar);
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Listen for messages
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleMessage(message);
        });
        
        // Cleanup on page unload
        window.addEventListener('beforeunload', () => this.cleanup());
    }
    
    setupEventListeners() {
        // Close button
        const closeBtn = this.shadowRoot.getElementById('close-btn');
        closeBtn.addEventListener('click', () => this.toggle());
        
        // Listen for context menu trigger
        document.addEventListener('mousedown', (e) => {
            if (e.button === 2) { // Right click
                this.selectedText = window.getSelection().toString();
            }
        }, true);
    }
    
    handleMessage(message) {
        switch (message.type) {
            case 'TOGGLE_SIDEBAR':
                this.toggle();
                break;
            case 'LOADING':
                this.showLoading();
                this.wrapSelectedText();
                break;
            case 'UPDATE':
                this.updateContent(message.content);
                break;
            case 'DONE':
                this.formatContent();
                break;
            case 'ERROR':
                this.showError(message.content);
                break;
        }
    }

    showLoading() {
        this.currentContent = '';
        this.contentArea.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>正在思考中...</p>
            </div>
        `;
        this.sidebar.style.display = 'block';
    }

    showError(msg) {
        this.contentArea.innerHTML = `
            <div class="error">
                <p>${msg}</p>
            </div>
        `;
        this.sidebar.style.display = 'block';
    }
    
    updateContent(content) {
        // First update clears loading message
        if (this.currentContent === '') {
            this.contentArea.innerHTML = '<pre class="content-pre"></pre>';
        }
        this.currentContent += content;
        const pre = this.contentArea.querySelector('.content-pre');
        if (pre) {
            pre.textContent = this.currentContent;
        }
    }
    
    formatContent() {
        const pre = this.contentArea.querySelector('.content-pre');
        if (!pre) return;
        
        // Convert markdown bold to HTML
        let formattedHtml = this.currentContent
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
        
        this.contentArea.innerHTML = `<div class="formatted-content">${formattedHtml}</div>`;
    }

    renderTerm(data) {
        this.contentArea.innerHTML = `
            <div class="term-content">
                ${this.formatTermData(data)}
            </div>
        `;
        this.sidebar.style.display = 'block';
    }

    renderSentence(data) {
        this.contentArea.innerHTML = `
            <div class="sentence-content">
                ${this.formatSentenceData(data)}
            </div>
        `;
        this.sidebar.style.display = 'block';
    }
    
    formatTermData(data) {
        // Format term explanation data
        return data.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                   .replace(/\n/g, '<br>');
    }
    
    formatSentenceData(data) {
        // Format sentence analysis data
        return data.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                   .replace(/\n/g, '<br>');
    }

    toggle() {
        this.sidebar.style.display = this.sidebar.style.display === 'none' ? 'block' : 'none';
    }

    wrapSelectedText() {
        const selectedText = window.getSelection().toString();
        if (selectedText) {
            const range = window.getSelection().getRangeAt(0);
            const mark = document.createElement('mark');
            mark.className = 'neon';
            range.surroundContents(mark);
        }
    }

    cleanup() {
        this.sidebar.remove();
    }
}

const sidebarManager = new SidebarManager();
