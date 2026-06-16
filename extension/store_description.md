# ReqLite - Chrome Web Store 提交信息

## 扩展名称
ReqLite

## 简短描述
即开即用、数据持久化的浏览器原生 API 调试工具。告别 Postman 的臃肿，拒绝 Hoppscotch 的数据丢失。

## 详细描述

### 🚀 为什么选择 ReqLite？

**即开即用** - 无需安装庞大的桌面应用，点击浏览器图标即可开始调试 API

**数据持久化** - 所有请求历史、环境变量都存储在本地浏览器中，刷新页面不会丢失

**轻量快速** - 纯浏览器原生实现，启动速度比桌面客户端快 10 倍以上

---

### ✨ 核心功能

**请求发送**
- 支持 GET、POST、PUT、DELETE、PATCH、HEAD、OPTIONS 等 HTTP 方法
- 自定义请求头（Headers）
- 多种请求体格式：JSON、Form Data、x-www-form-urlencoded、Text
- URL 参数（Query Params）管理

**认证方式**
- Bearer Token
- Basic Auth（用户名/密码）
- API Key

**环境变量**
- 创建多个环境（开发、测试、生产）
- 使用 `{{变量名}}` 语法在 URL、Header、Body 中引用变量
- 一键切换环境配置

**响应处理**
- 自动格式化 JSON 响应
- 自动格式化 XML 响应
- 显示响应状态码、耗时、大小
- 查看响应头信息
- 一键复制响应内容

**导入导出**
- 导入 Postman Collection（v2.1 JSON 格式）
- 导出当前请求为 cURL 命令

---

### 🛡️ 隐私安全

- 所有数据存储在浏览器本地（chrome.storage.local）
- 不会上传任何数据到服务器
- 不会与第三方共享您的 API 请求信息

---

### 🎨 界面特点

- 深色主题，护眼设计
- 简洁清爽的操作界面
- 方法颜色区分（GET 绿色、POST 黄色、PUT 蓝色、DELETE 红色）
- 请求历史快速恢复

---

### 📝 使用示例

1. 在 URL 输入框中输入 `https://api.github.com/users/1c7`
2. 选择 GET 方法
3. 点击「发送」按钮
4. 查看响应结果

---

### 🔧 技术栈

- Chrome Extension Manifest V3
- 原生 HTML/CSS/JavaScript
- Chrome Storage API

---

### 📄 隐私政策

所有数据均存储在用户本地浏览器中，我们不会收集或上传任何数据。详细隐私政策请查看扩展内的说明。

---

## 截图说明（建议 4-5 张）

1. **主界面截图** - 显示 URL 输入框、方法选择、发送按钮
2. **请求发送成功** - 显示响应结果和格式化的 JSON
3. **环境变量管理** - 显示多环境切换和变量配置
4. **请求历史** - 显示历史记录面板和快速恢复功能
5. **Postman 导入** - 显示导入功能界面

## 视频演示说明（可选）

制作一个 30-60 秒的视频，展示：
1. 打开扩展
2. 发送一个 GET 请求
3. 查看响应结果
4. 使用环境变量
5. 导入 Postman Collection

## 分类
开发者工具 > API 工具

## 标签
API, REST, HTTP, 调试, Postman, Hoppscotch, Insomnia, 开发者工具