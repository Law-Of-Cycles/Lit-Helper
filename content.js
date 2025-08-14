let panel;
let lastMouseX = 0;
let lastMouseY = 0;
let panelContentHolder;

// 记录鼠标最后右键的位置
document.addEventListener('mousedown', (e) => {
    if (e.button === 2) { // 2代表右键
        lastMouseX = e.pageX;
        lastMouseY = e.pageY;
    }
}, true);

// 监听来自background.js的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.type) {
        case 'LOADING':
            // 初始化面板并显示“加载中”
            showFloatingPanel(lastMouseX, lastMouseY);
            panelContentHolder.innerHTML = '正在思考中...';
            break;
        case 'UPDATE':
            // 首次更新时，清空“加载中”提示
            if (panelContentHolder.innerHTML === '正在思考中...') {
                panelContentHolder.innerHTML = '';
            }
            // 将新收到的文本块追加到内容中 (并处理换行符)
            panelContentHolder.innerText += message.content;
            break;
        case 'DONE':
            // （可选）流结束后可以做一些处理，比如格式化markdown
            formatContent();
            break;
        case 'ERROR':
            showFloatingPanel(lastMouseX, lastMouseY);
            panelContentHolder.innerHTML = `<span style="color: red;">${message.content}</span>`;
            break;
    }
});

function showFloatingPanel(x, y) {
    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'lit-helper-panel';

        // 使用<pre>标签来容纳内容，以保留所有空格和换行
        panelContentHolder = document.createElement('pre');
        panelContentHolder.id = 'lit-helper-content';
        panel.appendChild(panelContentHolder);
        
        document.body.appendChild(panel);

        // 点击外部关闭面板
        document.addEventListener('click', (e) => {
            if (panel && !panel.contains(e.target)) {
                panel.style.display = 'none';
            }
        }, true);
    }

    // 调整位置，避免超出屏幕
    const panelWidth = Math.min(450, window.innerWidth - 40);
    panel.style.maxWidth = `${panelWidth}px`;
    
    let left = x + 10;
    if (left + panelWidth > window.innerWidth) {
        left = window.innerWidth - panelWidth - 20;
    }

    panel.style.top = `${y + 10}px`;
    panel.style.left = `${left}px`;
    panel.style.display = 'block';
}

// 流结束后，对最终内容进行格式化
function formatContent() {
    if (!panelContentHolder) return;
    // 将 **text** 这样的markdown粗体转换为<strong>标签
    let finalHtml = panelContentHolder.innerText;
    finalHtml = finalHtml.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    panelContentHolder.innerHTML = finalHtml;
}