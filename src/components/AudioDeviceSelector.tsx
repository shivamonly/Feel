import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Monitor, Speaker, Headphones, Bluetooth, Check, Loader } from 'lucide-react';
import { useAudioDevices } from '../hooks/useAudioDevices';
import { useMusicPlayer } from '../context/MusicPlayerContext';

interface Props {
  trigger: React.ReactNode;
  align?: 'left' | 'right';
}

interface DeviceGroup {
  label: string;
  icon: React.ReactNode;
  devices: Array<{ deviceId: string; groupId: string; label: string }>;
}

export default function AudioDeviceSelector({ trigger, align = 'right' }: Props) {
  const [open, setOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const { devices, selectedDeviceId, activeDeviceName, isLoading, isSupported, selectDevice } = useAudioDevices();
  const { setAudioSinkId } = useMusicPlayer();

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const getDeviceType = (label: string): { group: string; icon: React.ReactNode; sublabel: string } => {
    const lower = label.toLowerCase();
    if (lower.includes('headphone') || lower.includes('earphone') || lower.includes('earbud') || lower.includes('airpods') || lower.includes('headset')) {
      return { group: 'headphones', icon: <Headphones size={15} />, sublabel: 'Headphones' };
    }
    if (lower.includes('bluetooth') || lower.includes('bt-') || lower.includes('bt ')) {
      return { group: 'bluetooth', icon: <Bluetooth size={15} />, sublabel: 'Bluetooth' };
    }
    if (lower.includes('speaker') || lower.includes('hdmi') || lower.includes('external') || lower.includes('soundbar') || lower.includes('tv')) {
      return { group: 'speakers', icon: <Speaker size={15} />, sublabel: 'Speaker' };
    }
    if (lower.includes('communication') || lower.includes('comms') || lower.includes('mic')) {
      return { group: 'communications', icon: <Headphones size={15} />, sublabel: 'Communications' };
    }
    return { group: 'other', icon: <Monitor size={15} />, sublabel: 'Audio Output' };
  };

  const groups = useMemo<DeviceGroup[]>(() => {
    const map = new Map<string, DeviceGroup>();

    for (const device of devices) {
      const { group, icon, sublabel } = getDeviceType(device.label || '');
      const key = device.deviceId === 'default' ? 'default' : group;

      if (!map.has(key)) {
        let label = '';
        if (key === 'default') label = 'Default';
        else if (key === 'headphones') label = 'Headphones';
        else if (key === 'bluetooth') label = 'Bluetooth';
        else if (key === 'speakers') label = 'Speakers';
        else if (key === 'communications') label = 'Communications';
        else label = 'Other Devices';

        map.set(key, { label, icon, devices: [] });
      }

      const displayLabel = device.label || (device.deviceId === 'default' ? 'System Default' : `Unknown Device ${device.deviceId.slice(0, 4)}`);

      map.get(key)!.devices.push({
        deviceId: device.deviceId,
        groupId: device.groupId,
        label: displayLabel,
      });
    }

    const order = ['default', 'headphones', 'bluetooth', 'speakers', 'communications', 'other'];
    return order
      .map((key) => map.get(key))
      .filter((g): g is DeviceGroup => !!g && g.devices.length > 0);
  }, [devices]);

  const handleSelect = (deviceId: string) => {
    selectDevice(deviceId);
    setAudioSinkId(deviceId);
    setOpen(false);
  };

  const label = (device: { deviceId: string; label: string }) => {
    if (device.label) return device.label;
    if (device.deviceId === 'default') return 'Default Device';
    return 'Unknown Device';
  };

  const isActive = (deviceId: string) => selectedDeviceId === deviceId;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="transition-colors p-1 relative"
        title="Audio Output Device"
      >
        {trigger}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => setOpen(false)} />

          <div
            ref={popupRef}
            className={`absolute ${align === 'right' ? 'right-0' : 'left-0'} bottom-full mb-3 w-[280px] z-[9999] animate-fade-in`}
          >
            <div
              className="rounded-[16px] overflow-hidden"
              style={{
                background: 'rgba(16,16,20,0.96)',
                backdropFilter: 'blur(24px) saturate(1.4)',
                WebkitBackdropFilter: 'blur(24px) saturate(1.4)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.7), 0 6px 16px rgba(0,0,0,0.4)',
              }}
            >
              {/* Shine overlay */}
              <div
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at 30% 15%, rgba(255,255,255,0.02), transparent 50%)' }}
              />

              {/* Header */}
              <div className="flex items-center justify-between px-4 pt-4 pb-3 relative z-[1]">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <Monitor size={12} className="text-white/55" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white -tracking-[0.01em] leading-tight">Audio Device</p>
                    <p className="text-[10px] text-white/45 font-normal leading-tight mt-[1px]">
                      {isLoading ? 'Scanning...' : `${devices.length} device${devices.length !== 1 ? 's' : ''}`}
                    </p>
                  </div>
                </div>

                {activeDeviceName && activeDeviceName !== 'Default Device' && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <span className="w-[5px] h-[5px] rounded-full bg-white/40" />
                    <span className="text-[9px] font-semibold text-white/30 uppercase tracking-[0.06em]">Connected</span>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="h-px mx-4 relative z-[1]" style={{ background: 'rgba(255,255,255,0.06)' }} />

              {/* Device List */}
              <div className="px-2 py-2 max-h-56 overflow-y-auto custom-scrollbar relative z-[1]">
                {isLoading && (
                  <div className="flex items-center justify-center py-6">
                    <Loader size={16} className="animate-spin text-white/35" />
                  </div>
                )}

                {!isLoading && !isSupported && (
                  <p className="text-xs text-white/40 text-center py-4 italic">Device switching not supported in this browser</p>
                )}

                {!isLoading && isSupported && devices.length === 0 && (
                  <p className="text-xs text-white/40 text-center py-4 italic">No audio output devices found</p>
                )}

                {!isLoading && isSupported && groups.map((group, gi) => (
                  <div key={group.label}>
                    {gi > 0 && <div className="h-px my-2 mx-2" style={{ background: 'rgba(255,255,255,0.04)' }} />}

                    <p className="text-[9px] font-semibold text-white/35 uppercase tracking-[0.1em] px-2 mb-1.5">
                      {group.label}
                    </p>

                    <div className="space-y-0.5">
                      {group.devices.map((device) => {
                        const active = isActive(device.deviceId);
                        const typeInfo = getDeviceType(device.label);

                        return (
                          <button
                            key={device.deviceId}
                            onClick={() => handleSelect(device.deviceId)}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-left transition-all duration-150 ${
                              active ? 'text-white' : 'text-white/55 hover:text-white/85'
                            }`}
                            style={{
                              background: active ? 'rgba(255,255,255,0.07)' : 'transparent',
                            }}
                          >
                            {/* Icon */}
                            <div
                              className="shrink-0 w-[30px] h-[30px] rounded-lg flex items-center justify-center transition-colors duration-150"
                              style={{ background: active ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.03)' }}
                            >
                              <span className={active ? 'text-white' : 'text-white/40'}>
                                {typeInfo.icon}
                              </span>
                            </div>

                            {/* Text */}
                            <div className="flex-1 min-w-0">
                              <p className={`text-[12px] font-medium truncate leading-tight transition-colors duration-150 ${
                                active ? 'text-white' : 'text-white/75'
                              }`}>
                                {label(device)}
                              </p>
                              <p className={`text-[10px] truncate leading-tight mt-[1px] transition-colors duration-150 ${
                                active ? 'text-white/45' : 'text-white/35'
                              }`}>
                                {typeInfo.sublabel}
                              </p>
                            </div>

                            {/* Active indicator */}
                            {active && (
                              <Check size={13} className="shrink-0 text-white/60" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
