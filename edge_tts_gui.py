# -*- coding: utf-8 -*-
"""
萌寵家事大冒險 - Edge TTS 批次補檔 GUI 工具（支援從 voice_audit.html 匯入檔案／剪貼簿，不限筆數）
啟動方式：py edge_tts_gui.py
"""
from __future__ import annotations

import asyncio
import json
import os
import re
import threading
from pathlib import Path
import tkinter as tk
from tkinter import filedialog, messagebox, ttk

try:
    import edge_tts
except ImportError:
    edge_tts = None

# 預設聲音設定（與 sync_edge_tts.py / index.html 一致）
DEFAULT_FEMALE_VOICE = "zh-CN-XiaoyiNeural"  # 甜心兔 (b_)
DEFAULT_MALE_VOICE = "zh-CN-YunxiaNeural"    # 元氣虎 (t_)
INITIAL_ROW_COUNT = 10
CONCURRENCY_LIMIT = 4

STEM_PATTERN = re.compile(r"^([bt]_[0-9a-f]{8})(?:\.mp3)?$", re.IGNORECASE)


def normalize_voice_key_text(text: str) -> str:
    """與 index.html / voice_audit.html 完全一致的文字清理規則"""
    s = str(text or "")
    s = re.sub(r"（今天[^）]*）", "", s)
    s = re.sub(r"[、…—－～~]+", "，", s)
    s = re.sub(r"[^\u4e00-\u9fa5a-zA-Z0-9\u3105-\u3129，。！？]", "", s)
    s = re.sub(r"，([。！？])", r"\1", s)
    s = re.sub(r"([。！？])，", r"\1", s)
    s = re.sub(r"，{2,}", "，", s)
    s = re.sub(r"！{2,}", "！", s)
    s = re.sub(r"？{2,}", "？", s)
    s = re.sub(r"^[，。！？]+", "", s)
    return s


def fnv1a_hex(text: str) -> str:
    """與 index.html 相同的 UTF-16 FNV-1a 8 碼雜湊"""
    h = 0x811C9DC5
    for ch in text:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def clean_for_tts(text: str) -> str:
    """清除 emoji 與動態括號，避免 TTS 唸出怪符號"""
    s = re.sub(r"（今天[^）]*）", "", str(text or ""))
    s = re.sub(r"[^\u4e00-\u9fa5a-zA-Z0-9\u3105-\u3129，。！？、～~ ]", "", s)
    return re.sub(r"\s+", " ", s).strip()


def sanitize_stem(name: str) -> str:
    """清理檔名：移除空白、.mp3 副檔名與非法字元"""
    s = str(name or "").strip()
    if s.lower().endswith(".mp3"):
        s = s[:-4]
    s = re.sub(r'[\\/:*?"<>|]', "", s)
    return s.strip()


def resolve_default_output_dir() -> Path:
    """優先定位腳本所在目錄下的 voices/edge_tts，避免雙擊執行時工作目錄跑掉"""
    script_dir = Path(__file__).resolve().parent
    candidate = script_dir / "voices" / "edge_tts"
    if (script_dir / "voices").exists() or (script_dir / "index.html").exists():
        return candidate
    return (Path.cwd() / "voices" / "edge_tts").resolve()


