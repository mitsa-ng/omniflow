# OmniFlow
### 模組化個人助理 PWA — 專案規格文件 v1.1
> 技術棧：React + Zustand · IndexedDB (Dexie.js) · Vite PWA · WebDAV Sync

---

## 零、技術決策紀錄 (Architecture Decision Records)

本節記錄關鍵技術選型的決策依據，供日後回顧或協作者快速理解架構方向。

### ADR-001：前端框架 → React + Zustand（已決定）

| 評估維度 | Vue 3 | React ✅ 選定 | 決定理由 |
|---|---|---|---|
| 社群生態 | 中等 | 最大 | 未來整合 LLM UI 套件（如 AI SDK）React 生態更完整 |
| TypeScript 整合 | 良好 | 優秀 | Zustand + React 有更多 TS 型別範例 |
| PWA 支援 | Vite Plugin | Vite Plugin | 兩者相同，無差異 |
| 單人開發速度 | 快（Options API）| 快（Hooks）| 熟悉度決定，選擇 React Hooks |

### ADR-002：目標平台優先級（已決定）

> 優先級影響 CSS 斷點策略、觸控目標大小、PWA manifest 設定。

| 優先級 | 平台 | 關鍵設計要求 |
|---|---|---|
| P1 🥇 | iOS Safari（手機）| PWA Add to Home Screen、Safe Area Inset、44px 觸控目標 |
| P2 🥈 | Android Chrome（手機）| TWA / PWA Install Banner、底部導航列 |
| P3 🥉 | Windows 桌面瀏覽器 | 寬螢幕多欄 Dashboard、鍵盤快捷鍵 |
| P4 | macOS 桌面 | 與 Windows 版本共用，無需額外適配 |

**CSS 斷點策略（Mobile-First）**

```
xs: < 480px    → 單欄，大觸控按鈕（手機直式）
sm: 480–767px  → 單欄，稍微緊湊（手機橫式）
md: 768–1023px → 雙欄 Dashboard（平板）
lg: ≥ 1024px   → 多欄 + 側邊欄（桌面）
```

> ⚠️ iOS Safari 不支援標準 Web Push Notifications（iOS 16.4+ 需安裝至桌面才支援）。鬧鐘功能在 iOS 須提示用戶「加入主畫面」後才能啟用推播。

### ADR-003：雲端同步 → WebDAV / Nextcloud（已決定）

`SyncService` 採用抽象介面設計，MVP 階段為 NoOp 實作，Phase 4 替換為 WebDAV 實作。

```typescript
interface SyncService {
  push(store: string, data: unknown[]): Promise<void>;
  pull(store: string): Promise<unknown[]>;
  configure(endpoint: string, credentials: Credentials): void;
}
```

WebDAV 選定理由：自架 Nextcloud 保有資料主權，不依賴第三方雲端服務；未來可平滑遷移至其他 WebDAV 相容服務（如坚果云、iCloud Drive）。

---

## 一、技術架構 (Technical Architecture)

| 層級 | 選定技術 | 版本建議 | 用途 |
|---|---|---|---|
| 前端框架 | React | ^19 | UI 渲染、組件化 |
| 狀態管理 | Zustand | ^5 | 多模組資料流（輕量、TypeScript 友好）|
| UI 樣式 | Tailwind CSS v4 + shadcn/ui | 最新 | 自定義主題、無障礙組件 |
| 本地資料庫 | Dexie.js (IndexedDB) | ^4 | 離線優先大容量儲存 |
| PWA | Vite PWA Plugin | ^0.21 | Service Worker、離線、安裝 |
| 建置工具 | Vite | ^6 | HMR、Tree-shaking、代碼分割 |
| 語言 | TypeScript | ^5.5 | 型別安全，降低 Bug 率 |
| 匯出功能 | SheetJS (xlsx) | ^0.18 | CSV / Excel 報表匯出 |
| 天氣 API | Open-Meteo（免費，無需 Key）| — | 天氣預報 |
| LLM SDK | Vercel AI SDK | ^4 | 統一接口，支援 OpenAI / Anthropic / Ollama |

---

## 二、專案文件結構 (Project Structure)

