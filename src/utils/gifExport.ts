import { captureRef } from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Alert } from 'react-native';

export interface GifExportOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'png' | 'jpg' | 'webm';
  result?: 'tmpfile' | 'base64' | 'zip-base64' | 'data-uri';
}

export interface GifFrame {
  uri: string;
  timestamp: number;
}

export class GifExporter {
  private frames: GifFrame[] = [];
  private isRecording = false;
  private recordingInterval?: NodeJS.Timeout;
  private frameRate = 10; // 每秒10帧

  constructor(frameRate: number = 10) {
    this.frameRate = frameRate;
  }

  /**
   * 开始录制GIF
   */
  async startRecording(viewRef: React.RefObject<any>, options: GifExportOptions = {}) {
    if (this.isRecording) {
      console.warn('Already recording');
      return;
    }

    this.isRecording = true;
    this.frames = [];
    const startTime = Date.now();

    const captureOptions = {
      format: options.format || 'png',
      quality: options.quality || 0.8,
      result: options.result || 'tmpfile',
      width: options.width,
      height: options.height,
    };

    this.recordingInterval = setInterval(async () => {
      try {
        if (viewRef.current) {
          const uri = await captureRef(viewRef.current, captureOptions as any);
          const timestamp = Date.now() - startTime;
          
          this.frames.push({ uri, timestamp });
          
          // 限制最大帧数，避免内存溢出
          if (this.frames.length > 300) { // 最多30秒 (300帧 / 10fps)
            this.stopRecording();
          }
        }
      } catch (error) {
        console.error('Failed to capture frame:', error);
      }
    }, 1000 / this.frameRate);
  }

  /**
   * 停止录制GIF
   */
  stopRecording() {
    if (!this.isRecording) {
      return;
    }

    this.isRecording = false;
    if (this.recordingInterval) {
      clearInterval(this.recordingInterval);
      this.recordingInterval = undefined;
    }
  }

  /**
   * 获取录制状态
   */
  getRecordingStatus() {
    return {
      isRecording: this.isRecording,
      frameCount: this.frames.length,
      duration: this.frames.length > 0 ? 
        (this.frames[this.frames.length - 1].timestamp - this.frames[0].timestamp) / 1000 : 0,
    };
  }

  /**
   * 导出GIF（简化版本，实际上导出为图片序列）
   */
  async exportGif(filename: string = 'luma_animation'): Promise<string | null> {
    if (this.frames.length === 0) {
      Alert.alert('错误', '没有可导出的帧');
      return null;
    }

    try {
      // 请求媒体库权限
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('权限错误', '需要访问相册权限才能保存GIF');
        return null;
      }

      // 创建临时目录
      const tempDir = `${FileSystem.documentDirectory}gif_export/`;
      await FileSystem.makeDirectoryAsync(tempDir, { intermediates: true });

      // 复制所有帧到临时目录
      const framePromises = this.frames.map(async (frame, index) => {
        const frameFilename = `frame_${index.toString().padStart(4, '0')}.png`;
        const destPath = `${tempDir}${frameFilename}`;
        await FileSystem.copyAsync({
          from: frame.uri,
          to: destPath,
        });
        return destPath;
      });

      const framePaths = await Promise.all(framePromises);

      // 创建一个包含所有帧信息的JSON文件
      const metadataPath = `${tempDir}metadata.json`;
      const metadata = {
        frameRate: this.frameRate,
        frameCount: this.frames.length,
        duration: this.getRecordingStatus().duration,
        frames: framePaths.map((path, index) => ({
          path,
          timestamp: this.frames[index].timestamp,
        })),
      };

      await FileSystem.writeAsStringAsync(
        metadataPath,
        JSON.stringify(metadata, null, 2)
      );

      // 保存第一帧作为预览图
      const previewPath = `${tempDir}preview.png`;
      await FileSystem.copyAsync({
        from: this.frames[0].uri,
        to: previewPath,
      });

      // 将预览图保存到相册
      const asset = await MediaLibrary.createAssetAsync(previewPath);
      await MediaLibrary.createAlbumAsync('Luma Animations', asset, false);

      Alert.alert(
        '导出成功',
        `已导出 ${this.frames.length} 帧动画\n预览图已保存到相册`,
        [
          { text: '确定', style: 'default' },
          { 
            text: '分享', 
            onPress: () => this.shareAnimation(tempDir),
            style: 'default'
          },
        ]
      );

      return tempDir;
    } catch (error) {
      console.error('Export failed:', error);
      Alert.alert('导出失败', `错误: ${error}`);
      return null;
    }
  }

  /**
   * 分享动画
   */
  async shareAnimation(animationDir: string) {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('错误', '分享功能不可用');
        return;
      }

      // 分享预览图
      const previewPath = `${animationDir}preview.png`;
      await Sharing.shareAsync(previewPath, {
        mimeType: 'image/png',
        dialogTitle: '分享 Luma 动画',
      });
    } catch (error) {
      console.error('Share failed:', error);
      Alert.alert('分享失败', `错误: ${error}`);
    }
  }

  /**
   * 清理临时文件
   */
  async cleanup() {
    try {
      // 清理帧文件
      for (const frame of this.frames) {
        try {
          await FileSystem.deleteAsync(frame.uri, { idempotent: true });
        } catch (error) {
          // 忽略删除错误
        }
      }

      // 清理临时目录
      const tempDir = `${FileSystem.documentDirectory}gif_export/`;
      await FileSystem.deleteAsync(tempDir, { idempotent: true });
    } catch (error) {
      console.error('Cleanup failed:', error);
    }
  }

  /**
   * 重置导出器
   */
  reset() {
    this.stopRecording();
    this.frames = [];
  }
}

/**
 * 单次截图并保存
 */
export async function captureAndSave(
  viewRef: React.RefObject<any>,
  filename: string = 'luma_screenshot',
  options: GifExportOptions = {}
): Promise<string | null> {
  try {
    // 请求权限
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('权限错误', '需要访问相册权限才能保存图片');
      return null;
    }

    // 截图
    const captureOptions = {
      format: options.format || 'png',
      quality: options.quality || 1.0,
      result: options.result || 'tmpfile',
      width: options.width,
      height: options.height,
    };

    const uri = await captureRef(viewRef.current, captureOptions as any);
    
    // 保存到相册
    const asset = await MediaLibrary.createAssetAsync(uri);
    await MediaLibrary.createAlbumAsync('Luma Screenshots', asset, false);

    Alert.alert('保存成功', '截图已保存到相册');
    return uri;
  } catch (error) {
    console.error('Capture failed:', error);
    Alert.alert('截图失败', `错误: ${error}`);
    return null;
  }
}

/**
 * 分享截图
 */
export async function captureAndShare(
  viewRef: React.RefObject<any>,
  options: GifExportOptions = {}
): Promise<void> {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert('错误', '分享功能不可用');
      return;
    }

    // 截图
    const captureOptions = {
      format: options.format || 'png',
      quality: options.quality || 1.0,
      result: options.result || 'tmpfile',
      width: options.width,
      height: options.height,
    };

    const uri = await captureRef(viewRef.current, captureOptions as any);
    
    // 分享
    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle: '分享 Luma 截图',
    });
  } catch (error) {
    console.error('Share failed:', error);
    Alert.alert('分享失败', `错误: ${error}`);
  }
}