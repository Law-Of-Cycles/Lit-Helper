// 保存设置
function save_options() {
  const apiKey = document.getElementById('apiKey').value;
  const modelName = document.getElementById('modelName').value;
  const temperature = document.getElementById('temperature').value;

  chrome.storage.sync.set({
    apiKey: apiKey,
    modelName: modelName,
    temperature: temperature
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
  chrome.storage.sync.get(['apiKey', 'modelName', 'temperature'], (items) => {
    document.getElementById('apiKey').value = items.apiKey || '';
    document.getElementById('modelName').value = items.modelName || 'gpt-4o'; // 默认值是 gpt-4o
    document.getElementById('temperature').value = items.temperature || 0.7; // 默认温度
  });
  updateTemperatureLabel();
  loadTheme();
}

// 更新温度显示
function updateTemperatureLabel() {
  const temperatureInput = document.getElementById('temperature');
  const tempValue = document.getElementById('tempValue');
  tempValue.textContent = temperatureInput.value;

  temperatureInput.addEventListener('input', () => {
    tempValue.textContent = temperatureInput.value;
  });
}

// 主题切换
function loadTheme() {
  chrome.storage.sync.get('theme', (items) => {
    if (items.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  });
}

function saveTheme(theme) {
  chrome.storage.sync.set({theme: theme});
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  saveTheme(isDark ? 'dark' : 'light');
}

// === 添加事件监听 ===
document.addEventListener('DOMContentLoaded', () => {
  restore_options();
  document.getElementById('save').addEventListener('click', save_options);
  document.getElementById('testApi').addEventListener('click', testApiConnection);
  document.getElementById('temperature').addEventListener('input', updateTemperatureLabel);
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
});

// 测试API连接
async function testApiConnection() {
    const apiKey = document.getElementById('apiKey').value;
    const modelName = document.getElementById('modelName').value;
    const testStatus = document.getElementById('testStatus');

    if (!apiKey || !modelName) {
        testStatus.innerHTML = '请先填写 API 密钥和模型名称。';
        testStatus.className = 'text-red-600 dark:text-red-400';
        return;
    }

    testStatus.innerHTML = '正在测试中...';
    testStatus.className = 'text-blue-600 dark:text-blue-400';

    try {
        // 使用默认的 OpenAI API 端点
        const apiUrl = 'https://api.openai.com/v1/chat/completions';
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: modelName,
                messages: [{ role: "user", content: "Hello" }],
                max_tokens: 5
            })
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`请求失败，状态码: ${response.status}`);
        }
        
        await response.json(); 

        testStatus.innerHTML = '✅ 连接成功！API配置有效。';
        testStatus.className = 'text-green-600 dark:text-green-400';

    } catch (error) {
        console.error('API Test Error:', error);
        testStatus.innerHTML = `❌ 连接失败: ${error.message}`;
        testStatus.className = 'text-red-600 dark:text-red-400';
    }
}