```
omniflow/
├── public/                    # PWA Manifest、圖標
├── src/
│   ├── api/                   # 外部 API 封裝
│   │   ├── weather.ts         #  Open-Meteo（免費，無需 API Key）
│   │   └── llm.ts             #  Vercel AI SDK 封裝（OpenAI/Anthropic/Ollama）
│   ├── components/            # 通用 UI 組件
│   │   ├── ui/                #  shadcn/ui 生成的基礎組件
│   │   └── widgets/           #  Dashboard 可拖拉模組
│   ├── views/                 # 路由頁面
│   │   ├── Dashboard.tsx      #  主頁（可排序模組容器）
│   │   ├── Accounting.tsx     #  記帳（CRUD + 分類 + 報表）
│   │   ├── Schedule.tsx       #  課表 + 鬧鐘
│   │   ├── Todo.tsx           #  待辦 + 筆記
│   │   └── Settings.tsx       #  主題 / API Key / WebDAV 配置
│   ├── store/                 # Zustand stores
│   │   ├── useAccountingStore.ts
│   │   ├── useScheduleStore.ts
│   │   ├── useTodoStore.ts
│   │   └── usePrefsStore.ts   #  主題、語言、模組排序
│   ├── hooks/                 # 自定義 Hooks
│   │   ├── useAlarm.ts        #  Service Worker Push + Notification API
│   │   └── useExport.ts       #  SheetJS CSV/Excel 匯出
│   ├── db/                    # Dexie.js 資料庫定義
│   │   ├── schema.ts          #  見第三節 Schema 定義
│   │   └── sync/
│   │       ├── SyncService.ts #  抽象介面
│   │       └── WebDAVSync.ts  #  Phase 4 實作
│   ├── lib/
│   │   └── llmFormatter.ts    #  將記帳/筆記資料整理給 AI（去識別化）
│   └── App.tsx
├── index.html
├── vite.config.ts
└── package.json
```

---

## 三、資料庫 Schema (Dexie.js)

> 所有 `id` 使用 `nanoid()` 生成。Dexie 版本號隨 schema 變更遞增。

### 3.1 記帳模組

```typescript
// Transaction（收支紀錄）
interface Transaction {
  id: string;              // nanoid
  amount: number;          // 正數，單位：元
  type: 'income' | 'expense';
  categoryId: string;      // FK → Category.id
  note?: string;
  date: string;            // ISO 8601 YYYY-MM-DD
  createdAt: number;       // timestamp
}

// Category（用戶自定義分類）
interface Category {
  id: string;
  name: string;
  icon: string;            // emoji
  type: 'income' | 'expense';
  order: number;           // 顯示排序
}
```

> 匯出功能：使用 SheetJS 將 Transaction 資料轉為 `.xlsx`，欄位：日期、類型、分類、金額、備註。

### 3.2 課表與鬧鐘模組

```typescript
interface ScheduleEvent {
  id: string;
  title: string;
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;  // 0 = 週日
  startTime: string;       // 'HH:MM'
  endTime: string;         // 'HH:MM'
  location?: string;
  alarmMinutesBefore: number;  // 0 = 不提醒
  color: string;           // Tailwind color token
}
```

### 3.3 待辦事項與筆記模組

```typescript
interface TodoItem {
  id: string;
  title: string;
  note?: string;           // Markdown 支援（未來）
  done: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;        // ISO 8601
  createdAt: number;
}
```

---

## 四、開發路線圖 (Development Roadmap)

| 階段 | 主要任務 | 預估時間 | 里程碑 |
|---|---|---|---|
| **Phase 1**<br>核心基礎 | Vite + React + Tailwind 環境搭建<br>PWA Manifest（iOS icon、splash screen）<br>Dexie.js Schema 初始化<br>Dashboard 模組容器（JSON 驅動排序）| 2–3 週 | 可在 iOS 安裝至桌面，離線可用 |
| **Phase 2**<br>核心工具<br>（三線並行）| 記帳：CRUD + 分類管理 + SheetJS 匯出<br>課表：週視圖 UI + 顏色標籤<br>待辦：CRUD + 優先級 + 到期日 | 3–4 週 | 三個功能模組基本可用 |
| **Phase 3**<br>增值功能 | 鬧鐘：Service Worker Push Notification<br>天氣：Open-Meteo API + 定位<br>隨機輪盤：Canvas 轉盤組件<br>自定義主題：CSS Variables 顏色選擇器 | 2–3 週 | 應用完整度達 80% |
| **Phase 4**<br>擴展接口 | WebDAV 同步：SyncService WebDAV 實作<br>LLM 整合：API Key 配置 + 資料格式化器<br>LLM 功能：自然語言記帳 / 消費分析 / 排程建議 | 3–4 週 | 雲端備份可用、AI 功能可用 |

---

## 五、LLM 整合設計

