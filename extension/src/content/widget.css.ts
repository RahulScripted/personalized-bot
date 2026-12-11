export const css = `
:host{all:initial}
*{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
.pill{position:fixed;right:20px;bottom:20px;z-index:2147483647;display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;background:#fff;color:#111;border:1px solid #e5e7eb;box-shadow:0 4px 18px rgba(0,0,0,.12);font-size:13px;font-weight:500;cursor:pointer}
.dot{width:8px;height:8px;border-radius:50%;background:#22c55e}
.panel{position:fixed;right:20px;bottom:20px;z-index:2147483647;width:340px;max-height:80vh;overflow:auto;background:#fff;color:#111;border:1px solid #e5e7eb;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.18);font-size:13px}
.hd{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #f1f1f1;font-weight:600}
.bd{padding:12px 14px;display:flex;flex-direction:column;gap:10px}
button{font:inherit;cursor:pointer}
.btn{padding:8px 12px;border-radius:8px;border:1px solid #e5e7eb;background:#fff}
.btn.p{background:#111;color:#fff;border-color:#111}
.btn:disabled{opacity:.5;cursor:default}
.x{border:0;background:none;font-size:16px;color:#666}
.muted{color:#6b7280;font-size:12px}
.sec{font-weight:600;font-size:12px;margin-top:4px}
.item{padding:6px 8px;border-radius:8px;background:#f9fafb;font-size:12px}
.warn{background:#fffbeb;color:#92400e}
textarea{width:100%;min-height:70px;border:1px solid #e5e7eb;border-radius:8px;padding:6px;font:inherit;font-size:12px;resize:vertical}
.log{max-height:100px;overflow:auto;font-size:11px;color:#6b7280;display:flex;flex-direction:column;gap:2px}
.note{font-size:12px;padding:8px;border-radius:8px;background:#ecfdf5;color:#065f46}
`;
