import { useState, useEffect, useCallback, useRef } from 'react';

interface AudioDevice {
  deviceId: string;
  groupId: string;
  label: string;
  kind: MediaDeviceKind;
}

export function useAudioDevices() {
  const [devices, setDevices] = useState<AudioDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [activeDeviceName, setActiveDeviceName] = useState('Default Device');
  const [isLoading, setIsLoading] = useState(true);
  const [isSupported, setIsSupported] = useState(true);
  const permStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!navigator.mediaDevices?.enumerateDevices) {
      setIsSupported(false);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const enumerate = async () => {
      try {
        // Request mic permission so device labels are visible
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          permStreamRef.current = stream;
          stream.getTracks().forEach((t) => t.stop());
        } catch {
          // Permission denied — labels will be blank, that's OK
        }

        if (cancelled) return;

        const all = await navigator.mediaDevices.enumerateDevices();
        const audioOutputs = all.filter((d) => d.kind === 'audiooutput');
        const mapped: AudioDevice[] = audioOutputs.map((d) => ({
          deviceId: d.deviceId,
          groupId: d.groupId,
          label: d.label,
          kind: d.kind,
        }));

        if (cancelled) return;
        setDevices(mapped);

        // Pick default (first real device, fallback to first entry, fallback to empty string)
        const preferred =
          mapped.find((d) => d.deviceId !== 'default')?.deviceId ||
          mapped[0]?.deviceId ||
          '';
        setSelectedDeviceId(preferred);

        const name =
          mapped.find((d) => d.deviceId === preferred)?.label ||
          mapped.find((d) => d.label)?.label ||
          'Default Device';
        setActiveDeviceName(name);
      } catch {
        if (!cancelled) setActiveDeviceName('Default Device');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    enumerate();

    // Listen for device changes (e.g. plugging/unplugging headphones)
    const handleDeviceChange = () => {
      setIsLoading(true);
      enumerate();
    };
    navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);

    return () => {
      cancelled = true;
      navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
    };
  }, []);

  const selectDevice = useCallback((deviceId: string) => {
    setSelectedDeviceId(deviceId);
    const name = devices.find((d) => d.deviceId === deviceId)?.label || 'Default Device';
    setActiveDeviceName(name);
    return deviceId;
  }, [devices]);

  return {
    devices,
    selectedDeviceId,
    activeDeviceName,
    isLoading,
    isSupported,
    selectDevice,
  };
}
