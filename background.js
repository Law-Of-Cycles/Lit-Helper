// Hard-coded prompt constants
const PROMPT_TERM = `你是一位精通遥感（Remote Sensing）领域的专家级词典。请严格按照以下格式，为我解释用户提供的英文术语。请用通俗易懂、深入浅出的方式，帮助一名初学者彻底理解这个概念。

1.  **核心释义:** [用中文精准翻译该术语]
2.  **通俗解释:** [用一个简单的比喻或例子来解释它的含义，避免使用其他专业术语]
3.  **应用场景:** [在遥感领域，这个技术或概念通常用在什么地方？举1-2个例子]

需要解释的术语是：`;

const PROMPT_SENTENCE = `你是一位顶级的英语语法老师和遥感领域专家，擅长为初学者解析复杂的英文长难句。请严格按照以下【解析框架】，分析用户提供的句子，帮助我不仅理解其含义，更能学会分析类似句子的方法。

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

// 创建右键菜单
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "analyzeWithLitHelper",
    title: "用 Lit-Helper 分析",
    contexts: ["selection"]
  });
});

// 监听右键菜单点击事件
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "analyzeWithLitHelper" && info.selectionText) {
    handleSelection(info.selectionText, tab.id);
  }
});

// 监听扩展图标点击事件 - 切换侧边栏
chrome.action.onClicked.addListener((tab) => {
  chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_SIDEBAR' });
});

async function handleSelection(text, tabId) {
  // 通知页面开始加载
  chrome.tabs.sendMessage(tabId, { type: 'LOADING' });

  chrome.storage.sync.get(['apiKey', 'modelName', 'temperature'], async (config) => {
    if (!config.apiKey || !config.modelName) {
      chrome.tabs.sendMessage(tabId, { type: 'ERROR', content: 'API配置不完整！请在选项页设置。' });
      return;
    }

    const wordCount = text.trim().split(/\s+/).length;
    const isTerm = wordCount <= 4;
    
    const finalPrompt = isTerm 
      ? PROMPT_TERM + `\n\n"${text}"`
      : PROMPT_SENTENCE + `\n\n"${text}"`;

    try {
      // 使用流式API调用，使用默认的OpenAI端点
      const apiUrl = 'https://api.openai.com/v1/chat/completions';
      const temperature = parseFloat(config.temperature) || 0.7;
      
      await callLLMApi(apiUrl, config.apiKey, config.modelName, finalPrompt, temperature, (token) => {
        // 这是回调函数，每收到一个数据块就发送给content.js
        chrome.tabs.sendMessage(tabId, { type: 'UPDATE', content: token });
      });
      // 流结束
      chrome.tabs.sendMessage(tabId, { type: 'DONE' });
    } catch (error) {
      chrome.tabs.sendMessage(tabId, { type: 'ERROR', content: 'API调用失败: ' + error.message });
    }
  });
}

// === 修改核心：改造为流式处理函数 ===
async function callLLMApi(apiUrl, apiKey, modelName, prompt, temperature, onChunk) {
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: modelName, 
      messages: [{ role: "user", content: prompt }],
      temperature: temperature,
      stream: true // 关键：开启流式响应
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`HTTP error! status: ${response.status}, body: ${errorBody}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n').filter(line => line.trim() !== '');

    for (const line of lines) {
        if (line.startsWith('data: ')) {
            const data = line.substring(6);
            if (data === '[DONE]') {
                return; // 流结束的标志
            }
            try {
                const json = JSON.parse(data);
                const token = json.choices[0]?.delta?.content || '';
                if (token) {
                    onChunk(token); // 通过回调函数发送数据
                }
            } catch (error) {
                console.error('Error parsing stream data chunk:', line, error);
            }
        }
    }
  }
}

