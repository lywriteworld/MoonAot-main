using System;
using System.Collections.Generic;
using System.Linq;

namespace MoonAot.Win;

/// <summary>
/// 全局唯一的全屏状态。书架、阅读器、媒体窗口的所有 F11 / Esc 切换都写入这里，
/// 由它统一驱动各窗口进入或退出全屏，避免每个窗口各自维护状态导致的不一致
/// （典型症状：书架全屏开书 → 阅读器继承全屏 → 退出全屏后露出下层全屏书架）。
/// </summary>
public static class FullscreenState
{
    private static readonly object Gate = new();
    private static readonly List<WeakReference<WebViewWindowBase>> Windows = new();

    private static bool _on;
    /// <summary>退出全屏后窗口是否应恢复最大化（进入全屏前为最大化，或继承全屏的阅读器）。</summary>
    private static bool _restoreMaximized;
    /// <summary>防止 F11 被 WebView 快捷键与窗口消息重复处理导致状态连翻两次。</summary>
    private static long _lastToggleMs;

    public static bool IsOn { get { lock (Gate) return _on; } }

    /// <summary>窗口创建后注册，供全局切换时同步。</summary>
    public static void Register(WebViewWindowBase win)
    {
        lock (Gate)
        {
            Windows.RemoveAll(w => w.TryGetTarget(out var t) && (t == null || ReferenceEquals(t, win)));
            Windows.Add(new WeakReference<WebViewWindowBase>(win));
        }
    }

    public static void Unregister(WebViewWindowBase win)
    {
        lock (Gate) Windows.RemoveAll(w => !w.TryGetTarget(out var t) || ReferenceEquals(t, win));
    }

    /// <summary>进入全屏前记录各窗口状态：只要有一个是最大化就按最大化恢复。</summary>
    private static void CaptureRestoreState(WebViewWindowBase source)
    {
        bool anyMax = source.IsWindowMaximized;
        lock (Gate)
        {
            foreach (var wr in Windows.ToArray())
                if (wr.TryGetTarget(out var w) && w != null && !w.IsDisposed && w.IsWindowMaximized)
                    anyMax = true;
            _restoreMaximized = anyMax;
        }
    }

    /// <summary>
    /// 统一切换入口：翻转全局状态并同步所有存活窗口。
    /// source 是当前按 F11 的窗口；只有它负责前景焦点。
    /// </summary>
    public static void Toggle(WebViewWindowBase source)
    {
        bool next;
        lock (Gate)
        {
            // 同一按键可能被两条路径上报，250ms 内只接受一次
            long now = Environment.TickCount64;
            if (now - _lastToggleMs < 250) return;
            _lastToggleMs = now;
            next = !_on;
            if (next) CaptureRestoreState(source);
            _on = next;
        }
        ApplyToAll(source, next);
    }

    /// <summary>新窗口打开时继承全局状态（如从全屏书架打开书）。</summary>
    public static void ApplyTo(WebViewWindowBase win)
    {
        bool on, restore;
        lock (Gate) { on = _on; restore = _restoreMaximized; }
        win.ApplyFullscreen(on, restore);
    }

    private static void ApplyToAll(WebViewWindowBase source, bool on)
    {
        bool restore;
        lock (Gate) restore = _restoreMaximized;
        List<WebViewWindowBase> targets = new();
        lock (Gate)
        {
            foreach (var wr in Windows.ToArray())
                if (wr.TryGetTarget(out var w) && w != null && !w.IsDisposed) targets.Add(w);
        }
        foreach (var w in targets)
        {
            bool isSource = ReferenceEquals(w, source);
            if (on)
            {
                // 只有触发窗口进入全屏；其他窗口退出，避免多个全屏窗口叠加
                if (isSource) w.ApplyFullscreen(true, restore);
                else if (w.IsFullscreen) w.ApplyFullscreen(false, restore);
            }
            else
            {
                // 退出全屏：所有窗口统一恢复（含下层残留的全屏书架）
                w.ApplyFullscreen(false, restore);
            }
        }
        source.SetForegroundSafe();
    }
}
