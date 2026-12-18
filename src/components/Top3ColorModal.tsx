import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { TOP3_COLOR_PRESETS } from '../types';
import { getTop3Style } from '../utils/top3Color';
import { Palette, Check, Sparkles, Trophy, X, RotateCcw } from 'lucide-react';

interface Top3ColorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Top3ColorModal: React.FC<Top3ColorModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'preset' | 'gradient' | 'solid'>('preset');
  const [selectedPreset, setSelectedPreset] = useState<string>('sky_pastel');
  const [customStart, setCustomStart] = useState<string>('#E0F4FF');
  const [customEnd, setCustomEnd] = useState<string>('#A7D8F5');
  const [customSolid, setCustomSolid] = useState<string>('#A7D8F5');

  // Initialize from current settings when modal opens
  useEffect(() => {
    if (isOpen) {
      setActiveTab(settings.top3_bg_type || 'preset');
      setSelectedPreset(settings.top3_bg_preset || 'sky_pastel');
      setCustomStart(settings.top3_bg_color || '#E0F4FF');
      setCustomEnd(settings.top3_bg_color_end || '#A7D8F5');
      setCustomSolid(settings.top3_bg_color || '#A7D8F5');
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  // Compute live preview style using shared getTop3Style helper
  const previewConfig = getTop3Style({
    ...settings,
    top3_bg_type: activeTab,
    top3_bg_preset: selectedPreset,
    top3_bg_color: activeTab === 'solid' ? customSolid : customStart,
    top3_bg_color_end: customEnd
  });

  const handleSave = () => {
    if (activeTab === 'preset') {
      const presetObj = TOP3_COLOR_PRESETS.find((p) => p.id === selectedPreset) || TOP3_COLOR_PRESETS[0];
      updateSettings({
        top3_bg_type: 'preset',
        top3_bg_preset: selectedPreset,
        top3_bg_color: presetObj.fromColor,
        top3_bg_color_end: presetObj.toColor
      });
      showToast(`บันทึกสีพื้นหลัง Top 3 "${presetObj.name}" เรียบร้อยแล้ว`, 'success');
    } else if (activeTab === 'gradient') {
      updateSettings({
        top3_bg_type: 'gradient',
        top3_bg_color: customStart,
        top3_bg_color_end: customEnd
      });
      showToast('บันทึกสีพื้นหลังแบบไล่ระดับ (Gradient) เรียบร้อยแล้ว', 'success');
    } else {
      updateSettings({
        top3_bg_type: 'solid',
        top3_bg_color: customSolid
      });
      showToast('บันทึกสีพื้นหลังแบบสีเดี่ยว เรียบร้อยแล้ว', 'success');
    }
    onClose();
  };

  const handleResetToDefault = () => {
    setActiveTab('preset');
    setSelectedPreset('sky_pastel');
    setCustomStart('#E0F4FF');
    setCustomEnd('#A7D8F5');
    setCustomSolid('#A7D8F5');
    updateSettings({
      top3_bg_type: 'preset',
      top3_bg_preset: 'sky_pastel',
      top3_bg_color: '#E0F4FF',
      top3_bg_color_end: '#A7D8F5'
    });
    showToast('คืนค่าสีพื้นหลัง Top 3 เป็นฟ้าพาสเทลสดใสแล้ว', 'info');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-white rounded-[20px] shadow-2xl border border-[#A7D8F5] overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#E0F4FF] via-[#FFF9E2] to-[#FFBFD3]/50 px-6 py-4 text-[#334155] border-b border-[#A7D8F5]/70 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[14px] bg-white border border-[#A7D8F5] flex items-center justify-center shadow-2xs shrink-0">
              <Palette className="w-5 h-5 text-sky-500" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#334155]">ตั้งค่าสีพื้นหลัง สุดยอดคนดีประจำชั้น (Top 3)</h2>
              <p className="text-xs text-slate-600">ปรับแต่งสีพื้นหลังการ์ดจัดอันดับ Top 3 ได้ตามต้องการ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[10px] flex items-center justify-center text-[#334155]/80 hover:text-[#334155] hover:bg-white/70 transition-colors"
            title="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Live Preview Card */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#334155] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>ตัวอย่างการแสดงผลจริง (Live Preview)</span>
              </span>
              <span className="text-[11px] text-slate-500">
                {activeTab === 'preset'
                  ? TOP3_COLOR_PRESETS.find((p) => p.id === selectedPreset)?.name
                  : activeTab === 'gradient'
                  ? `${customStart} → ${customEnd}`
                  : customSolid}
              </span>
            </div>

            <div
              style={previewConfig.backgroundStyle}
              className={`rounded-[16px] p-4 shadow-md relative overflow-hidden transition-all duration-300 border ${
                previewConfig.isLight ? 'text-[#334155] border-[#A7D8F5]/80' : 'text-white border-white/15'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Trophy className={`w-4 h-4 ${previewConfig.isLight ? 'text-amber-500' : 'text-amber-400'}`} />
                  <span className="text-sm font-semibold">สุดยอดคนดีประจำชั้น (Top 3)</span>
                </div>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-[10px] border font-medium ${previewConfig.badgeClass}`}>
                  คะแนนรวมตลอดเดือน
                </span>
              </div>

              {/* Mini Podium Simulation */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                <div
                  className={`rounded-[12px] p-2 border ${
                    previewConfig.isLight
                      ? 'bg-white/75 border-white/90 text-[#334155]'
                      : 'bg-white/10 border-white/10 text-white'
                  }`}
                >
                  <div className="text-lg">🥈</div>
                  <div className="text-[11px] font-bold truncate">อันดับ 2</div>
                  <div className={`text-[10px] mt-0.5 ${previewConfig.isLight ? 'text-sky-700 font-semibold' : 'text-emerald-200'}`}>
                    32 คะแนน
                  </div>
                </div>
                <div
                  className={`rounded-[12px] p-2 border transform -translate-y-1 shadow-xs ${
                    previewConfig.isLight
                      ? 'bg-[#FFF9E2] border-amber-300 text-[#334155]'
                      : 'bg-amber-400/20 border-amber-300/40 text-white'
                  }`}
                >
                  <div className="text-xl">🥇</div>
                  <div className={`text-[11px] font-extrabold truncate ${previewConfig.isLight ? 'text-amber-800' : 'text-amber-300'}`}>
                    อันดับ 1
                  </div>
                  <div className={`text-[10px] font-bold mt-0.5 ${previewConfig.isLight ? 'text-amber-900' : 'text-amber-200'}`}>
                    45 คะแนน
                  </div>
                </div>
                <div
                  className={`rounded-[12px] p-2 border ${
                    previewConfig.isLight
                      ? 'bg-white/75 border-white/90 text-[#334155]'
                      : 'bg-white/10 border-white/10 text-white'
                  }`}
                >
                  <div className="text-lg">🥉</div>
                  <div className="text-[11px] font-bold truncate">อันดับ 3</div>
                  <div className={`text-[10px] mt-0.5 ${previewConfig.isLight ? 'text-rose-700 font-semibold' : 'text-emerald-200'}`}>
                    28 คะแนน
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mode Selector Tabs */}
          <div className="flex rounded-[14px] bg-[#FFFCF4] p-1 border border-[#A7D8F5] text-xs font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('preset')}
              className={`flex-1 py-2 rounded-[10px] transition-all ${
                activeTab === 'preset'
                  ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs font-semibold'
                  : 'text-[#334155] hover:bg-[#E8F6FE]'
              }`}
            >
              🎨 ชุดสีสำเร็จรูป ({TOP3_COLOR_PRESETS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gradient')}
              className={`flex-1 py-2 rounded-[10px] transition-all ${
                activeTab === 'gradient'
                  ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs font-semibold'
                  : 'text-[#334155] hover:bg-[#E8F6FE]'
              }`}
            >
              🌈 ไล่เฉดสีเอง
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('solid')}
              className={`flex-1 py-2 rounded-[10px] transition-all ${
                activeTab === 'solid'
                  ? 'bg-[#65C7F7] text-[#0c4a6e] shadow-xs font-semibold'
                  : 'text-[#334155] hover:bg-[#E8F6FE]'
              }`}
            >
              🟦 สีเดี่ยว
            </button>
          </div>

          {/* Mode 1: Presets */}
          {activeTab === 'preset' && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#334155]">เลือกชุดสีที่เข้ากับบรรยากาศห้องเรียน:</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {TOP3_COLOR_PRESETS.map((preset) => {
                  const isSelected = selectedPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPreset(preset.id)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-[14px] text-left border transition-all ${
                        isSelected
                          ? 'border-sky-400 bg-[#E8F6FE] ring-2 ring-[#A7D8F5]'
                          : 'border-[#A7D8F5]/60 hover:border-sky-300 bg-white'
                      }`}
                    >
                      <div
                        style={{
                          background: `linear-gradient(135deg, ${preset.fromColor}, ${preset.toColor})`
                        }}
                        className="w-8 h-8 rounded-[10px] shrink-0 shadow-2xs border border-slate-200/60 flex items-center justify-center"
                      >
                        {isSelected && (
                          <Check className={`w-4 h-4 ${preset.isLight ? 'text-[#334155]' : 'text-white'}`} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#334155] truncate">{preset.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {preset.fromColor}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mode 2: Custom Gradient */}
          {activeTab === 'gradient' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Start Color */}
                <div className="p-3.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[16px] space-y-2">
                  <label className="block text-xs font-semibold text-[#334155]">
                    สีเริ่มต้น (Gradient Start)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="w-10 h-10 rounded-[10px] cursor-pointer border-0 p-0 shadow-xs"
                    />
                    <input
                      type="text"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs font-mono bg-white border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                    />
                  </div>
                </div>

                {/* End Color */}
                <div className="p-3.5 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[16px] space-y-2">
                  <label className="block text-xs font-semibold text-[#334155]">
                    สีสิ้นสุด (Gradient End)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="w-10 h-10 rounded-[10px] cursor-pointer border-0 p-0 shadow-xs"
                    />
                    <input
                      type="text"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs font-mono bg-white border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Gradient Ideas */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500">คู่สียอดนิยม:</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'ฟ้าพาสเทล', start: '#E0F4FF', end: '#A7D8F5' },
                    { label: 'ฟ้า-ชมพูน่ารัก', start: '#A7D8F5', end: '#FFBFD3' },
                    { label: 'เหลือง-พีช', start: '#FFE69A', end: '#FFD2B5' },
                    { label: 'มิ้นต์-ฟ้า', start: '#B8E8CE', end: '#A7D8F5' },
                    { label: 'เขียวมรกตคลาสสิก', start: '#047857', end: '#064e3b' }
                  ].map((pair, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCustomStart(pair.start);
                        setCustomEnd(pair.end);
                      }}
                      className="px-2.5 py-1.5 text-[11px] bg-[#FFFCF4] hover:bg-[#E8F6FE] text-[#334155] rounded-[12px] border border-[#A7D8F5] flex items-center gap-1.5 transition-colors"
                    >
                      <span
                        style={{ background: `linear-gradient(90deg, ${pair.start}, ${pair.end})` }}
                        className="w-3.5 h-3.5 rounded-full inline-block border border-slate-200"
                      />
                      <span>{pair.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Mode 3: Custom Solid Color */}
          {activeTab === 'solid' && (
            <div className="space-y-3">
              <div className="p-4 bg-[#FFFCF4] border border-[#A7D8F5] rounded-[16px] space-y-3">
                <label className="block text-xs font-semibold text-[#334155]">
                  เลือกสีเดี่ยว (Solid Color)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={customSolid}
                    onChange={(e) => setCustomSolid(e.target.value)}
                    className="w-12 h-12 rounded-[12px] cursor-pointer border-0 p-0 shadow-xs"
                  />
                  <div className="flex-1 space-y-1">
                    <input
                      type="text"
                      value={customSolid}
                      onChange={(e) => setCustomSolid(e.target.value)}
                      placeholder="#A7D8F5"
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#A7D8F5] rounded-[12px] text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#65C7F7]"
                    />
                    <p className="text-[11px] text-slate-500">ระบุรหัสสีแบบ HEX เช่น #A7D8F5, #FFE69A, #B8E8CE</p>
                  </div>
                </div>
              </div>

              {/* Quick Solid Swatches */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500">สีเดี่ยวยอดนิยม:</span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'เบบี้บลู', color: '#A7D8F5' },
                    { label: 'เหลืองพาสเทล', color: '#FFE69A' },
                    { label: 'ชมพูอ่อน', color: '#FFBFD3' },
                    { label: 'เขียวมิ้นต์', color: '#B8E8CE' },
                    { label: 'ลาเวนเดอร์', color: '#D8C9FF' },
                    { label: 'เขียวเข้มคลาสสิก', color: '#064e3b' }
                  ].map((sw, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCustomSolid(sw.color)}
                      className="px-2.5 py-1.5 text-xs bg-white hover:bg-[#FFFCF4] text-[#334155] rounded-[12px] border border-[#A7D8F5]/80 flex items-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <span
                        style={{ backgroundColor: sw.color }}
                        className="w-3.5 h-3.5 rounded-full inline-block border border-slate-300"
                      />
                      <span>{sw.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#FFFCF4] border-t border-[#A7D8F5]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetToDefault}
            className="text-xs text-slate-600 hover:text-[#334155] flex items-center gap-1.5 hover:underline order-2 sm:order-1"
          >
            <RotateCcw className="w-3.5 h-3.5 text-sky-500" />
            <span>คืนค่าฟ้าพาสเทลเริ่มต้น</span>
          </button>

          <div className="flex items-center gap-2 order-1 sm:order-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#334155] bg-white hover:bg-slate-100 border border-[#A7D8F5] rounded-[14px] transition-colors min-h-[40px]"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-semibold text-[#0c4a6e] bg-[#65C7F7] hover:bg-sky-400 border border-sky-400 rounded-[14px] transition-all shadow-xs flex items-center gap-1.5 min-h-[40px]"
            >
              <Check className="w-4 h-4" />
              <span>บันทึกสีพื้นหลัง</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