> 基於決策：用途為「記帳/筆記自然語言輸入」「AI 分析消費習慣」「智慧排程建議」，採用 Vercel AI SDK 以保持供應商中立。

### 5.1 功能規劃

| LLM 功能 | 輸入來源 | 輸出 | 隱私處理 |
|---|---|---|---|
| 自然語言記帳 | 用戶語音/文字輸入 | 解析為 Transaction 物件 | 本地處理，僅傳送當筆描述 |
| 消費習慣分析 | Transaction 歷史（匿名化）| 月度摘要報告 | 去除備註敏感文字後傳送 |
| 智慧排程建議 | ScheduleEvent 列表 + 待辦清單 | 衝突警告 / 時間建議 | 僅傳送時間結構，不含地點 |

### 5.2 資料格式化器（`llmFormatter.ts`）

```typescript
// 記帳資料去識別化後傳送給 LLM
export function formatTransactionsForAI(data: Transaction[]) {
  return data.map(({ amount, type, categoryId, date }) => ({
    amount, type, category: categoryId, date  // 排除 note 欄位
  }));
}
```

> ⚠️ 用戶資料傳送至 LLM API 前，Settings 頁面須顯示明確告知訊息，並要求用戶主動啟用。預設為關閉（opt-in）。

---

## 六、平台限制與注意事項

### 6.1 鬧鐘功能 — 平台行為差異

| 平台 | PWA 關閉時鬧鐘 | 背景執行 | 建議方案 |
|---|---|---|---|
| iOS Safari（P1）| ❌ 不支援 | 嚴格限制 | 要求用戶安裝至桌面 + 保持 App 開啟 |
| Android Chrome（P2）| ✅ 支援（已安裝）| Service Worker 可用 | Service Worker Push + Notification API |
| Windows Chrome/Edge | ✅ 支援 | Service Worker 可用 | 同 Android |

### 6.2 iOS PWA 特殊處理清單

- 必須在 `manifest.json` 設定 `apple-touch-icon`（每個尺寸）
- 設定 `apple-mobile-web-app-capable` meta tag
- 使用 `env(safe-area-inset-*)` 處理 Home Indicator 遮擋
- Bottom Navigation Bar 需加 `padding-bottom: env(safe-area-inset-bottom)`
- iOS 不支援 PWA 安裝 Banner，需自行實作安裝引導提示

### 6.3 離線優先原則

- 所有寫入操作：先存入 IndexedDB，再排程同步至 WebDAV
- 衝突解決策略：Last-Write-Wins（Phase 4 初版），未來可升級為 CRDT
- 天氣 API 資料：快取最後一次結果，離線時顯示快取資料 + 時間戳
- LLM 功能：離線時停用，顯示「需要網路連線」提示

### 6.4 性能優化

- **路由懶加載**：各功能頁面獨立 chunk，首屏只載入 Dashboard
- **虛擬列表**：記帳列表超過 100 筆時使用 `@tanstack/react-virtual`
- **圖示**：所有圖標使用 Lucide React（純 SVG，無外部依賴）

---

## 七、開發環境配置

### 7.1 環境要求

| 工具 | 版本要求 | 安裝 |
|---|---|---|
| Node.js | v20 LTS 以上 | https://nodejs.org |
| pnpm | v9 以上 | `npm install -g pnpm` |
| VS Code | 最新版 | Extensions: ESLint, Prettier, Tailwind CSS IntelliSense |
| Git | 任意版本 | https://git-scm.com |

### 7.2 專案初始化

```bash
pnpm create vite omniflow --template react-ts
cd omniflow
pnpm add zustand dexie @tanstack/react-query
pnpm add tailwindcss @tailwindcss/vite
pnpm add vite-plugin-pwa workbox-window
pnpm add ai @ai-sdk/openai   # Vercel AI SDK
pnpm add xlsx                # SheetJS
pnpm add nanoid              # ID 生成
```

### 7.3 PWA 測試

- **iOS**：使用 Safari > 分享 > 加入主畫面，測試安裝流程
- **Android**：使用 Chrome，確認安裝 Banner 或手動 Add to Home Screen
- **Windows**：使用 Edge > 應用程式 > 安裝此網站做為應用程式
- **Lighthouse** PWA 審查：目標分數 ≥ 90

> 本地 HTTPS 測試（PWA 需要）：`pnpm vite --host --https`，或使用 ngrok 產生臨時 HTTPS 網址。

---

*OmniFlow v1.1 · 最後更新：2026-03-22 · 狀態：Phase 1 準備中*