def parse_import_content(raw_content: str) -> list[tuple[str, str]]:
    """
    解析從 voice_audit.html 匯出的內容，回傳 [(要唸的台詞, 檔名不含副檔名), ...]
    支援格式：
      1. JSON：{"items": [{"text": "...", "stem": "b_bee3907c"}, ...]} 或陣列 [...]
      2. TSV / TXT（剪貼簿複製或匯出 .txt）：每行「台詞<TAB>檔名」（亦自動容錯「檔名<TAB>台詞」）
      3. CSV：每行「台詞,b_xxxxxxxx」
      4. 純台詞清單：每行只有一句台詞（檔名留空，後續可自動算 8 碼）
    """
    content = str(raw_content or "").lstrip("\ufeff").strip()
    if not content:
        return []

    results: list[tuple[str, str]] = []

    # 1. 嘗試 JSON 解析
    if content.startswith("{") or content.startswith("["):
        try:
            data = json.loads(content)
            raw_list = data.get("items", []) if isinstance(data, dict) else data
            if isinstance(raw_list, list):
                for entry in raw_list:
                    if isinstance(entry, dict):
                        txt = str(entry.get("text") or entry.get("title") or "").strip()
                        stem = sanitize_stem(str(entry.get("stem") or entry.get("filename") or entry.get("file") or ""))
                        if txt:
                            results.append((txt, stem))
                    elif isinstance(entry, (list, tuple)) and len(entry) >= 1:
                        txt = str(entry[0]).strip()
                        stem = sanitize_stem(str(entry[1])) if len(entry) >= 2 else ""
                        if txt:
                            results.append((txt, stem))
                return results
        except json.JSONDecodeError:
            pass

    # 2. 逐行解析 TSV / CSV / 純文字
    header_keywords = {"text", "台詞", "需要唸的文字", "要唸的台詞", "任務名稱"}
    for idx, raw_line in enumerate(content.splitlines()):
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue

        if "\t" in line:
            parts = [p.strip() for p in line.split("\t") if p.strip() != ""]
            if len(parts) >= 2:
                col0, col1 = parts[0], parts[1]
                if idx == 0 and col0.lower() in header_keywords:
                    continue
                # 若第一欄長得像 b_bee3907c，自動對調欄位順序
                if STEM_PATTERN.match(col0) and not STEM_PATTERN.match(col1):
                    results.append((col1, sanitize_stem(col0)))
                else:
                    results.append((col0, sanitize_stem(col1)))
            elif len(parts) == 1:
                results.append((parts[0], ""))
            continue

        # 檢查結尾是否為「,b_xxxxxxxx(.mp3)」的 CSV 格式（避免切斷台詞內的全形逗號）
        if "," in line:
            left, right = line.rsplit(",", 1)
            left_s, right_s = left.strip().strip('"'), right.strip().strip('"')
            if idx == 0 and left_s.lower() in header_keywords:
                continue
            if STEM_PATTERN.match(right_s):
                results.append((left_s, sanitize_stem(right_s)))
                continue
            if STEM_PATTERN.match(left_s) and right_s:
                results.append((right_s, sanitize_stem(left_s)))
                continue

        # 單純只有一行台詞
        if idx == 0 and line.lower() in header_keywords:
            continue
        results.append((line, ""))

    return results


