import { DEFAULT_OPTIONS } from './config.js';

// 场景切换时共享当前方案。A/B 快照各自复制这份状态。
export const showerOptions = { ...DEFAULT_OPTIONS };
