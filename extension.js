import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';
import * as OverviewControls from 'resource:///org/gnome/shell/ui/overviewControls.js';

export default class DisableAppGridAnimationExtension extends Extension {
    enable() {
        const originalEase = OverviewControls.OverviewAdjustment.prototype.ease;

        // 状态常量（硬编码，避免导入依赖）
        const HIDDEN = 0;
        const WINDOW_PICKER = 1;
        const APP_GRID = 2;

        OverviewControls.OverviewAdjustment.prototype.ease = function(value, params) {
            const currentValue = this.value;

            // 只要过渡涉及 APP_GRID，就瞬间完成
            const involvesAppGrid = (currentValue === APP_GRID || value === APP_GRID);

            if (involvesAppGrid) {
                this.value = value;
                if (params && typeof params.onStopped === 'function') {
                    params.onStopped();
                }
                return;
            }

            // 其他状态转换（如 0↔1）正常播放动画
            originalEase.call(this, value, params);
        };

        this._originalEase = originalEase;
    }

    disable() {
        if (this._originalEase) {
            OverviewControls.OverviewAdjustment.prototype.ease = this._originalEase;
            this._originalEase = null;
        }
    }
}
