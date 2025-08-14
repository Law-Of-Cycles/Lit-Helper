// === 新增功能：自动格式化和补全API URL ===
function formatApiUrl() {
    const apiUrlInput = document.getElementById('apiUrl');
    let url = apiUrlInput.value.trim();

    if (!url) {
        return; // 如果为空，不处理
    }

    // 1. 确保有 http:// 或 https://
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }

    // 2. 移除末尾可能存在的斜杠，方便统一处理
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }

    // 3. 检查并补全路径
    const requiredPath = '/v1/chat/completions';
    if (!url.endsWith(requiredPath)) {
        if (url.endsWith('/v1')) {
            url += '/chat/completions';
        } else {
            url += requiredPath;
        }
    }

    apiUrlInput.value = url;
}


// 保存设置
function save_options() {
  formatApiUrl(); // 保存前再次格式化，确保无误
  const apiUrl = document.getElementById('apiUrl').value;
  const apiKey = document.getElementById('apiKey').value;
  const modelName = document.getElementById('modelName').value; // 获取模型名称
  const promptTerm = document.getElementById('promptTerm').value;
  const promptSentence = document.getElementById('promptSentence').value;

  chrome.storage.sync.set({
    apiUrl: apiUrl,
    apiKey: apiKey,
    modelName: modelName, // 保存模型名称
    promptTerm: promptTerm,
    promptSentence: promptSentence
  }, () => {
    const status = document.getElementById('saveStatus');
    status.textContent = '设置已保存！';
    status.style.color = 'green';
    setTimeout(() => {
      status.textContent = '';
    }, 2000);
  });
}

// 加载已保存的设置
function restore_options() {
  chrome.storage.sync.get(['apiUrl', 'apiKey', 'modelName', 'promptTerm', 'promptSentence'], (items) => {
    document.getElementById('apiUrl').value = items.apiUrl || 'https://api.openai.com/v1/chat/completions';
    document.getElementById('apiKey').value = items.apiKey || '';
    document.getElementById('modelName').value = items.modelName || 'gpt-4o'; // 加载模型名称，默认为 gpt-4o
    document.getElementById('promptTerm').value = items.promptTerm || getDefaultPromptTerm();
    document.getElementById('promptSentence').value = items.promptSentence || getDefaultPromptSentence();
  });
}

// 测试API连接
async function testApiConnection() {
    const apiUrl = document.getElementById('apiUrl').value;
    const apiKey = document.getElementById('apiKey').value;
    const modelName = document.getElementById('modelName').value; // 获取模型名称用于测试
    const testStatus = document.getElementById('testStatus');

    if (!apiUrl || !apiKey || !modelName) {
        testStatus.innerHTML = '请先填写 API 端点、密钥和模型名称。';
        testStatus.className = 'status-error';
        return;
    }

    testStatus.innerHTML = '正在测试中...';
    testStatus.className = 'status-testing';

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: modelName, // 使用用户指定的模型
                messages: [{ role: "user", content: "Hello" }],
                max_tokens: 5
            })
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`请求失败，状态码: ${response.status}. 响应: ${errorBody}`);
        }
        
        await response.json(); 

        testStatus.innerHTML = '✅ 连接成功！API配置有效。';
        testStatus.className = 'status-success';

    } catch (error) {
        console.error('API Test Error:', error);
        testStatus.innerHTML = `❌ 连接失败: ${error.message}`;
        testStatus.className = 'status-error';
    }
}

// 默认Prompts
function getDefaultPromptTerm() {
  return `你是一位精通遥感（Remote Sensing）领域的专家级词典。请严格按照以下格式，为我解释用户提供的英文术语。请用通俗易懂、深入浅出的方式，帮助一名初学者彻底理解这个概念。

1.  **核心释义:** [用中文精准翻译该术语]
2.  **通俗解释:** [用一个简单的比喻或例子来解释它的含义，避免使用其他专业术语]
3.  **应用场景:** [在遥感领域，这个技术或概念通常用在什么地方？举1-2个例子]

需要解释的术语是：`;
}
function getDefaultPromptSentence() {
  return `你是一位顶级的英语语法老师和遥感领域专家，擅长为初学者解析复杂的英文长难句。请严格按照以下【解析框架】，分析用户提供的句子，帮助我不仅理解其含义，更能学会分析类似句子的方法。

【解析框架】
一、**句子翻译 (术):**
[请将整个句子精准地翻译成通顺的中文]

二、**句法拆解 (道):**
1.  **主干成分:** 找出句子的主语、谓语、宾语。
2.  **修饰成分:** 逐一列出从句、介词短语等修饰成分，并说明它们分别修饰哪个部分。
3.  **结构导图:** (可选) 用 "主语 [修饰成分] + 谓语 [修饰成分] + 宾语 [修饰成分]" 的形式，清晰地展示句子结构。

三、**学习指引 (道):**
*   **核心词汇:** 列出句中的1-3个关键或生僻词汇及其含义。
*   **理解难点:** 指出这个句子最可能让初学者感到困惑的地方（比如倒装、复杂的从句嵌套等），并给出理解建议。

需要分析的句子是：`;
}

// === 添加事件监听 ===
document.addEventListener('DOMContentLoaded', restore_options);
document.getElementById('save').addEventListener('click', save_options);
document.getElementById('testApi').addEventListener('click', testApiConnection);
document.getElementById('apiUrl').addEventListener('blur', formatApiUrl); // 当输入框失去焦点时，自动格式化URL