# KNOWLEDGE — `fr-cmg-garde`

## 🎯 願景、憲法與真人原話
- 遵循 Truth-First Constitution（R274 r3 #3431）：先完成官方一次法源查核與獨立雙核（R0），再建置純 BigInt 單一真相來源試算器與獨立手算 Oracle。
- 讓法國育兒家庭一眼比較「改革後 CMG（保母 Assistante maternelle / 到宅保母 Garde à domicile）＋ 50% 稅額抵免」與「公立／協議托兒所 Crèche PSU」之真實每月淨自付額。

## 💡 給人看的技術真相與決策依據
- **CMG 公式為比例涵蓋率而非差額**：依 `CSS Art. D. 531-18`（Décret n° 2025-515），`CMG = Coût éligible × max(0, 1 − R_CMG × Taux / C_ref)`，當實際時薪異於參考價時與差額公式不同；2025 年 9 月改革亦取消舊制 15% 最低自付額與 16 小時門檻。
- **CMG 與 Crèche PSU 下限不同**：依 `DSS/2B/2026/46` p.7，2026 年 4 月 1 日起 CMG 月資源下限為 `€821,00`（T1 2026 為 `€815,00`），而 2026 CNAF Crèche PSU 下限為 `€814,62`；兩者上限同為 `€8 500,00`。
- **CMG rémunération 與 CMG cotisations 必須分算**：輸入時薪為「薪資不含雇主社保費」，可選填雇主社保費分項計算——Assmat 在時薪上限內 100% 補助、超上限按 `C_cap / hourlyWage` 比例補助；Domicile 補助 50% 且受月上限約束（2026/4 起 `<3 歲 €524`、`3–5 歲 €263`、`6–11 歲 €0`）。
- **1 月 1 日年齡檢核與多孩 AEEH**：CGI Art. 200 quater B 依報稅年 1 月 1 日年齡 `<6` 判斷（年中滿 6 歲該年仍享 50% 抵免）；每位 AEEH 孩童皆使 `taux d'effort` 降 1 級距（非單一布林值）。

## ⭐ 核心決策與踩坑解法
- 全計算節點完整表達於 `tools/calculator-kit/descriptor.json`（BigInt `HALF_UP`），`calc.js` 單一委派 `kitEngine.evaluate` 並直接呼叫 `calculator-kit` v1.1.0 全部 5 項共享護欄。
- 嚴格 opt-in 本機儲存（未點選前 `localStorage` 寫入次數為 `0`），預設分享僅送乾淨網址、勾選 `#shareIncludeScenarioBtn` 才附帶摘要與 `#` 參數。

## 📥 近期收件區
- `2026-12-30`：完成 R0 雙核（修正 `DSS/2B/2026/46` 雙期規則、分離下限、分算社保、多孩 AEEH 與 1/1 滿 6 歲檢核）並完成 `calculator-kit` v1.1.0 完整建置。
