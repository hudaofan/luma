import { useRef, useState, useCallback, useEffect } from 'react';
import { GifExporter, GifExportOptions, captureAndSave, captureAndShare } from '../utils/gifExport';

export interface UseGifExportOptions {
  frameRate?: number;
  maxDuration?: number; // 最大录制时长（秒）
  autoStop?: boolean; // 是否自动停止
}

export interface GifExportState {
  isRecording: boolean;
  frameCount: number;
  duration: number;
  isExporting: boolean;
}

export const useGifExport = (options: UseGifExportOptions = {}) => {
  const {
    frameRate = 10,
    maxDuration = 30,
    autoStop = true,
  } = options;

  const exporterRef = useRef<GifExporter | null>(null);
  const [state, setState] = useState<GifExportState>({
    isRecording: false,
    frameCount: 0,
    duration: 0,
    isExporting: false,
  });

  // 初始化导出器
  useEffect(() => {
    exporterRef.current = new GifExporter(frameRate);
    
    return () => {
      if (exporterRef.current) {
        exporterRef.current.cleanup();
      }
    };
  }, [frameRate]);

  // 更新状态
  const updateState = useCallback(() => {
    if (exporterRef.current) {
      const status = exporterRef.current.getRecordingStatus();
      setState(prev => ({
        ...prev,
        isRecording: status.isRecording,
        frameCount: status.frameCount,
        duration: status.duration,
      }));

      // 自动停止录制
      if (autoStop && status.duration >= maxDuration && status.isRecording) {
        stopRecording();
      }
    }
  }, [autoStop, maxDuration]);

  // 定期更新状态
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (state.isRecording) {
      interval = setInterval(updateState, 100); // 每100ms更新一次
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [state.isRecording, updateState]);

  /**
   * 开始录制
   */
  const startRecording = useCallback(async (
    viewRef: React.RefObject<any>,
    exportOptions: GifExportOptions = {}
  ) => {
    if (!exporterRef.current || state.isRecording) {
      return false;
    }

    try {
      await exporterRef.current.startRecording(viewRef, exportOptions);
      updateState();
      return true;
    } catch (error) {
      console.error('Failed to start recording:', error);
      return false;
    }
  }, [state.isRecording, updateState]);

  /**
   * 停止录制
   */
  const stopRecording = useCallback(() => {
    if (!exporterRef.current || !state.isRecording) {
      return;
    }

    exporterRef.current.stopRecording();
    updateState();
  }, [state.isRecording, updateState]);

  /**
   * 导出GIF
   */
  const exportGif = useCallback(async (filename?: string) => {
    if (!exporterRef.current || state.isExporting) {
      return null;
    }

    setState(prev => ({ ...prev, isExporting: true }));

    try {
      const result = await exporterRef.current.exportGif(filename);
      return result;
    } catch (error) {
      console.error('Failed to export GIF:', error);
      return null;
    } finally {
      setState(prev => ({ ...prev, isExporting: false }));
    }
  }, [state.isExporting]);

  /**
   * 重置
   */
  const reset = useCallback(() => {
    if (exporterRef.current) {
      exporterRef.current.reset();
      setState({
        isRecording: false,
        frameCount: 0,
        duration: 0,
        isExporting: false,
      });
    }
  }, []);

  /**
   * 清理
   */
  const cleanup = useCallback(async () => {
    if (exporterRef.current) {
      await exporterRef.current.cleanup();
    }
  }, []);

  /**
   * 截图并保存
   */
  const captureScreenshot = useCallback(async (
    viewRef: React.RefObject<any>,
    filename?: string,
    options: GifExportOptions = {}
  ) => {
    return await captureAndSave(viewRef, filename, options);
  }, []);

  /**
   * 截图并分享
   */
  const captureAndShareScreenshot = useCallback(async (
    viewRef: React.RefObject<any>,
    options: GifExportOptions = {}
  ) => {
    return await captureAndShare(viewRef, options);
  }, []);

  return {
    // 状态
    state,
    
    // 录制控制
    startRecording,
    stopRecording,
    
    // 导出功能
    exportGif,
    captureScreenshot,
    captureAndShareScreenshot,
    
    // 工具函数
    reset,
    cleanup,
    
    // 计算属性
    canRecord: !state.isRecording && !state.isExporting,
    canExport: !state.isRecording && state.frameCount > 0 && !state.isExporting,
    progress: maxDuration > 0 ? Math.min(state.duration / maxDuration, 1) : 0,
  };
};

/**
 * 简化版Hook，只提供截图功能
 */
export const useScreenCapture = () => {
  const [isCapturing, setIsCapturing] = useState(false);

  const captureScreenshot = useCallback(async (
    viewRef: React.RefObject<any>,
    filename?: string,
    options: GifExportOptions = {}
  ) => {
    if (isCapturing) return null;
    
    setIsCapturing(true);
    try {
      const result = await captureAndSave(viewRef, filename, options);
      return result;
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing]);

  const captureAndShareScreenshot = useCallback(async (
    viewRef: React.RefObject<any>,
    options: GifExportOptions = {}
  ) => {
    if (isCapturing) return;
    
    setIsCapturing(true);
    try {
      await captureAndShare(viewRef, options);
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing]);

  return {
    isCapturing,
    captureScreenshot,
    captureAndShareScreenshot,
  };
};