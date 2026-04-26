專案名稱：OmniFlow (暫定) - 模組化個人助理 PWA
一、 技術架構 (Technical Architecture)
為了確保跨平台性能與未來的 AI/雲端擴展性，建議採用以下技術棧：

前端框架: Vue.js 3 (Composition API) 或 React。

理由: 優秀的組件化能力，方便實現「自定義功能顯示排序」。

狀態管理: Pinia (Vue) 或 Zustand (React)。

理由: 輕量級，適合處理多模組（記帳、待辦、課表）的資料流。

UI 組件庫: Tailwind CSS + Headless UI 或 DaisyUI。

理由: 極高的自定義主題靈活性，輕鬆達成「自定義主題」需求。

本地存儲 (Local Database): IndexedDB (透過 Dexie.js 封裝)。

理由: PWA 的核心，支援大容量離線儲存，方便未來與個人雲端（如 WebDAV 或 S3）同步。

PWA 支持: Vite PWA Plugin。

理由: 自動生成 Service Worker，支援離線訪問與安裝至桌面/手機。

外部接口:

天氣：OpenWeatherMap API 或 氣象局 API。

LLM：預留整合 OpenAI SDK 或 LangChain.js 接口。

二、 項目文件結構 (Project Structure)
Plaintext
omniflow/
├── public/              # 靜態資源 (圖標、Manifest)
├── src/
│   ├── api/             # 外部 API (天氣、未來 LLM 接口)
│   ├── assets/          # 樣式與圖片
│   ├── components/      # 通用組件 (Modal, Button, Card)
│   ├── views/           # 主要功能頁面
│   │   ├── Dashboard.vue    # 主首頁 (自定義排序容器)
│   │   ├── Accounting.vue   # 自定義記帳
│   │   ├── Schedule.vue     # 課表與鬧鐘
│   │   ├── Todo.vue         # 待辦事項
│   │   └── Settings.vue     # 主題與 API 配置
│   ├── store/           # 狀態管理 (User Preferences, Data)
│   ├── hooks/           # 封裝邏輯 (例如：useAlarm, useStorage)
│   ├── db/              # Dexie.js 數據庫定義
│   └── App.vue
├── index.html
├── vite.config.ts       # Vite 與 PWA 配置
└── package.json
三、 Windows 開發環境配置
運行環境:

安裝 Node.js (LTS 版本，建議 v18 以上)。

安裝 pnpm (推薦，速度快且節省硬碟空間): npm install -g pnpm。

IDE:

VS Code + Volar (Vue) 或 ES7+ (React) 擴充插件。

瀏覽器測試:

Microsoft Edge 或 Chrome (用於測試 PWA 安裝功能與 Service Worker)。

開發工具:

安裝 Git。

使用 Postman 或 Insomnia 測試天氣 API 與未來 LLM API。

四、 開發順序 (Development Roadmap)
第一階段：核心基礎 (MVP)
搭建 Vite + PWA 基礎環境，確保能在 Windows 上「安裝」應用。

配置 Dexie.js 數據庫結構。

實作 Dashboard：建立一個可以讀取 JSON 配置來決定組件顯示順序的容器。

第二階段：核心工具開發
自定義記帳: 實作 CRUD 邏輯與分類自定義。

課表與鬧鐘: 課表 UI 開發，並利用 Web Alarms API (或簡單的 setTimeout + Notification API) 實作提醒。

待辦事項與筆記: 基礎文字存儲功能。

第三階段：增值功能
天氣預報: 串接 API 並根據地理位置顯示。

隨機輪盤: 增加趣味性的工具組件。

自定義主題: 引入 CSS Variables，讓使用者可挑選顏色。

第四階段：擴展接口 (Future-proof)
雲端接口: 預留 SyncService 抽象類別。

LLM 整合: 實作一個 API Proxy 配置頁面，讓使用者輸入自己的 Key，並開發一個「資料整理器」函式將記帳/筆記數據餵給 AI。

五、 開發過程注意事項
離線優先 (Offline-First):

PWA 的初衷是穩定。確保所有功能在無網路時仍能運作（除了天氣預報與 LLM），數據應先存入 IndexedDB，待有網時再同步。

鬧鐘功能的限制:

瀏覽器對後台運行的限制很嚴格。若 PWA 被完全關閉，鬧鐘可能失效。建議研究 Service Worker Push Notifications 或提醒使用者將 App 保持在後台。

數據隱私:

既然考慮未來接 LLM，務必在前端實作數據去隱私化處理，或是讓用戶明確知道哪些數據會發送至 API。

性能優化:

功能多了容易肥大，利用 路由懶加載 (Lazy Loading)，只有點進該功能才載入對應代碼。

跨平台適配:

考慮到 Windows 桌面使用與手機觸控的差異，UI 佈局應使用 RWD (響應式設計)，且按鈕大小需適合手指點擊。