class EdgeTtsBatchGUI:
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title("萌寵語音批次補檔工具 (支援網頁匯入 JSON / 剪貼簿 / 不限筆數)")
        self.root.geometry("980x660")
        self.root.minsize(860, 540)

        self.is_running = False
        self.rows: list[dict] = []

        self._build_ui()
        self.add_rows(INITIAL_ROW_COUNT)

    def _build_ui(self):
        pad = {"padx": 10, "pady": 6}

        # 1. 上方設定區（輸出目錄 + 聲音設定）
        top_frame = ttk.LabelFrame(self.root, text="1. 輸出與語音設定", padding=8)
        top_frame.pack(fill="x", **pad)

        dir_row = ttk.Frame(top_frame)
        dir_row.pack(fill="x", pady=(0, 6))
        ttk.Label(dir_row, text="輸出資料夾：").pack(side="left")
        self.dir_var = tk.StringVar(value=str(resolve_default_output_dir()))
        ttk.Entry(dir_row, textvariable=self.dir_var).pack(side="left", fill="x", expand=True, padx=(4, 6))
        ttk.Button(dir_row, text="選擇資料夾", command=self.choose_dir).pack(side="left", padx=(0, 4))
        ttk.Button(dir_row, text="開啟資料夾", command=self.open_dir).pack(side="left")

        opt_row = ttk.Frame(top_frame)
        opt_row.pack(fill="x")
        ttk.Label(opt_row, text="🐰 女聲 (b_)：").pack(side="left")
        self.female_voice_var = tk.StringVar(value=DEFAULT_FEMALE_VOICE)
        ttk.Entry(opt_row, textvariable=self.female_voice_var, width=20).pack(side="left", padx=(2, 10))

        ttk.Label(opt_row, text="🐯 男聲 (t_)：").pack(side="left")
        self.male_voice_var = tk.StringVar(value=DEFAULT_MALE_VOICE)
        ttk.Entry(opt_row, textvariable=self.male_voice_var, width=20).pack(side="left", padx=(2, 12))

        self.both_pets_var = tk.BooleanVar(value=False)
        ttk.Checkbutton(
            opt_row,
            text="同時補齊另一隻寵物 (b_↔t_)",
            variable=self.both_pets_var,
        ).pack(side="left", padx=(0, 10))

        self.skip_existing_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(
            opt_row,
            text="略過資料夾內已存在的 MP3",
            variable=self.skip_existing_var,
        ).pack(side="left")

        # 2. 匯入與清單管理工具列
        import_frame = ttk.LabelFrame(
            self.root,
            text="2. 批次匯入（搭配 voice_audit.html 網頁檢查缺檔後一鍵匯入，亦可直接在下方表格手動輸入）",
            padding=8,
        )
        import_frame.pack(fill="x", **pad)

        btn_import_clip = tk.Button(
            import_frame,
            text="📋 從剪貼簿一鍵匯入 (推薦)",
            command=self.import_from_clipboard,
            bg="#4F46E5",
            fg="white",
            font=("Microsoft JhengHei UI", 9, "bold"),
            padx=12,
            pady=4,
            cursor="hand2",
        )
        btn_import_clip.pack(side="left", padx=(0, 6))

        btn_import_file = tk.Button(
            import_frame,
            text="📂 匯入缺檔檔案 (.json / .txt / .csv)",
            command=self.import_from_file,
            bg="#0284C7",
            fg="white",
            font=("Microsoft JhengHei UI", 9, "bold"),
            padx=12,
            pady=4,
            cursor="hand2",
        )
        btn_import_file.pack(side="left", padx=(0, 10))

        ttk.Button(import_frame, text="➕ 新增 10 列", command=lambda: self.add_rows(10)).pack(side="left", padx=3)
        ttk.Button(import_frame, text="🧮 空白檔名自動算 8 碼", command=self.fill_missing_hashes).pack(side="left", padx=3)
        ttk.Button(import_frame, text="🗑️ 清空全部", command=self.clear_all).pack(side="left", padx=3)

        self.count_badge_var = tk.StringVar(value="目前共 0 列")
        ttk.Label(import_frame, textvariable=self.count_badge_var, foreground="#475569").pack(side="right", padx=4)

        # 3. 中間可捲動批次輸入區（支援 10 筆 ~ 數百筆）
        list_outer = ttk.LabelFrame(
            self.root,
            text="3. 批次補檔清單（左欄填要唸的台詞，中欄填檔名如 b_bee3907c，留空列會自動略過）",
            padding=6,
        )
        list_outer.pack(fill="both", expand=True, **pad)

        # 固定表頭
        header_frame = ttk.Frame(list_outer)
        header_frame.pack(fill="x", padx=(2, 18), pady=(0, 4))
        header_frame.columnconfigure(1, weight=5)
        header_frame.columnconfigure(2, weight=2)
        header_frame.columnconfigure(3, weight=1)
        header_frame.columnconfigure(4, weight=1)

        headers = [("#", 4), ("要唸的台詞 / 任務內容", 42), ("檔名（免打 .mp3）", 20), ("聲音模式", 15), ("狀態", 16)]
        for col, (text, w) in enumerate(headers):
            lbl = ttk.Label(header_frame, text=text, width=w, font=("Microsoft JhengHei UI", 9, "bold"))
            sticky = "ew" if col in (1, 2) else "w"
            lbl.grid(row=0, column=col, sticky=sticky, padx=4)

        # 可捲動 Canvas
        canvas_wrap = ttk.Frame(list_outer)
        canvas_wrap.pack(fill="both", expand=True)

        self.canvas = tk.Canvas(canvas_wrap, highlightthickness=0)
        self.scrollbar = ttk.Scrollbar(canvas_wrap, orient="vertical", command=self.canvas.yview)
        self.rows_container = ttk.Frame(self.canvas)

        self.rows_container.bind(
            "<Configure>",
            lambda _e: self.canvas.configure(scrollregion=self.canvas.bbox("all")),
        )
        self.canvas_window = self.canvas.create_window((0, 0), window=self.rows_container, anchor="nw")
        self.canvas.bind(
            "<Configure>",
            lambda e: self.canvas.itemconfig(self.canvas_window, width=e.width),
        )
        self.canvas.configure(yscrollcommand=self.scrollbar.set)

        self.canvas.pack(side="left", fill="both", expand=True)
        self.scrollbar.pack(side="right", fill="y")

        # 滑鼠滾輪支援
        self.canvas.bind_all("<MouseWheel>", self._on_mousewheel)

        self.rows_container.columnconfigure(1, weight=5)
        self.rows_container.columnconfigure(2, weight=2)
        self.rows_container.columnconfigure(3, weight=1)
        self.rows_container.columnconfigure(4, weight=1)

        # 4. 底部執行按鈕與進度列
        bottom_frame = ttk.Frame(self.root)
        bottom_frame.pack(fill="x", padx=10, pady=(2, 10))

        self.btn_run = tk.Button(
            bottom_frame,
            text="🚀 開始批次轉出 MP3",
            command=self.start_batch,
            bg="#10B981",
            fg="white",
            font=("Microsoft JhengHei UI", 10, "bold"),
            padx=18,
            pady=6,
            cursor="hand2",
        )
        self.btn_run.pack(side="left")

        self.progress_var = tk.DoubleVar(value=0.0)
        self.progressbar = ttk.Progressbar(
            bottom_frame,
            variable=self.progress_var,
            maximum=100.0,
            length=220,
            mode="determinate",
        )
        self.progressbar.pack(side="left", padx=(12, 10))

        self.summary_var = tk.StringVar(value="就緒：可從 voice_audit.html 複製匯入，或手動輸入後點「開始批次轉出 MP3」")
        ttk.Label(bottom_frame, textvariable=self.summary_var, foreground="#334155").pack(side="right")

    def _on_mousewheel(self, event):
        if self.rows and len(self.rows) > 8:
            self.canvas.yview_scroll(int(-1 * (event.delta / 120)), "units")

    def _update_row_count_badge(self):
        filled = sum(1 for r in self.rows if r["text_var"].get().strip() or r["file_var"].get().strip())
        self.count_badge_var.set(f"已填 {filled} 筆 / 共 {len(self.rows)} 列")

    def add_rows(self, count: int = 10):
        start_idx = len(self.rows)
        for offset in range(count):
            r = start_idx + offset + 1
            ttk.Label(self.rows_container, text=f"{r:3d}.", width=4).grid(
                row=r, column=0, sticky="w", padx=4, pady=3
            )

            text_var = tk.StringVar()
            text_entry = ttk.Entry(self.rows_container, textvariable=text_var)
            text_entry.grid(row=r, column=1, sticky="ew", padx=4, pady=3)

            file_var = tk.StringVar()
            file_entry = ttk.Entry(self.rows_container, textvariable=file_var, width=20)
            file_entry.grid(row=r, column=2, sticky="ew", padx=4, pady=3)

            voice_mode_var = tk.StringVar(value="自動 (依 b_/t_)")
            voice_combo = ttk.Combobox(
                self.rows_container,
                textvariable=voice_mode_var,
                values=["自動 (依 b_/t_)", "🐰 女聲 (b_)", "🐯 男聲 (t_)"],
                state="readonly",
                width=14,
            )
            voice_combo.grid(row=r, column=3, sticky="ew", padx=4, pady=3)

            status_lbl = tk.Label(self.rows_container, text="待輸入", fg="#64748B", anchor="w", width=16)
            status_lbl.grid(row=r, column=4, sticky="w", padx=4, pady=3)

            self.rows.append({
                "idx": r,
                "text_var": text_var,
                "file_var": file_var,
                "voice_mode_var": voice_mode_var,
                "status_lbl": status_lbl,
            })
        self._update_row_count_badge()

    # ================= 匯入功能 =================
    def _populate_imported_items(self, pairs: list[tuple[str, str]], source_label: str):
        if self.is_running:
            messagebox.showwarning("轉檔進行中", "請等待目前批次轉檔完成後再匯入。")
            return
        if not pairs:
            messagebox.showwarning("無有效資料", f"從{source_label}沒有讀到任何有效的台詞項目。\n\n支援格式：\n• voice_audit.html 匯出的 .json / .txt\n• 網頁「📋 複製缺檔清單」的剪貼簿內容")
            return

        has_existing_input = any(
            r["text_var"].get().strip() or r["file_var"].get().strip() for r in self.rows
        )
        replace_all = True
        if has_existing_input:
            ans = messagebox.askyesnocancel(
                "匯入方式確認",
                f"讀到 {len(pairs)} 筆待製語音！\n\n• 按「是 (Yes)」：清空目前表格，直接載入這 {len(pairs)} 筆\n• 按「否 (No)」：保留目前內容，接續往空白列附加\n• 按「取消」：放棄匯入",
            )
            if ans is None:
                return
            replace_all = bool(ans)

        if replace_all:
            for r in self.rows:
                r["text_var"].set("")
                r["file_var"].set("")
                r["voice_mode_var"].set("自動 (依 b_/t_)")
                r["status_lbl"].config(text="待輸入", fg="#64748B")

        # 收集可用空白列，不夠時自動擴充列數
        empty_rows = [
            r for r in self.rows if not r["text_var"].get().strip() and not r["file_var"].get().strip()
        ]
        if len(empty_rows) < len(pairs):
            need_more = len(pairs) - len(empty_rows)
            self.add_rows(need_more)
            empty_rows = [
                r for r in self.rows if not r["text_var"].get().strip() and not r["file_var"].get().strip()
            ]

        auto_hashed = 0
        for (txt, stem), row in zip(pairs, empty_rows):
            final_stem = stem
            if not final_stem:
                kt = normalize_voice_key_text(txt)
                if kt:
                    final_stem = f"b_{fnv1a_hex(kt)}"
                    auto_hashed += 1
            row["text_var"].set(txt)
            row["file_var"].set(final_stem)
            row["voice_mode_var"].set("自動 (依 b_/t_)")
            row["status_lbl"].config(text="📥 已匯入", fg="#4F46E5")

        self._update_row_count_badge()
        self.canvas.yview_moveto(0.0)
        extra_note = f"（其中 {auto_hashed} 筆未附檔名，已自動算出 b_ 雜湊）" if auto_hashed else ""
        self.summary_var.set(f"✅ 已從{source_label}成功匯入 {len(pairs)} 筆語音任務{extra_note}！")

    def import_from_clipboard(self):
        try:
            raw = self.root.clipboard_get()
        except tk.TclError:
            messagebox.showwarning("剪貼簿為空", "剪貼簿裡目前沒有文字內容喔！\n請先在 voice_audit.html 點擊「📋 複製缺檔清單」。")
            return
        pairs = parse_import_content(raw)
        self._populate_imported_items(pairs, "剪貼簿")

    def import_from_file(self):
        path_str = filedialog.askopenfilename(
            title="選擇從 voice_audit.html 匯出的缺檔清單",
            filetypes=[
                ("支援的匯入檔 (.json; *.txt; *.tsv; *.csv)", "*.json *.txt *.tsv *.csv"),
                ("JSON 檔 (*.json)", "*.json"),
                ("文字檔 / TSV (*.txt; *.tsv)", "*.txt *.tsv"),
                ("所有檔案 (*.*)", "*.*"),
            ],
        )
        if not path_str:
            return
        try:
            raw = Path(path_str).read_text(encoding="utf-8")
        except UnicodeDecodeError:
            raw = Path(path_str).read_text(encoding="utf-8-sig", errors="replace")
        except Exception as e:
            messagebox.showerror("讀取失敗", f"無法讀取檔案：\n{e}")
            return

        pairs = parse_import_content(raw)
        self._populate_imported_items(pairs, f"檔案 ({Path(path_str).name})")

    # ================= 原有工具按鈕 =================
    def choose_dir(self):
        chosen = filedialog.askdirectory(initialdir=self.dir_var.get() or str(Path.cwd()))
        if chosen:
            self.dir_var.set(chosen)

    def open_dir(self):
        p = Path(self.dir_var.get())
        p.mkdir(parents=True, exist_ok=True)
        try:
            os.startfile(str(p))
        except Exception as e:
            messagebox.showinfo("資料夾路徑", f"{p}\n（無法自動開啟：{e}）")

    def fill_missing_hashes(self):
        """只填左邊台詞、中間留空時，一鍵用 index.html 相同公式補上 b_/t_ 檔名"""
        filled = 0
        for row in self.rows:
            text = row["text_var"].get().strip()
            stem = row["file_var"].get().strip()
            if text and not stem:
                kt = normalize_voice_key_text(text)
                if kt:
                    mode = row["voice_mode_var"].get()
                    prefix = "t" if "男聲" in mode else "b"
                    row["file_var"].set(f"{prefix}_{fnv1a_hex(kt)}")
                    filled += 1
        self._update_row_count_badge()
        self.summary_var.set(f"已為 {filled} 筆空白檔名自動算出雜湊檔名")

    def clear_all(self):
        if self.is_running:
            return
        for row in self.rows:
            row["text_var"].set("")
            row["file_var"].set("")
            row["voice_mode_var"].set("自動 (依 b_/t_)")
            row["status_lbl"].config(text="待輸入", fg="#64748B")
        self.progress_var.set(0.0)
        self._update_row_count_badge()
        self.summary_var.set("已清空所有欄位")

    def _set_row_status(self, row: dict, text: str, color: str):
        self.root.after(0, lambda: row["status_lbl"].config(text=text, fg=color))

    def _set_progress(self, done: int, total: int, text: str):
        pct = (done / total * 100.0) if total > 0 else 0.0
        self.root.after(0, lambda: (self.progress_var.set(pct), self.summary_var.set(text)))

    def _resolve_voice(self, stem: str, mode: str) -> str:
        female = self.female_voice_var.get().strip() or DEFAULT_FEMALE_VOICE
        male = self.male_voice_var.get().strip() or DEFAULT_MALE_VOICE
        if "女聲" in mode:
            return female
        if "男聲" in mode:
            return male
        return male if stem.lower().startswith("t_") else female

    # ================= 批次轉檔核心 =================
    def start_batch(self):
        if self.is_running:
            return
        if edge_tts is None:
            messagebox.showerror("缺少套件", "請先在終端機安裝 edge-tts：\n\npy -m pip install edge-tts")
            return

        out_dir = Path(self.dir_var.get().strip())
        out_dir.mkdir(parents=True, exist_ok=True)
        gen_both = self.both_pets_var.get()
        skip_existing = self.skip_existing_var.get()

        jobs = []
        skipped_rows = 0
        for row in self.rows:
            raw_text = row["text_var"].get().strip()
            raw_file = row["file_var"].get().strip()
            if not raw_text and not raw_file:
                row["status_lbl"].config(text="（空白略過）", fg="#94A3B8")
                continue
            if raw_text and not raw_file:
                # 貼心防呆：若忘了按「自動算 8 碼」，轉出前自動幫算
                kt = normalize_voice_key_text(raw_text)
                if kt:
                    mode = row["voice_mode_var"].get()
                    prefix = "t" if "男聲" in mode else "b"
                    raw_file = f"{prefix}_{fnv1a_hex(kt)}"
                    row["file_var"].set(raw_file)
            if not raw_text or not raw_file:
                row["status_lbl"].config(text="⚠️ 資料不完整", fg="#D97706")
                continue

            stem = sanitize_stem(raw_file)
            if not stem:
                row["status_lbl"].config(text="⚠️ 檔名無效", fg="#DC2626")
                continue

            tts_text = clean_for_tts(raw_text) or raw_text
            mode = row["voice_mode_var"].get()
            voice = self._resolve_voice(stem, mode)

            candidate_targets = [(out_dir / f"{stem}.mp3", voice)]
            if gen_both and (stem.lower().startswith("b_") or stem.lower().startswith("t_")):
                female = self.female_voice_var.get().strip() or DEFAULT_FEMALE_VOICE
                male = self.male_voice_var.get().strip() or DEFAULT_MALE_VOICE
                if stem.lower().startswith("b_"):
                    candidate_targets.append((out_dir / f"t_{stem[2:]}.mp3", male))
                else:
                    candidate_targets.append((out_dir / f"b_{stem[2:]}.mp3", female))

            if skip_existing:
                targets = [
                    (p, v) for (p, v) in candidate_targets if not (p.exists() and p.stat().st_size > 0)
                ]
                if not targets:
                    row["status_lbl"].config(text="⏭️ 已存在", fg="#0D9488")
                    skipped_rows += 1
                    continue
            else:
                targets = candidate_targets

            jobs.append((row, tts_text, targets))
            row["status_lbl"].config(text="排隊中...", fg="#0284C7")

        self._update_row_count_badge()

        if not jobs:
            if skipped_rows > 0:
                self.progress_var.set(100.0)
                self.summary_var.set(f"全部 {skipped_rows} 筆 MP3 皆已存在於輸出資料夾，無需重新產生！")
                messagebox.showinfo("無需補檔", f"清單中的 {skipped_rows} 筆 MP3 都已經存在囉！\n（若想強制覆蓋重轉，請取消勾選「略過資料夾內已存在的 MP3」）")
            else:
                messagebox.showwarning("沒有可轉出的項目", "請先匯入缺檔清單，或至少在一列中輸入「台詞內容」。")
            return

        self.is_running = True
        self.progress_var.set(0.0)
        self.btn_run.config(state="disabled", text="⏳ 批次轉出中...")
        self.summary_var.set(f"準備並行轉出 {len(jobs)} 筆任務（略過已存在 {skipped_rows} 筆）...")

        threading.Thread(target=self._worker_thread, args=(jobs, skipped_rows), daemon=True).start()

    def _worker_thread(self, jobs: list, skipped_rows: int):
        ok_files = 0
        fail_files = 0
        done_jobs = 0
        total_jobs = len(jobs)

        async def run_all():
            nonlocal ok_files, fail_files, done_jobs
            sem = asyncio.Semaphore(CONCURRENCY_LIMIT)

            async def process_one(row: dict, tts_text: str, targets: list[tuple[Path, str]]):
                nonlocal ok_files, fail_files, done_jobs
                async with sem:
                    self._set_row_status(row, "🔄 轉換中...", "#2563EB")
                    row_ok = 0
                    row_fail = 0
                    last_err = ""
                    for out_path, voice in targets:
                        success = False
                        for attempt in range(1, 4):
                            try:
                                comm = edge_tts.Communicate(tts_text, voice)
                                await comm.save(str(out_path))
                                if out_path.exists() and out_path.stat().st_size > 0:
                                    success = True
                                    break
                            except Exception as e:
                                last_err = str(e)
                                if out_path.exists() and out_path.stat().st_size == 0:
                                    out_path.unlink(missing_ok=True)
                                await asyncio.sleep(1.2 * attempt)
                        if not success and out_path.exists() and out_path.stat().st_size == 0:
                            out_path.unlink(missing_ok=True)

                        if success:
                            ok_files += 1
                            row_ok += 1
                        else:
                            fail_files += 1
                            row_fail += 1

                    done_jobs += 1
                    if row_fail == 0:
                        label = "✅ 完成 (2檔)" if row_ok == 2 else "✅ 完成"
                        self._set_row_status(row, label, "#059669")
                    else:
                        self._set_row_status(row, "❌ 失敗", "#DC2626")
                        print(f"[第 {row['idx']} 列失敗] {tts_text} -> {last_err}")

                    self._set_progress(
                        done_jobs,
                        total_jobs,
                        f"轉檔進度：{done_jobs}/{total_jobs} 列（成功 {ok_files} 檔，失敗 {fail_files} 檔）",
                    )

            await asyncio.gather(*(process_one(r, t, tg) for (r, t, tg) in jobs))

        try:
            asyncio.run(run_all())
        finally:
            def finish():
                self.is_running = False
                self.btn_run.config(state="normal", text="🚀 開始批次轉出 MP3")
                skip_msg = f"，略過已存在 {skipped_rows} 列" if skipped_rows else ""
                self.summary_var.set(f"轉出完成：成功 {ok_files} 個檔案，失敗 {fail_files} 個檔案{skip_msg}")
                if fail_files == 0:
                    messagebox.showinfo(
                        "轉出完成",
                        f"已成功轉出 {ok_files} 個 MP3 檔案！{skip_msg}\n\n存放位置：\n{self.dir_var.get()}",
                    )
                else:
                    messagebox.showwarning(
                        "部分失敗",
                        f"成功 {ok_files} 個、失敗 {fail_files} 個{skip_msg}。\n請檢查網路連線後，再點一次「開始批次轉出 MP3」（已成功的檔案會自動略過，只重試失敗項目）。",
                    )

            self.root.after(0, finish)


if __name__ == "__main__":
    root = tk.Tk()
    app = EdgeTtsBatchGUI(root)
    root.mainloop()
